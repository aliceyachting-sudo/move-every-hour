create table if not exists public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  streak_count integer not null default 0,
  last_active_date date,
  completed_zones jsonb not null default '{}'::jsonb,
  achievements jsonb not null default '[]'::jsonb
);

alter table public.user_progress
  add column if not exists display_name text;

alter table public.user_progress
  add column if not exists settings jsonb not null default '{"mode":"remote","waterEnabled":false,"city":"","lang":"ru"}'::jsonb,
  add column if not exists pet_dna jsonb not null default '{"palette":"classic","accessory":"none","petName":"Пинго"}'::jsonb,
  add column if not exists water_sips integer not null default 0,
  add column if not exists water_date date;

alter table public.user_progress enable row level security;

drop policy if exists "Users can read their own progress" on public.user_progress;
drop policy if exists "Users can create their own progress" on public.user_progress;
drop policy if exists "Users can update their own progress" on public.user_progress;

create policy "Users can read their own progress"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "Users can create their own progress"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own progress"
  on public.user_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
