-- 27 Dec audit: 87 dentists/DSAs had no phone, and a phone is required to apply (D-45). One gentle nudge per 7 days, at the moment they browse jobs.
alter table profiles add column if not exists phone_nudge_at timestamptz;
