-- ============================================================
-- Cordeiro Fit — criação das tabelas no Supabase
-- Como usar: no Supabase (mesmo projeto do Bolso Feliz e do
-- Mãe de Planta), abra "SQL Editor", cole TODO este arquivo
-- e clique em "Run". Só precisa fazer isso uma vez.
-- ============================================================

-- Fichas de treino (ex.: Peito e tríceps)
create table if not exists public.workouts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);

-- Exercícios de cada ficha, com carga atual e anterior (evolução)
create table if not exists public.exercises (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_id         uuid not null references public.workouts (id) on delete cascade,
  name               text not null,
  sets               int check (sets between 1 and 20),
  reps               text,
  weight_kg          numeric(7, 2) check (weight_kg >= 0),
  previous_weight_kg numeric(7, 2) check (previous_weight_kg >= 0),
  created_at         timestamptz not null default now()
);

-- Check-in de treino feito (um por dia)
create table if not exists public.checkins (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_id uuid references public.workouts (id) on delete set null,
  date       date not null default current_date,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

-- Suplementos tomados por dia (creatina, whey, pré-treino)
create table if not exists public.supplement_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date       date not null default current_date,
  supplement text not null,
  taken      boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, date, supplement)
);

create index if not exists workouts_user_idx on public.workouts (user_id);
create index if not exists exercises_user_idx on public.exercises (user_id);
create index if not exists exercises_workout_idx on public.exercises (workout_id);
create index if not exists checkins_user_date_idx on public.checkins (user_id, date desc);
create index if not exists supplement_logs_user_date_idx on public.supplement_logs (user_id, date desc);

-- ============================================================
-- Segurança: cada pessoa só enxerga e mexe nos próprios dados
-- ============================================================
alter table public.workouts enable row level security;
alter table public.exercises enable row level security;
alter table public.checkins enable row level security;
alter table public.supplement_logs enable row level security;

drop policy if exists "workouts: ver os próprios" on public.workouts;
drop policy if exists "workouts: criar os próprios" on public.workouts;
drop policy if exists "workouts: editar os próprios" on public.workouts;
drop policy if exists "workouts: excluir os próprios" on public.workouts;
create policy "workouts: ver os próprios" on public.workouts for select using (auth.uid() = user_id);
create policy "workouts: criar os próprios" on public.workouts for insert with check (auth.uid() = user_id);
create policy "workouts: editar os próprios" on public.workouts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workouts: excluir os próprios" on public.workouts for delete using (auth.uid() = user_id);

drop policy if exists "exercises: ver os próprios" on public.exercises;
drop policy if exists "exercises: criar os próprios" on public.exercises;
drop policy if exists "exercises: editar os próprios" on public.exercises;
drop policy if exists "exercises: excluir os próprios" on public.exercises;
create policy "exercises: ver os próprios" on public.exercises for select using (auth.uid() = user_id);
create policy "exercises: criar os próprios" on public.exercises for insert with check (auth.uid() = user_id);
create policy "exercises: editar os próprios" on public.exercises for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "exercises: excluir os próprios" on public.exercises for delete using (auth.uid() = user_id);

drop policy if exists "checkins: ver os próprios" on public.checkins;
drop policy if exists "checkins: criar os próprios" on public.checkins;
drop policy if exists "checkins: editar os próprios" on public.checkins;
drop policy if exists "checkins: excluir os próprios" on public.checkins;
create policy "checkins: ver os próprios" on public.checkins for select using (auth.uid() = user_id);
create policy "checkins: criar os próprios" on public.checkins for insert with check (auth.uid() = user_id);
create policy "checkins: editar os próprios" on public.checkins for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "checkins: excluir os próprios" on public.checkins for delete using (auth.uid() = user_id);

drop policy if exists "supplement_logs: ver os próprios" on public.supplement_logs;
drop policy if exists "supplement_logs: criar os próprios" on public.supplement_logs;
drop policy if exists "supplement_logs: editar os próprios" on public.supplement_logs;
drop policy if exists "supplement_logs: excluir os próprios" on public.supplement_logs;
create policy "supplement_logs: ver os próprios" on public.supplement_logs for select using (auth.uid() = user_id);
create policy "supplement_logs: criar os próprios" on public.supplement_logs for insert with check (auth.uid() = user_id);
create policy "supplement_logs: editar os próprios" on public.supplement_logs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "supplement_logs: excluir os próprios" on public.supplement_logs for delete using (auth.uid() = user_id);
