-- PinShi AI Advisor schema (run in Supabase SQL editor)

create table if not exists advisor_settings (
  id int primary key default 1 check (id = 1),
  system_prompt text not null default '',
  updated_at timestamptz not null default now()
);

insert into advisor_settings (id, system_prompt)
values (1, '')
on conflict (id) do nothing;

create table if not exists advisor_consults (
  id text primary key,
  summary text not null,
  grade text,
  subjects text,
  goals text,
  difficulties text,
  page_path text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists advisor_consults_created_at_idx
  on advisor_consults (created_at desc);

create table if not exists advisor_usage_daily (
  day date primary key,
  tokens_in bigint not null default 0,
  tokens_out bigint not null default 0,
  requests bigint not null default 0,
  estimated_cost_cents bigint not null default 0
);

create table if not exists advisor_rate_buckets (
  ip_hash text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (ip_hash, window_start)
);

create table if not exists advisor_kb_docs (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  openai_file_id text not null,
  status text not null default 'active',
  uploaded_at timestamptz not null default now()
);

create index if not exists advisor_kb_docs_uploaded_at_idx
  on advisor_kb_docs (uploaded_at desc);

-- Service role only from Next.js; deny anon by default
alter table advisor_settings enable row level security;
alter table advisor_consults enable row level security;
alter table advisor_usage_daily enable row level security;
alter table advisor_rate_buckets enable row level security;
alter table advisor_kb_docs enable row level security;
