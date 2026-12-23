-- NUMI — Grant table privileges to authenticated role (RLS still enforces per-user isolation)

grant usage on schema public to anon, authenticated;

-- User-owned tables (CRUD controlled by Row Level Security)
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.transactions to authenticated;
grant select, insert, update, delete on table public.goals to authenticated;
grant select, insert, update, delete on table public.goal_contributions to authenticated;
grant select, insert on table public.user_lesson_progress to authenticated;

-- Read-only catalog and server-managed gamification tables
grant select on table public.learning_modules to authenticated;
grant select on table public.learning_lessons to authenticated;
grant select on table public.badges to authenticated;
grant select on table public.user_badges to authenticated;
grant select on table public.challenges to authenticated;
grant select on table public.user_challenges to authenticated;
grant select on table public.xp_events to authenticated;

-- Ensure future tables in public also grant appropriately when created via migrations
alter default privileges in schema public grant select on tables to authenticated;
