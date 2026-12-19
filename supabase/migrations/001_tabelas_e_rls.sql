-- codevem · tabelas dos 6 protótipos
-- Cada linha pertence a um "visitante" (id aleatório gerado no navegador).
-- RLS ligado em tudo e SEM política para anon/authenticated:
-- só as funções da Vercel, com a service key, leem e escrevem.

create extension if not exists pgcrypto;

-- Marmita da Nega · pedidos -------------------------------------------------
create table if not exists pedidos (
  id          bigint generated always as identity primary key,
  visitante   uuid        not null,
  numero      int         not null,
  cliente     text        not null check (char_length(cliente) between 1 and 40),
  itens       text        not null check (char_length(itens) between 1 and 200),
  total       numeric(10,2) not null check (total >= 0),
  status      smallint    not null default 0 check (status between 0 and 2),
  criado_em   timestamptz not null default now()
);
create index if not exists pedidos_visitante on pedidos (visitante, numero desc);

-- Casa Forte · estoque ------------------------------------------------------
create table if not exists estoque (
  id          bigint generated always as identity primary key,
  visitante   uuid        not null,
  item        text        not null check (char_length(item) between 1 and 60),
  qtd         int         not null check (qtd >= 0),
  minimo      int         not null check (minimo >= 0),
  atualizado_em timestamptz not null default now(),
  unique (visitante, item)
);

-- Agendaí · horários --------------------------------------------------------
create table if not exists agendamentos (
  id          bigint generated always as identity primary key,
  visitante   uuid        not null,
  profissional text       not null check (char_length(profissional) between 1 and 30),
  dia         date        not null,
  hora        time        not null,
  cliente     text        not null check (char_length(cliente) between 1 and 40),
  criado_em   timestamptz not null default now(),
  -- impede horário duplicado: um profissional, um horário, um cliente
  unique (visitante, profissional, dia, hora)
);

-- OrçaJá · orçamentos -------------------------------------------------------
create table if not exists orcamentos (
  id          bigint generated always as identity primary key,
  visitante   uuid        not null,
  codigo      text        not null default encode(gen_random_bytes(6), 'hex') unique,
  cliente     text        not null check (char_length(cliente) between 1 and 60),
  itens       jsonb       not null check (jsonb_typeof(itens) = 'array'),
  total       numeric(10,2) not null check (total >= 0),
  aprovado_em timestamptz,
  criado_em   timestamptz not null default now()
);
create index if not exists orcamentos_visitante on orcamentos (visitante, criado_em desc);

-- Ateliê Caju · pedidos da loja ---------------------------------------------
create table if not exists pedidos_loja (
  id          bigint generated always as identity primary key,
  visitante   uuid        not null,
  itens       jsonb       not null check (jsonb_typeof(itens) = 'array'),
  total       numeric(10,2) not null check (total >= 0),
  pix_txid    text        not null default encode(gen_random_bytes(10), 'hex'),
  pago_em     timestamptz,
  criado_em   timestamptz not null default now()
);

-- Clínica Sorriso · conversas -----------------------------------------------
create table if not exists mensagens (
  id          bigint generated always as identity primary key,
  visitante   uuid        not null,
  de          char(1)     not null check (de in ('c','b')),
  texto       text        not null check (char_length(texto) between 1 and 500),
  criado_em   timestamptz not null default now()
);
create index if not exists mensagens_visitante on mensagens (visitante, criado_em);

-- Formulário de contato (dados reais: NÃO entram na limpeza diária) ---------
create table if not exists contatos (
  id          bigint generated always as identity primary key,
  nome        text        not null check (char_length(nome) between 2 and 80),
  whatsapp    text        not null check (whatsapp ~ '^[0-9]{10,13}$'),
  negocio     text        check (char_length(negocio) <= 80),
  dor         text        not null check (char_length(dor) between 5 and 1000),
  solucao     text        check (char_length(solucao) <= 30),
  origem      text        check (char_length(origem) <= 60),
  criado_em   timestamptz not null default now()
);

-- Visitas por protótipo (só contagem, sem dado pessoal) ----------------------
create table if not exists eventos (
  id          bigint generated always as identity primary key,
  tipo        text        not null check (char_length(tipo) between 1 and 40),
  alvo        text        check (char_length(alvo) <= 40),
  criado_em   timestamptz not null default now()
);

-- RLS: liga em tudo e não cria política nenhuma ------------------------------
alter table pedidos      enable row level security;
alter table estoque      enable row level security;
alter table agendamentos enable row level security;
alter table orcamentos   enable row level security;
alter table pedidos_loja enable row level security;
alter table mensagens    enable row level security;
alter table contatos     enable row level security;
alter table eventos      enable row level security;

revoke all on all tables in schema public from anon, authenticated;

-- Limpeza diária dos dados de demonstração (chamada por /api/limpar) ----------
create or replace function limpar_demos() returns void
language sql security definer set search_path = public as $$
  delete from pedidos      where criado_em     < now() - interval '24 hours';
  delete from estoque      where atualizado_em < now() - interval '24 hours';
  delete from agendamentos where criado_em     < now() - interval '24 hours';
  delete from orcamentos   where criado_em     < now() - interval '24 hours';
  delete from pedidos_loja where criado_em     < now() - interval '24 hours';
  delete from mensagens    where criado_em     < now() - interval '24 hours';
  delete from eventos      where criado_em     < now() - interval '90 days';
$$;
revoke execute on function limpar_demos() from public, anon, authenticated;
