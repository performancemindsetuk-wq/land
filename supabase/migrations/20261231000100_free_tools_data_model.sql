-- Performance Mindset free-tools data model.
-- Intentionally staged as a migration file only; do not apply until the
-- API functions, consent flow, privacy notice and retention jobs are reviewed.

create table if not exists public.anonymous_sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  consent_state jsonb not null default '{}'::jsonb
);

create table if not exists public.assessment_runs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.anonymous_sessions(id) on delete set null,
  booking_id uuid references public.bookings(id) on delete set null,
  version text not null,
  status text not null default 'completed' check (status in ('in_progress','completed','deleted')),
  confidence_score numeric(5,2) check (confidence_score between 0 and 100),
  emotional_regulation_score numeric(5,2) check (emotional_regulation_score between 0 and 100),
  focus_score numeric(5,2) check (focus_score between 0 and 100),
  resilience_score numeric(5,2) check (resilience_score between 0 and 100),
  preparation_score numeric(5,2) check (preparation_score between 0 and 100),
  overall_score numeric(5,2) check (overall_score between 0 and 100),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.assessment_answers (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.assessment_runs(id) on delete cascade,
  question_id smallint not null check (question_id between 1 and 10),
  response smallint not null check (response between 1 and 5),
  unique (run_id, question_id)
);

create table if not exists public.planner_runs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.anonymous_sessions(id) on delete set null,
  sport text,
  event_date date,
  competition_level text,
  goal text,
  pressure_situations text,
  available_time text,
  preferred_routine text,
  template_version text not null,
  status text not null default 'completed' check (status in ('started','completed','deleted')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.exercise_runs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.anonymous_sessions(id) on delete set null,
  exercise_type text not null check (exercise_type in ('reaction','focus','breathing','visualization','pressure_reset')),
  version text not null,
  difficulty text,
  metrics jsonb not null default '{}'::jsonb,
  status text not null default 'completed' check (status in ('started','completed','abandoned','deleted')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.analytics_events (
  event_id uuid primary key,
  session_id uuid references public.anonymous_sessions(id) on delete set null,
  event_type text not null,
  tool text,
  version text,
  step text,
  page_path text,
  referrer_domain text,
  campaign jsonb not null default '{}'::jsonb,
  permitted_properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.result_email_requests (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.assessment_runs(id) on delete cascade,
  recipient_name text not null check (char_length(recipient_name) between 2 and 120),
  recipient_email text not null check (char_length(recipient_email) between 3 and 254),
  delivery_status text not null default 'pending' check (delivery_status in ('pending','sent','failed')),
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.anonymous_sessions(id) on delete set null,
  purpose text not null check (purpose in ('analytics','personalisation','results_email','marketing','share_with_coach')),
  status text not null check (status in ('granted','denied','withdrawn')),
  policy_version text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.booking_assessment_tokens (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists assessment_runs_created_at_idx on public.assessment_runs(created_at desc);
create index if not exists assessment_runs_booking_id_idx on public.assessment_runs(booking_id);
create index if not exists assessment_answers_run_id_idx on public.assessment_answers(run_id);
create index if not exists planner_runs_created_at_idx on public.planner_runs(created_at desc);
create index if not exists exercise_runs_type_created_idx on public.exercise_runs(exercise_type, created_at desc);
create index if not exists analytics_events_created_type_idx on public.analytics_events(created_at desc, event_type);
create index if not exists analytics_events_session_idx on public.analytics_events(session_id);
create index if not exists result_email_requests_created_idx on public.result_email_requests(created_at desc);
create index if not exists consent_records_session_purpose_idx on public.consent_records(session_id, purpose, created_at desc);
create index if not exists booking_assessment_tokens_expiry_idx on public.booking_assessment_tokens(expires_at);

alter table public.anonymous_sessions enable row level security;
alter table public.assessment_runs enable row level security;
alter table public.assessment_answers enable row level security;
alter table public.planner_runs enable row level security;
alter table public.exercise_runs enable row level security;
alter table public.analytics_events enable row level security;
alter table public.result_email_requests enable row level security;
alter table public.consent_records enable row level security;
alter table public.booking_assessment_tokens enable row level security;

-- No anon/authenticated table policies are added: browser clients cannot
-- enumerate or read these records. Validated server functions use service role.
