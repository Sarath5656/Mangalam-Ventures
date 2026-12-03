-- Enquiries table for the Mangalam Ventures website.
-- Run in Supabase: Dashboard → SQL Editor → paste → Run.

create extension if not exists "pgcrypto";

create table if not exists public.enquiries (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  full_name   text not null check (char_length(full_name) between 2 and 120),
  email       text not null check (char_length(email) <= 200),
  phone       text not null check (char_length(phone) <= 20),
  service     text not null,
  indos       text check (indos is null or char_length(indos) <= 12),
  dob         date,
  subject     text not null check (char_length(subject) <= 160),
  message     text not null check (char_length(message) <= 4000),
  status      text not null default 'new' check (status in ('new','in_progress','closed')),
  notes       text,
  email_sent  boolean not null default false,  -- notification to organisation
  ack_sent    boolean not null default false,  -- acknowledgement to customer
  ip_hash     text,
  user_agent  text
);

create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);
create index if not exists enquiries_ip_hash_idx on public.enquiries (ip_hash, created_at);

-- Row Level Security ON with NO policies: the public (anon) key can neither read
-- nor write. Only the server, using the service-role key, can access the table.
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;

-- Newer Supabase projects don't automatically grant API roles access to new
-- tables. The server (service_role) needs explicit privileges.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.enquiries to service_role;
