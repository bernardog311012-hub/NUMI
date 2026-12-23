-- NUMI — Seed short interactive lessons & quizzes for the 7 learning modules
-- Idempotent: deletes existing lessons for these slugs before reinserting cleanly.

delete from public.learning_lessons
where module_id in (
  select id from public.learning_modules
  where slug in (
    'organizacao-financeira',
    'economia-no-dia-a-dia',
    'consumo-consciente',
    'planejamento',
    'juros-compostos',
    'renda-fixa',
    'reserva-de-emergencia'
  )
);

-- 1. Organização financeira
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'Como dividir mesada e ganhos',
  '[
    {"title": "Comece sabendo quanto entra", "body": "Antes de decidir o que comprar, anote todo dinheiro que entra: mesada, presentes, freelas ou bolsa. Quando você enxerga o total, fica muito mais fácil escolher com calma."},
    {"title": "Uma regra simples para começar", "body": "Você pode experimentar dividir em 3 potes: uma parte para gastos do dia a dia, uma parte para metas futuras e uma pequena reserva para imprevistos."},
    {"title": "Não precisa ser perfeito", "body": "Se neste mês você conseguiu guardar 10%, ótimo! O mais importante nessa fase é criar o hábito de registrar e acompanhar sua evolução."}
  ]'::jsonb,
  '{
    "question": "Qual é o primeiro passo para organizar o seu dinheiro?",
    "options": [
      "Gastar tudo na primeira semana",
      "Anotar quanto entra e quanto sai",
      "Esconder o dinheiro sem contar quanto tem"
    ],
    "correctIndex": 1,
    "explanation": "Quando você enxerga exatamente o que entra e o que sai, consegue tomar decisões melhores sem surpresas."
  }'::jsonb,
  1
from public.learning_modules where slug = 'organizacao-financeira';

-- 2. Economia no dia a dia
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'Pequenas escolhas que somam',
  '[
    {"title": "O efeito dos pequenos gastos", "body": "Um lanche de R$ 12 parece pouco, mas 4 vezes por semana soma quase R$ 200 no mês! Olhar o total mensal ajuda a perceber para onde o dinheiro vai."},
    {"title": "Trocas inteligentes, sem sofrimento", "body": "Economizar não significa cortar tudo que você gosta. Significa escolher o que realmente vale a pena — como levar água ou lanche em alguns dias."},
    {"title": "Pague sua meta primeiro", "body": "Assim que receber algum dinheiro, separe primeiro o valor da sua meta. O que sobrar fica livre para usar sem culpa."}
  ]'::jsonb,
  '{
    "question": "Um gasto pequeno de R$ 10 feito 3 vezes por semana dá cerca de quanto em 1 mês?",
    "options": ["R$ 30", "R$ 120", "R$ 300"],
    "correctIndex": 1,
    "explanation": "São R$ 30 por semana vezes cerca de 4 semanas: aproximadamente R$ 120 no mês."
  }'::jsonb,
  1
from public.learning_modules where slug = 'economia-no-dia-a-dia';

-- 3. Consumo consciente
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'Desejo vs. necessidade na prática',
  '[
    {"title": "Necessidade não é desejo", "body": "Necessidade é aquilo que você realmente precisa agora (transporte, material escolar). Desejo é algo legal de ter, mas que pode esperar um pouco."},
    {"title": "A regra das 24 horas", "body": "Antes de fazer uma compra por impulso, espere 24 horas. Se no dia seguinte ainda fizer sentido e couber no seu plano, aí você decide com clareza."},
    {"title": "Cuidado com a pressão das redes", "body": "Promoções relâmpago e propagandas foram feitas para dar pressa. Seu dinheiro trabalha melhor quando quem decide o ritmo é você."}
  ]'::jsonb,
  '{
    "question": "Para que serve esperar 24 horas antes de uma compra por impulso?",
    "options": [
      "Para perder a chance para sempre",
      "Para pensar com calma se realmente vale a pena",
      "Para pagar mais caro depois"
    ],
    "correctIndex": 1,
    "explanation": "A pausa reduz a emoção do momento e ajuda você a perceber se era necessidade ou só impulso."
  }'::jsonb,
  1
from public.learning_modules where slug = 'consumo-consciente';

