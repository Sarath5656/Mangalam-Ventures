import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseAdmin, type EnquiryRow } from "./supabase";

const DEV_FILE = path.join(process.cwd(), ".data", "enquiries.dev.json");
export type Status = EnquiryRow["status"];
export type Filters = { q?: string; status?: string; service?: string };

export const storeMode = (): "supabase" | "local-dev" | "none" =>
  getSupabaseAdmin() ? "supabase" : process.env.NODE_ENV !== "production" ? "local-dev" : "none";

async function readDev(): Promise<EnquiryRow[]> {
  const raw = JSON.parse(await fs.readFile(DEV_FILE, "utf8").catch(() => "[]")) as Partial<EnquiryRow>[];
  return raw.map((r) => ({ status: "new", email_sent: false, ack_sent: false, notes: null, ...r }) as EnquiryRow);
}

export async function listEnquiries(f: Filters = {}): Promise<EnquiryRow[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    let q = sb.from("enquiries").select("*").order("created_at", { ascending: false }).limit(1000);
    if (f.status) q = q.eq("status", f.status);
    if (f.service) q = q.eq("service", f.service);
    if (f.q) {
      const term = f.q.replace(/[%,()]/g, " ").trim();
      if (term)
        q = q.or(
          ["full_name", "email", "phone", "indos", "subject", "message"].map((c) => `${c}.ilike.%${term}%`).join(","),
        );
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return data as EnquiryRow[];
  }
  if (storeMode() === "none") return [];
  let rows = (await readDev()).sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (f.status) rows = rows.filter((r) => r.status === f.status);
  if (f.service) rows = rows.filter((r) => r.service === f.service);
  if (f.q) {
    const t = f.q.toLowerCase();
    rows = rows.filter((r) =>
      [r.full_name, r.email, r.phone, r.indos ?? "", r.subject, r.message].some((v) => v.toLowerCase().includes(t)),
    );
  }
  return rows;
}

export async function updateEnquiry(id: string, patch: { status?: Status; notes?: string }) {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("enquiries").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  if (storeMode() === "none") return;
  const rows = await readDev();
  const i = rows.findIndex((r) => r.id === id);
  if (i >= 0) {
    rows[i] = { ...rows[i], ...patch };
    await fs.writeFile(DEV_FILE, JSON.stringify(rows, null, 2));
  }
}

export async function deleteEnquiry(id: string) {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("enquiries").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  if (storeMode() === "none") return;
  const rows = (await readDev()).filter((r) => r.id !== id);
  await fs.writeFile(DEV_FILE, JSON.stringify(rows, null, 2));
}
