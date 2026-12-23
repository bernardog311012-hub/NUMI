-- NUMI — Initial Database Schema (MVP)
-- Monetary values stored in integer cents (BRL) to avoid floating-point errors.
-- Goal contributions are recorded separately from daily transactions (no automatic debit).

create extension if not exists "pgcrypto";

-- ============================================================
-- 1. PROFILES (minimal data + LGPD Art. 14 minor protection)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  username text unique check (username is null or char_length(username) between 3 and 30),
  birth_year integer not null check (birth_year between 1990 and 2020),
  is_minor boolean not null default true,
  parental_consent_status text not null default 'pending'
    check (parental_consent_status in ('not_required', 'pending', 'declared')),
  parental_consent_at timestamptz,
  avatar_key text not null default 'default',
  hide_balances boolean not null default false,
  pref_habit_reminders boolean not null default true,
  pref_goal_alerts boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Trigger to auto-create profile on signup with minimal metadata
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_birth_year integer;
  v_age integer;
  v_is_minor boolean;
  v_consent_declared boolean;
begin
  v_birth_year := coalesce((new.raw_user_meta_data ->> 'birth_year')::integer, 2010);
  v_age := extract(year from current_date)::integer - v_birth_year;
  v_is_minor := v_age < 18;
  v_consent_declared := coalesce((new.raw_user_meta_data ->> 'parental_consent_declared')::boolean, false);

  insert into public.profiles (
    id,
    display_name,
    birth_year,
    is_minor,
    parental_consent_status,
    parental_consent_at
  )
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Jovem NUMI'),
    v_birth_year,
    v_is_minor,
    case
      when not v_is_minor then 'not_required'
      when v_consent_declared then 'declared'
      else 'pending'
    end,
    case
      when v_is_minor and v_consent_declared then now()
      else null
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 2. CATEGORIES (system defaults + optional user custom)
-- ============================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  slug text not null,
  name text not null check (char_length(name) between 2 and 40),
  type text not null check (type in ('income', 'expense')),
  color_token text not null default 'mint',
  icon_name text not null default 'tag',
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);

alter table public.categories enable row level security;

create policy "categories_select_default_or_own"
  on public.categories for select
  using (user_id is null or auth.uid() = user_id);

create policy "categories_insert_own"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "categories_update_own"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "categories_delete_own"
  on public.categories for delete
  using (auth.uid() = user_id);

-- ============================================================
-- 3. TRANSACTIONS (manual income & expenses in cents)
-- ============================================================
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  amount_cents bigint not null check (amount_cents > 0),
  description text not null check (char_length(description) between 2 and 80),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user_date
  on public.transactions (user_id, occurred_on desc);

alter table public.transactions enable row level security;

create policy "transactions_select_own"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "transactions_insert_own"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "transactions_update_own"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "transactions_delete_own"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- ============================================================
-- 4. GOALS & CONTRIBUTIONS (separate reserve model)
-- ============================================================
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 60),
  target_amount_cents bigint not null check (target_amount_cents > 0),
  deadline_date date,
  visual_key text not null default 'target',
  color_token text not null default 'mint',
  is_featured boolean not null default false,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_goals_user on public.goals (user_id, created_at desc);

alter table public.goals enable row level security;

create policy "goals_select_own"
  on public.goals for select
  using (auth.uid() = user_id);

create policy "goals_insert_own"
  on public.goals for insert
  with check (auth.uid() = user_id);

create policy "goals_update_own"
  on public.goals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "goals_delete_own"
  on public.goals for delete
  using (auth.uid() = user_id);

create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  amount_cents bigint not null check (amount_cents > 0),
  note text check (note is null or char_length(note) <= 80),
  contributed_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_goal_contributions_goal
  on public.goal_contributions (goal_id, contributed_on desc);

alter table public.goal_contributions enable row level security;

create policy "goal_contributions_select_own"
  on public.goal_contributions for select
  using (auth.uid() = user_id);

create policy "goal_contributions_insert_own"
  on public.goal_contributions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );

create policy "goal_contributions_delete_own"
  on public.goal_contributions for delete
  using (auth.uid() = user_id);

-- ============================================================
-- 5. LEARNING MODULES, LESSONS & PROGRESS
-- ============================================================
create table if not exists public.learning_modules (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null,
  duration_minutes integer not null default 5,
  order_index integer not null,
  color_token text not null default 'mint',
  icon_name text not null default 'book-open',
  xp_reward integer not null default 100
);

alter table public.learning_modules enable row level security;

create policy "learning_modules_read_all"
  on public.learning_modules for select
  to authenticated
  using (true);

create table if not exists public.learning_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.learning_modules(id) on delete cascade,
  title text not null,
  content_blocks jsonb not null default '[]'::jsonb,
  quiz_question jsonb,
  order_index integer not null
);

alter table public.learning_lessons enable row level security;

create policy "learning_lessons_read_all"
  on public.learning_lessons for select
  to authenticated
  using (true);

create table if not exists public.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.learning_lessons(id) on delete cascade,
  quiz_score integer not null default 100,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

alter table public.user_lesson_progress enable row level security;

create policy "user_lesson_progress_select_own"
  on public.user_lesson_progress for select
  using (auth.uid() = user_id);

create policy "user_lesson_progress_insert_own"
  on public.user_lesson_progress for insert
  with check (auth.uid() = user_id);

-- ============================================================
-- 6. GAMIFICATION (read-only by client; written server-side)
-- ============================================================
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  color_token text not null default 'yellow',
  icon_name text not null default 'award',
  rule_key text not null
);

alter table public.badges enable row level security;

create policy "badges_read_all"
  on public.badges for select
  to authenticated
  using (true);

create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, badge_id)
);

alter table public.user_badges enable row level security;

create policy "user_badges_select_own"
  on public.user_badges for select
  using (auth.uid() = user_id);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  target_cents bigint,
  xp_reward integer not null default 80,
  rule_type text not null,
  starts_at timestamptz,
  ends_at timestamptz
);

alter table public.challenges enable row level security;

create policy "challenges_read_all"
  on public.challenges for select
  to authenticated
  using (true);

create table if not exists public.user_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  progress_value bigint not null default 0,
  completed_at timestamptz,
  unique (user_id, challenge_id)
);

alter table public.user_challenges enable row level security;

create policy "user_challenges_select_own"
  on public.user_challenges for select
  using (auth.uid() = user_id);

create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_type text not null,
  source_id uuid,
  points integer not null check (points > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_xp_events_user_date
  on public.xp_events (user_id, created_at desc);

alter table public.xp_events enable row level security;

create policy "xp_events_select_own"
  on public.xp_events for select
  using (auth.uid() = user_id);
