import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export const supabaseConfigured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

/** Server-only admin client (service role). NEVER import from client components. */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) {
    client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export type EnquiryRow = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string;
  service: string;
  indos: string | null;
  dob: string | null;
  subject: string;
  message: string;
  status: "new" | "in_progress" | "closed";
  email_sent: boolean;
  ack_sent: boolean;
  notes: string | null;
  ip_hash: string | null;
  user_agent: string | null;
};
