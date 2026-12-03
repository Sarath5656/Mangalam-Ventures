import "server-only";
import type { Enquiry } from "./validation";
import { serviceOptions } from "@/content/services";
import { site, whatsappLink } from "@/content/site";

/**
 * Email transport. Choose with EMAIL_PROVIDER:
 *  - "smtp"   → any SMTP server, e.g. Gmail with an App Password (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS)
 *  - "resend" → Resend HTTP API (RESEND_API_KEY) — needs a verified sending domain
 * Nothing is reported as "sent" unless the provider accepted the message.
 */
type Mail = { to: string[]; subject: string; html: string; text: string; replyTo?: string };
type Result = { ok: true } | { ok: false; reason: string };

const provider = () => (process.env.EMAIL_PROVIDER || "").toLowerCase();
const fromAddress = () => process.env.ENQUIRY_FROM_EMAIL || process.env.SMTP_USER || "";

export const emailConfigured = () => {
  if (!process.env.ENQUIRY_NOTIFY_EMAIL || !fromAddress()) return false;
  if (provider() === "smtp") return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  if (provider() === "resend") return Boolean(process.env.RESEND_API_KEY);
  return false;
};

async function send(mail: Mail): Promise<Result> {
  if (!emailConfigured()) return { ok: false, reason: "not_configured" };
  const from = `${process.env.ENQUIRY_FROM_NAME || site.name} <${fromAddress()}>`;
  try {
    if (provider() === "smtp") {
      const nodemailer = await import("nodemailer");
      const port = Number(process.env.SMTP_PORT || 465);
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transport.sendMail({ from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, replyTo: mail.replyTo });
      return { ok: true };
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, reply_to: mail.replyTo }),
    });
    if (!res.ok) return { ok: false, reason: `resend_${res.status}: ${(await res.text()).slice(0, 200)}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: `send_failed: ${(err as Error).message}` };
  }
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const shell = (inner: string) => `
<div style="background:#eef3f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:620px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dfe7f1">
    <div style="background:#07142b;padding:22px 28px;color:#fff">
      <div style="font-size:20px;font-weight:bold;letter-spacing:.3px">${esc(site.name)}</div>
      <div style="font-size:12px;color:#7fdbe6;letter-spacing:2px;text-transform:uppercase;margin-top:4px">${esc(site.descriptor)}</div>
    </div>
    <div style="padding:26px 28px;color:#0a1628;font-size:14px;line-height:1.6">${inner}</div>
    <div style="padding:16px 28px;background:#f5f8fc;color:#5b6b82;font-size:12px">${esc(site.tagline.join(" | "))}</div>
  </div>
</div>`;

const serviceLabel = (v: string) => serviceOptions.find((o) => o.value === v)?.label ?? v;

/** Notification to the organisation with all submitted details. */
export async function sendEnquiryNotification(e: Enquiry, meta: { id?: string; receivedAt: string }): Promise<Result> {
  if (!emailConfigured()) return { ok: false, reason: "not_configured" };
  const rows: [string, string][] = [
    ["Full name", e.fullName],
    ["Email", e.email],
    ["Phone", e.phone],
    ["Service", serviceLabel(e.service)],
    ["INDOS number", e.noIndos ? "Not yet issued (customer has no INDOS)" : e.indos],
    ["Date of birth", new Date(e.dob + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })],
    ["Subject", e.subject],
    ["Received", new Date(meta.receivedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"],
    ...(meta.id ? ([["Reference", meta.id.slice(0, 8).toUpperCase()]] as [string, string][]) : []),
  ];
  const html = shell(`
    <h2 style="margin:0 0 14px;font-size:18px">New website enquiry</h2>
    <table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">
      ${rows.map(([k, v]) => `<tr><td style="background:#f1f5fa;width:140px;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="border-bottom:1px solid #e5ebf2">${esc(v)}</td></tr>`).join("")}
    </table>
    <h3 style="margin:20px 0 8px;font-size:15px">Message</h3>
    <div style="white-space:pre-wrap;background:#f8fafc;padding:12px;border-radius:8px;border:1px solid #e5ebf2">${esc(e.message)}</div>
    <p style="margin-top:18px;color:#5b6b82;font-size:12px">Reply to this email to respond directly to the customer. All enquiries are also listed in the admin dashboard.</p>`);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nMessage:\n${e.message}`;
  return send({
    to: process.env.ENQUIRY_NOTIFY_EMAIL!.split(",").map((s) => s.trim()).filter(Boolean),
    subject: `New enquiry: ${e.subject} — ${e.fullName}`,
    html,
    text,
    replyTo: e.email,
  });
}

/** Automatic acknowledgement to the customer. */
export async function sendCustomerAcknowledgement(e: Enquiry, meta: { reference: string }): Promise<Result> {
  if (!emailConfigured()) return { ok: false, reason: "not_configured" };
  const first = e.fullName.split(/\s+/)[0];
  const html = shell(`
    <p style="margin:0 0 14px">Dear ${esc(first)},</p>
    <p>Thank you for contacting <strong>${esc(site.name)}</strong>. We have received your enquiry regarding
      <strong>${esc(serviceLabel(e.service))}</strong> and a member of our team will contact you shortly.</p>
    <table cellpadding="6" style="border-collapse:collapse;font-size:13px;margin:16px 0;background:#f5f8fc;border-radius:8px;width:100%">
      <tr><td style="color:#5b6b82;width:120px">Reference</td><td><strong>${esc(meta.reference)}</strong></td></tr>
      <tr><td style="color:#5b6b82">Subject</td><td>${esc(e.subject)}</td></tr>
    </table>
    <p>If your matter is urgent, you can also message us on WhatsApp at
      <a href="${whatsappLink(`Hello, my enquiry reference is ${meta.reference}`)}" style="color:#0b63c9">${esc(site.contact.whatsappDisplay)}</a>.</p>
    <p style="font-size:12px;color:#5b6b82;margin-top:18px">Please note: official certificate verification is carried out only on the DG Shipping website (dgshipping.gov.in). ${esc(site.name)} is an independent consultancy that assists you with these processes.</p>
    <p style="margin-top:18px">Warm regards,<br/><strong>${esc(site.name)}</strong><br/>${esc(site.descriptor)}</p>`);
  const text = `Dear ${first},\n\nThank you for contacting ${site.name}. We have received your enquiry regarding ${serviceLabel(e.service)} and will contact you shortly.\n\nReference: ${meta.reference}\nSubject: ${e.subject}\n\nUrgent? WhatsApp ${site.contact.whatsappDisplay}\n\nWarm regards,\n${site.name}`;
  return send({
    to: [e.email],
    subject: `We've received your enquiry — ${site.name} (Ref ${meta.reference})`,
    html,
    text,
    replyTo: process.env.ENQUIRY_NOTIFY_EMAIL?.split(",")[0]?.trim(),
  });
}
