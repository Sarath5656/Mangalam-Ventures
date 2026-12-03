import { NextResponse, type NextRequest } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { enquirySchema } from "@/lib/validation";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendCustomerAcknowledgement, sendEnquiryNotification } from "@/lib/email";
import { hashIp, looksLikeSpam, rateLimited, verifyTurnstile } from "@/lib/spam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_FILL_MS = 3000;

function clientIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  // Same-origin check (blocks cross-site form posting)
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ ok: false, error: "Invalid origin." }, { status: 403 });
  }

  const raw = await req.text();
  if (raw.length > 20_000) return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const ip = clientIp(req);
  const ipHash = hashIp(ip);

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (typeof body === "object" && body && "website" in body && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true, reference: crypto.randomUUID().slice(0, 8).toUpperCase() });
  }

  if (rateLimited(ipHash)) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please wait a few minutes or contact us on WhatsApp." },
      { status: 429 },
    );
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fieldErrors[k] ??= issue.message;
    }
    return NextResponse.json({ ok: false, error: "Please correct the highlighted fields.", fieldErrors }, { status: 422 });
  }
  const data = parsed.data;

  if (data.startedAt && Date.now() - data.startedAt < MIN_FILL_MS) {
    return NextResponse.json({ ok: false, error: "That was quick! Please review your details and submit again." }, { status: 400 });
  }
  if (!(await verifyTurnstile(data.turnstileToken, ip))) {
    return NextResponse.json({ ok: false, error: "Spam check failed. Please refresh and try again." }, { status: 400 });
  }
  if (looksLikeSpam(`${data.subject} ${data.message}`)) {
    return NextResponse.json({ ok: false, error: "Your message was flagged as spam. Please rephrase or contact us directly." }, { status: 400 });
  }

  const receivedAt = new Date().toISOString();
  const record = {
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    service: data.service,
    indos: data.noIndos ? null : data.indos,
    dob: data.dob,
    subject: data.subject,
    message: data.message,
    ip_hash: ipHash,
    user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
  };

  let reference: string | undefined;
  let stored: "supabase" | "local-dev" | null = null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    // Durable rate-limit across instances
    const since = new Date(Date.now() - 60 * 60_000).toISOString();
    const { count } = await supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((count ?? 0) >= 10) {
      return NextResponse.json({ ok: false, error: "Too many submissions. Please try again later." }, { status: 429 });
    }

    let { data: row, error } = await supabase.from("enquiries").insert(record).select("id").single();
    if (error && /dob/i.test(error.message)) {
      // The "dob" column hasn't been added in Supabase yet — save the rest so nothing is lost
      // (the date of birth is still included in the notification email).
      console.error("[enquiry] dob column missing — run the 0002 migration:", error.message);
      const withoutDob: Partial<typeof record> = { ...record };
      delete withoutDob.dob;
      ({ data: row, error } = await supabase.from("enquiries").insert(withoutDob).select("id").single());
    }
    if (error || !row) {
      console.error("[enquiry] supabase insert failed:", error?.message);
    } else {
      reference = row.id;
      stored = "supabase";
    }
  } else if (process.env.NODE_ENV !== "production") {
    // Development fallback so the form can be tested before Supabase is set up.
    reference = crypto.randomUUID();
    const file = path.join(process.cwd(), ".data", "enquiries.dev.json");
    await fs.mkdir(path.dirname(file), { recursive: true });
    const existing = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
    existing.push({ id: reference, created_at: receivedAt, ...record });
    await fs.writeFile(file, JSON.stringify(existing, null, 2));
    stored = "local-dev";
  }

  const shortRef = (reference ?? crypto.randomUUID()).slice(0, 8).toUpperCase();
  const [mail, ack] = await Promise.all([
    sendEnquiryNotification(data, { id: reference, receivedAt }),
    sendCustomerAcknowledgement(data, { reference: shortRef }),
  ]);
  if (!mail.ok) console.warn("[enquiry] notification email not sent:", mail.reason);
  if (!ack.ok) console.warn("[enquiry] customer acknowledgement not sent:", ack.reason);
  if (stored === "supabase" && reference) {
    await supabase!.from("enquiries").update({ email_sent: mail.ok, ack_sent: ack.ok }).eq("id", reference);
  }

  if (!stored && !mail.ok) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Our enquiry system is temporarily unavailable. Please contact us on WhatsApp or by email — we’re sorry for the inconvenience.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, reference: shortRef, stored, emailed: mail.ok, acknowledged: ack.ok });
}
