-- The logo is the largest piece of an account's data and rarely changes, so it lives in its own column
-- and is only sent when it changes. logo_h is a short fingerprint so phones can tell if theirs is current.
alter table public.workspaces
  add column logo text,
  add column logo_h text,
  add constraint workspaces_logo_size check (logo is null or octet_length(logo) <= 300000),
  add constraint workspaces_logo_h_size check (logo_h is null or length(logo_h) <= 40);