-- 4. Planejamento
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'Montando um plano para objetivos maiores',
  '[
    {"title": "Transforme sonhos em metas", "body": "Em vez de pensar só \"quero um notebook\", defina valor e prazo: por exemplo, R$ 2.500 em 10 meses = R$ 250 por mês."},
    {"title": "Divida em passos pequenos", "body": "Ver R$ 2.500 de uma vez assusta. Ver R$ 20 ou R$ 50 guardados por semana mostra que é possível avançar de verdade."},
    {"title": "Ajuste sem desistir", "body": "Imprevistos acontecem. Se em um mês der para guardar menos, não abandone a meta: apenas ajuste o ritmo e siga em frente."}
  ]'::jsonb,
  '{
    "question": "Se uma meta custa R$ 600 e você quer alcançá-la em 6 meses, quanto precisa guardar por mês?",
    "options": ["R$ 50", "R$ 100", "R$ 150"],
    "correctIndex": 1,
    "explanation": "Dividindo R$ 600 por 6 meses, você chega em R$ 100 por mês — um plano claro e mensurável."
  }'::jsonb,
  1
from public.learning_modules where slug = 'planejamento';

-- 5. Juros compostos
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'O poder do tempo a seu favor',
  '[
    {"title": "O que são juros compostos?", "body": "É quando o rendimento passa a gerar novos rendimentos — como uma bola de neve crescendo ao longo do tempo."},
    {"title": "Começar cedo faz muita diferença", "body": "Quem tem entre 12 e 21 anos tem o maior aliado de todos: o tempo. Mesmo valores pequenos crescem muito quando ficam rendendo por vários anos."},
    {"title": "O outro lado da moeda", "body": "Juros compostos também funcionam contra você nas dívidas (como atrasar fatura). Por isso, entender esse conceito protege seu futuro."}
  ]'::jsonb,
  '{
    "question": "Qual é o principal fator que faz os juros compostos crescerem tanto?",
    "options": [
      "O tempo deixando render sobre rendimentos",
      "Trocar de meta toda semana",
      "Comprar tudo parcelado com juros"
    ],
    "correctIndex": 0,
    "explanation": "Quanto mais tempo os rendimentos se acumulam sobre o valor anterior, maior o efeito bola de neve positivo."
  }'::jsonb,
  1
from public.learning_modules where slug = 'juros-compostos';

-- 6. Primeiros investimentos
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'Renda fixa, liquidez e segurança',
  '[
    {"title": "O que é renda fixa?", "body": "São investimentos mais previsíveis, onde você empresta dinheiro (para o governo ou bancos) e recebe de volta com uma regra clara de rendimento."},
    {"title": "Liquidez é rapidez para resgatar", "body": "Liquidez diária significa poder sacar o dinheiro rapidamente quando precisar. Dinheiro para emergência deve sempre ter alta liquidez."},
    {"title": "Educação antes de investir", "body": "A NUMI não é banco nem corretora: nosso papel é ajudar você a entender os conceitos para fazer escolhas conscientes quando decidir investir."}
  ]'::jsonb,
  '{
    "question": "O que significa um investimento ter liquidez diária?",
    "options": [
      "Que ele só pode ser resgatado em 10 anos",
      "Que você consegue resgatar rapidamente quando precisar",
      "Que ele não tem rendimento nenhum"
    ],
    "correctIndex": 1,
    "explanation": "Liquidez mede a facilidade e velocidade de transformar o investimento em dinheiro disponível."
  }'::jsonb,
  1
from public.learning_modules where slug = 'renda-fixa';

-- 7. Reserva de emergência
insert into public.learning_lessons (module_id, title, content_blocks, quiz_question, order_index)
select
  id,
  'Como se preparar para imprevistos',
  '[
    {"title": "Imprevistos acontecem", "body": "Celular quebrado, remédio, conserto de bike ou transporte extra. Ter uma reserva evita desespero e dívidas."},
    {"title": "Quanto guardar nessa fase?", "body": "Comece com um objetivo simples, como R$ 100 ou R$ 300. Quando virar adulto e tiver contas fixas, a meta costuma crescer para 3 a 6 meses de gastos."},
    {"title": "Reserva não é para promoções", "body": "Use a reserva apenas para emergências reais. Assim, quando um problema aparecer de verdade, você estará tranquilo."}
  ]'::jsonb,
  '{
    "question": "Qual é o principal objetivo da reserva de emergência?",
    "options": [
      "Aproveitar promoções de jogos",
      "Cobrir imprevistos reais sem entrar em dívidas",
      "Emprestar para qualquer pessoa"
    ],
    "correctIndex": 1,
    "explanation": "A reserva é um colchão de segurança para situações inesperadas e importantes."
  }'::jsonb,
  1
from public.learning_modules where slug = 'reserva-de-emergencia';
