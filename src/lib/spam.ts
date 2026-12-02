import "server-only";
import crypto from "node:crypto";

/** Best-effort in-memory rate limit (per server instance). DB-level check adds durability. */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, limit = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > limit;
}

export const hashIp = (ip: string) =>
  crypto.createHash("sha256").update(ip + (process.env.IP_HASH_SALT || "mv-salt")).digest("hex").slice(0, 32);

const SPAM_WORDS = /\b(viagra|casino|crypto\s*invest|loan\s*offer|seo\s*services)\b/i;
export const looksLikeSpam = (text: string) =>
  SPAM_WORDS.test(text) || (text.match(/https?:\/\//gi)?.length ?? 0) >= 4;

export const turnstileConfigured = () => Boolean(process.env.TURNSTILE_SECRET_KEY);

export async function verifyTurnstile(token: string | undefined, ip: string) {
  if (!turnstileConfigured()) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, remoteip: ip }),
    });
    const data = (await res.json()) as { success: boolean };
    return data.success;
  } catch {
    return false;
  }
}
