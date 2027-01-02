-- NUMI — Eventos do Stripe (idempotência de webhooks)
--
-- Registra os eventos do Stripe já processados para que nenhum evento seja
-- aplicado duas vezes no Supabase, mesmo que o Stripe reenvie o webhook.
-- Atualizada apenas pelo backend (route handler de webhook), nunca pelo frontend.

create table if not exists public.stripe_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text unique not null,
  type text not null,
  processed_at timestamptz not null default now()
);

alter table public.stripe_events enable row level security;

-- Usuários não precisam ler esta tabela (apenas o backend a consome).
-- Não cria policy de select/insert/update/delete para authenticated.
-- Acesso é feito via server action com service role ou supabase server client
-- usando a chave de serviço (se configurada) ou o cliente do servidor.

grant select on table public.stripe_events to authenticated;
alter default privileges in schema public grant select on tables to authenticated;

comment on table public.stripe_events is 'Log de eventos do Stripe já processados (idempotência de webhooks).';
comment on column public.stripe_events.stripe_event_id is 'ID do evento no Stripe (evt_...).';
comment on column public.stripe_events.type is 'Tipo do evento (ex: checkout.session.completed).';
