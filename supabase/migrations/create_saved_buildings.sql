-- Saved buildings (favorites) per user
create table if not exists saved_buildings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  building_id text not null,
  created_at  timestamptz default now(),
  unique(user_id, building_id)
);

alter table saved_buildings enable row level security;

create policy "Users manage own saved_buildings"
  on saved_buildings for all
  using (auth.uid() = user_id);
