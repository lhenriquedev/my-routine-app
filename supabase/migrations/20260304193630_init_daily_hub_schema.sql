create extension if not exists pgcrypto;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null check (status in ('backlog', 'today', 'doing', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  category text check (category in ('Trabalho', 'Pessoal', 'Saúde', 'Estudo', 'Outros')),
  due_date date,
  estimated_minutes integer,
  tags text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  mood smallint check (mood between 1 and 5),
  anxiety smallint check (anxiety between 1 and 5),
  stress smallint check (stress between 1 and 5),
  energy_level smallint check (energy_level between 1 and 5),
  sleep_hours numeric(3, 1),
  sleep_quality smallint check (sleep_quality between 1 and 5),
  sleep_time time,
  wake_time time,
  water_glasses smallint,
  diet_quality smallint check (diet_quality between 1 and 5),
  meals_completed text[],
  notes text,
  diet_notes text,
  mental_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

create table if not exists public.health_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  went_to_gym boolean default false,
  workout_type text,
  weight_kg numeric(5, 2),
  pain_location text,
  pain_intensity smallint check (pain_intensity between 1 and 5),
  pain_notes text,
  body_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  icon text,
  type text not null check (type in ('boolean', 'number')),
  unit text,
  goal numeric,
  category text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  value numeric,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);

create index if not exists idx_tasks_user_status_created_at
  on public.tasks (user_id, status, created_at desc);

create index if not exists idx_daily_logs_user_date
  on public.daily_logs (user_id, date);

create index if not exists idx_health_records_user_date
  on public.health_records (user_id, date);

create index if not exists idx_habits_user_active_created_at
  on public.habits (user_id, active, created_at desc);

create index if not exists idx_habit_logs_user_date
  on public.habit_logs (user_id, date);

create index if not exists idx_habit_logs_habit_date
  on public.habit_logs (habit_id, date);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

drop trigger if exists trg_daily_logs_updated_at on public.daily_logs;
create trigger trg_daily_logs_updated_at
before update on public.daily_logs
for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;
alter table public.daily_logs enable row level security;
alter table public.health_records enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

drop policy if exists tasks_select_own on public.tasks;
create policy tasks_select_own on public.tasks
for select using (auth.uid() = user_id);

drop policy if exists tasks_insert_own on public.tasks;
create policy tasks_insert_own on public.tasks
for insert with check (auth.uid() = user_id);

drop policy if exists tasks_update_own on public.tasks;
create policy tasks_update_own on public.tasks
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists tasks_delete_own on public.tasks;
create policy tasks_delete_own on public.tasks
for delete using (auth.uid() = user_id);

drop policy if exists daily_logs_select_own on public.daily_logs;
create policy daily_logs_select_own on public.daily_logs
for select using (auth.uid() = user_id);

drop policy if exists daily_logs_insert_own on public.daily_logs;
create policy daily_logs_insert_own on public.daily_logs
for insert with check (auth.uid() = user_id);

drop policy if exists daily_logs_update_own on public.daily_logs;
create policy daily_logs_update_own on public.daily_logs
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists daily_logs_delete_own on public.daily_logs;
create policy daily_logs_delete_own on public.daily_logs
for delete using (auth.uid() = user_id);

drop policy if exists health_records_select_own on public.health_records;
create policy health_records_select_own on public.health_records
for select using (auth.uid() = user_id);

drop policy if exists health_records_insert_own on public.health_records;
create policy health_records_insert_own on public.health_records
for insert with check (auth.uid() = user_id);

drop policy if exists health_records_update_own on public.health_records;
create policy health_records_update_own on public.health_records
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists health_records_delete_own on public.health_records;
create policy health_records_delete_own on public.health_records
for delete using (auth.uid() = user_id);

drop policy if exists habits_select_own on public.habits;
create policy habits_select_own on public.habits
for select using (auth.uid() = user_id);

drop policy if exists habits_insert_own on public.habits;
create policy habits_insert_own on public.habits
for insert with check (auth.uid() = user_id);

drop policy if exists habits_update_own on public.habits;
create policy habits_update_own on public.habits
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists habits_delete_own on public.habits;
create policy habits_delete_own on public.habits
for delete using (auth.uid() = user_id);

drop policy if exists habit_logs_select_own on public.habit_logs;
create policy habit_logs_select_own on public.habit_logs
for select using (auth.uid() = user_id);

drop policy if exists habit_logs_insert_own on public.habit_logs;
create policy habit_logs_insert_own on public.habit_logs
for insert with check (auth.uid() = user_id);

drop policy if exists habit_logs_update_own on public.habit_logs;
create policy habit_logs_update_own on public.habit_logs
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists habit_logs_delete_own on public.habit_logs;
create policy habit_logs_delete_own on public.habit_logs
for delete using (auth.uid() = user_id);
