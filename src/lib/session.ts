/**
 * Minimal signed-cookie session for the admin area.
 * Uses Web Crypto so it works in both Middleware (edge) and Node runtimes.
 * Token format: base64url(JSON payload) + "." + base64url(HMAC-SHA256)
 */
export const SESSION_COOKIE = "mv_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const enc = new TextEncoder();

const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf instanceof Uint8Array ? buf : new Uint8Array(buf))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

/** Which admin settings are missing — names only, never values. */
export function adminConfigIssues(): string[] {
  const issues: string[] = [];
  if (!process.env.ADMIN_USERNAME?.trim()) issues.push("ADMIN_USERNAME is not set");
  if (!process.env.ADMIN_PASSWORD) issues.push("ADMIN_PASSWORD is not set");
  const secretLen = process.env.ADMIN_SESSION_SECRET?.length ?? 0;
  if (secretLen === 0) issues.push("ADMIN_SESSION_SECRET is not set");
  else if (secretLen < 32) issues.push(`ADMIN_SESSION_SECRET is too short (${secretLen} characters — needs at least 32)`);
  return issues;
}

export const adminConfigured = () =>
  Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32);

async function key() {
  return crypto.subtle.importKey("raw", enc.encode(process.env.ADMIN_SESSION_SECRET!), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function createSessionToken(username: string) {
  const payload = b64url(enc.encode(JSON.stringify({ u: username, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS })));
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<{ u: string } | null> {
  if (!token || !adminConfigured()) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), fromB64url(sig), enc.encode(payload));
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload))) as { u: string; exp: number };
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    if (data.u !== process.env.ADMIN_USERNAME) return null;
    return { u: data.u };
  } catch {
    return null;
  }
}

/** Constant-time string comparison via HMAC digests (length-independent). */
export async function safeEqual(a: string, b: string) {
  const k = await crypto.subtle.importKey("raw", crypto.getRandomValues(new Uint8Array(32)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const [x, y] = await Promise.all([crypto.subtle.sign("HMAC", k, enc.encode(a)), crypto.subtle.sign("HMAC", k, enc.encode(b))]);
  const ua = new Uint8Array(x), ub = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < ua.length; i++) diff |= ua[i] ^ ub[i];
  return diff === 0;
}
