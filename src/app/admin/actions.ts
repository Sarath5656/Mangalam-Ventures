"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminConfigured, createSessionToken, safeEqual, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/session";
import { requireAdmin } from "@/lib/admin-auth";
import { deleteEnquiry, updateEnquiry, type Status } from "@/lib/enquiries-store";

const attempts = new Map<string, { n: number; until: number }>();

export type LoginState = { error?: string; username?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "Admin access is not configured yet. See README → Admin dashboard." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rec = attempts.get(ip);
  if (rec && rec.n >= 5 && rec.until > Date.now()) {
    return { error: "Too many failed attempts. Please try again in 15 minutes.", username: String(form.get("username") ?? "") };
  }

  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");
  // Evaluate both comparisons (no short-circuit) to avoid leaking which one failed.
  const [userOk, passOk] = await Promise.all([
    safeEqual(username, process.env.ADMIN_USERNAME!),
    safeEqual(password, process.env.ADMIN_PASSWORD!),
  ]);
  const ok = userOk && passOk;

  if (!ok) {
    const n = rec && rec.until > Date.now() ? rec.n + 1 : 1;
    attempts.set(ip, { n, until: Date.now() + 15 * 60_000 });
    await new Promise((r) => setTimeout(r, 600)); // slow down brute force
    return { error: "Incorrect username or password.", username };
  }
  attempts.delete(ip);

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

const STATUSES: Status[] = ["new", "in_progress", "closed"];

export async function setStatus(id: string, status: Status) {
  await requireAdmin();
  if (!STATUSES.includes(status)) return;
  await updateEnquiry(id, { status });
  revalidatePath("/admin");
}

export async function saveNotes(id: string, notes: string) {
  await requireAdmin();
  await updateEnquiry(id, { notes: notes.slice(0, 4000) });
  revalidatePath("/admin");
}

export async function removeEnquiry(id: string) {
  await requireAdmin();
  await deleteEnquiry(id);
  revalidatePath("/admin");
}
