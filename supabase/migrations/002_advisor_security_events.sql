-- De-identified advisor security events (no visitor message body)

create table if not exists advisor_security_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_kind text not null,
  reason text not null,
  answer_id text,
  intent text,
  page_path text,
  ab_variant text,
  signal_codes text[] not null default '{}',
  message_len int,
  ip_hash text
);

create index if not exists advisor_security_events_created_at_idx
  on advisor_security_events (created_at desc);

create index if not exists advisor_security_events_kind_idx
  on advisor_security_events (event_kind, created_at desc);

alter table advisor_security_events enable row level security;
