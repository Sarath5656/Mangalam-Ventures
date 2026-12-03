-- Adds the customer's date of birth (used to check INDOS records on the
-- official DG Shipping portal). Safe to run more than once.
alter table public.enquiries add column if not exists dob date;
