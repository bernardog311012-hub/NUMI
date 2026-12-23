-- NUMI — Seed data for catalogs (idempotent via ON CONFLICT)

-- Default categories (user_id is null = available to all users)
insert into public.categories (user_id, slug, name, type, color_token, icon_name)
values
  (null, 'mesada', 'Mesada', 'income', 'mint', 'gift'),
  (null, 'trabalho', 'Trabalho e freelas', 'income', 'mint', 'banknote'),
  (null, 'presente', 'Presentes', 'income', 'lavender', 'sparkles'),
  (null, 'outros-ganhos', 'Outros ganhos', 'income', 'yellow', 'plus-circle'),
  (null, 'lazer', 'Lazer e jogos', 'expense', 'lavender', 'gamepad-2'),
  (null, 'alimentacao', 'Alimentação e lanches', 'expense', 'peach', 'utensils'),
  (null, 'transporte', 'Transporte', 'expense', 'mint', 'bus'),
  (null, 'estudos', 'Estudos', 'expense', 'yellow', 'book-open'),
  (null, 'outros-gastos', 'Outros', 'expense', 'yellow', 'shopping-bag')
on conflict (user_id, slug) do nothing;

-- 7 learning modules matching Stitch references
insert into public.learning_modules (slug, title, subtitle, duration_minutes, order_index, color_token, icon_name, xp_reward)
values
  ('organizacao-financeira', 'Organização financeira', 'Como dividir mesada e ganhos', 4, 1, 'mint', 'workflow', 100),
  ('economia-no-dia-a-dia', 'Economia no dia a dia', 'Pequenas escolhas que somam', 5, 2, 'mint', 'piggy-bank', 100),
  ('consumo-consciente', 'Consumo consciente', 'Desejo vs. necessidade na prática', 5, 3, 'lavender', 'brain', 100),
  ('planejamento', 'Planejamento', 'Como montar um plano para objetivos maiores', 5, 4, 'lavender', 'calendar-days', 120),
  ('juros-compostos', 'Juros compostos', 'O poder do tempo a seu favor', 6, 5, 'yellow', 'trending-up', 120),
  ('renda-fixa', 'Primeiros investimentos', 'Renda fixa, liquidez e segurança', 6, 6, 'lavender', 'landmark', 140),
  ('reserva-de-emergencia', 'Reserva de emergência', 'Como se preparar para imprevistos', 5, 7, 'mint', 'shield', 120)
on conflict (slug) do nothing;

-- Default badges
insert into public.badges (slug, title, description, color_token, icon_name, rule_key)
values
  ('primeiro-passo', 'Primeiro passo', 'Criou sua primeira meta', 'yellow', 'award', 'goal_created_1'),
  ('foco-total', 'Foco total', '10 dias de registros', 'mint', 'badge-check', 'streak_10'),
  ('poupador-agil', 'Poupador ágil', 'Guardou 30% da renda', 'lavender', 'piggy-bank', 'save_rate_30'),
  ('mestre-do-mes', 'Mestre do mês', 'Fechou o mês no positivo', 'mint', 'trophy', 'positive_month'),
  ('aprendiz-numi', 'Aprendiz NUMI', 'Concluiu 3 trilhas de estudo', 'lavender', 'graduation-cap', 'modules_3'),
  ('investidor-junior', 'Investidor júnior', 'Conclua a trilha 6', 'yellow', 'lock', 'module_6')
on conflict (slug) do nothing;

-- Weekly challenge sample
insert into public.challenges (slug, title, description, target_cents, xp_reward, rule_type)
values
  ('economize-50', 'Economize R$ 50,00!', 'Separe ou economize R$ 50,00 nesta semana para ganhar pontos extras.', 5000, 120, 'weekly_save'),
  ('registrar-7-dias', 'Registrar gastos por 7 dias', 'Faça pelo menos 1 registro diário durante uma semana.', null, 80, 'streak_7')
on conflict (slug) do nothing;
