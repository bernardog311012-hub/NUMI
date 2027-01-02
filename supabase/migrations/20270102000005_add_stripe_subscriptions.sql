-- NUMI — Assinaturas Stripe
--
-- Adiciona suporte a clientes e assinaturas do Stripe no perfil do usuário.
-- Todas as alterações são feitas exclusivamente pelo backend (Server Actions
-- e webhooks), nunca pelo frontend.
--
-- Regras respeitadas:
-- - Não recria tabelas nem substitui funcionalidades existentes.
-- - O plano do usuário só muda por confirmação de pagamento via webhook.
-- - Usuários nunca podem elevar seu próprio plano para um pago.
-- - O plano Gratuito permanece sem cobrança.

-- 1. Coluna de customer_id do Stripe no profiles (para criar/reutilizar cliente)
alter table if exists public.profiles
  add column if not exists stripe_customer_id text unique;

-- 2. Tabela de assinaturas ativas
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text unique not null,
  stripe_price_id text not null,
  plan text not null check (plan in ('plus', 'family')),
  status text not null default 'incomplete'
    check (status in ('incomplete', 'incomplete_expired', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'paused')),
  quantity integer not null default 1,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índice para consulta rápida por usuário
create index if not exists idx_subscriptions_user_id
  on public.subscriptions (user_id);

-- Índice para consulta rápida por ID de assinatura do Stripe (webhooks)
create index if not exists idx_subscriptions_stripe_subscription_id
  on public.subscriptions (stripe_subscription_id);

alter table public.subscriptions enable row level security;

-- Usuário só pode ler suas próprias assinaturas
drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);

-- Nenhum policy de insert/update/delete para o frontend:
-- todas as mudanças vêm do backend/webhook (service role ou server action autenticada)
grant select on table public.subscriptions to authenticated;

-- 3. Atualiza RLS de profiles para permitir leitura de stripe_customer_id
-- (já existe profiles_select_own que seleciona todas as colunas)

-- 4. Comentários
comment on table public.subscriptions is 'Assinaturas Stripe ativas dos usuários. Atualizadas apenas pelo backend/webhook.';
comment on column public.subscriptions.stripe_customer_id is 'ID do cliente no Stripe.';
comment on column public.subscriptions.stripe_subscription_id is 'ID da assinatura no Stripe.';
comment on column public.subscriptions.stripe_price_id is 'ID do preço no Stripe.';
comment on column public.subscriptions.plan is 'Plano da NUMI associado (plus ou family).';
comment on column public.subscriptions.status is 'Status da assinatura segundo o Stripe.';
comment on column public.subscriptions.cancel_at_period_end is 'Se a assinatura será cancelada ao fim do período.';
comment on column public.subscriptions.canceled_at is 'Data/hora do cancelamento, se houver.';
