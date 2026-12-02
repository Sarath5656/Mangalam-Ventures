import { z } from "zod";
import { serviceOptions } from "@/content/services";

const serviceValues = serviceOptions.map((o) => o.value) as [string, ...string[]];

// INDOS: issued by DG Shipping, typically 8 alphanumeric characters (e.g. 12AB3456).
// Kept slightly lenient (6–12) so valid numbers are never rejected.
export const INDOS_RE = /^[A-Za-z0-9]{6,12}$/;
// International-friendly phone: optional +, 7–15 digits, spaces/dashes/brackets allowed.
export const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

export const enquirySchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name").max(120),
    email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(200),
    phone: z
      .string()
      .trim()
      .regex(PHONE_RE, "Please enter a valid phone number")
      .refine((v) => {
        const d = v.replace(/\D/g, "").length;
        return d >= 7 && d <= 15;
      }, "Please enter a valid phone number"),
    service: z.enum(serviceValues, { message: "Please choose a service" }),
    noIndos: z.boolean().default(false),
    indos: z.string().trim().toUpperCase().max(12).optional().default(""),
    subject: z.string().trim().min(3, "Please add a short subject").max(160),
    message: z.string().trim().min(10, "Please tell us a little more (at least 10 characters)").max(4000),
    // anti-spam
    website: z.string().max(0).optional().default(""), // honeypot: must stay empty
    startedAt: z.number().int().optional(),
    turnstileToken: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.noIndos && !INDOS_RE.test(v.indos ?? "")) {
      ctx.addIssue({
        code: "custom",
        path: ["indos"],
        message: "Enter your INDOS number (6–12 letters/digits) or tick “I don’t have one yet”",
      });
    }
  });

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;
