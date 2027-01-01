-- NUMI — Planos de escolha (MVP)
--
-- Adiciona suporte a planos ao perfil existente e cria a tabela de
-- intenções de contratação (pré-NUMI Pay).
--
-- Regras respeitadas:
-- - Não recria tabelas nem substitui funcionalidades existentes.
-- - Não cria preços: não existem preços definidos no projeto.
-- - O plano do usuário só muda por ação do servidor, nunca confiando no frontend.
-- - plan NULL = usuário ainda não escolheu um plano.

-- 1. Coluna de plano no perfil existente (não duplica a tabela profiles)
alter table if exists public.profiles
  add column if not exists plan text check (plan in ('free', 'plus', 'family'));

-- Restringe a atualização da coluna `plan`: usuários só podem definir como
-- 'free' (autodowngrade) ou manter o plano atual. Planos pagos só mudam por
-- ação do servidor (via createPlanIntentAction / confirmação de pagamento).
drop policy if exists "profiles_update_own" on public.profiles;

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    AND (
      plan = 'free'
      OR plan IS NOT DISTINCT FROM (select plan from public.profiles where id = auth.uid())
    )
  );

-- 2. Intenções de contratação de planos pagos (Plus / Family)
--    Registradas quando o usuário escolhe um plano pago. A ativação real do
--    plano depende de confirmação de pagamento futura (NUMI Pay).
create table if not exists public.plan_intents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('plus', 'family')),
  status text not null default 'pending' check (status in ('pending', 'completed', 'canceled')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

-- Evita intenções pendentes duplicadas para o mesmo usuário e plano.
create unique index if not exists plan_intents_one_pending_per_user_plan
  on public.plan_intents (user_id, plan)
  where status = 'pending';

alter table public.plan_intents enable row level security;

drop policy if exists "plan_intents_select_own" on public.plan_intents;

create policy "plan_intents_select_own" on public.plan_intents
  for select using (auth.uid() = user_id);

drop policy if exists "plan_intents_insert_own" on public.plan_intents;

create policy "plan_intents_insert_own" on public.plan_intents
  for insert with check (auth.uid() = user_id);

grant select, insert on table public.plan_intents to authenticated;
alter default privileges in schema public grant select, insert on tables to authenticated;
