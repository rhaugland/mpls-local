-- Moving checklist per user (checked item IDs stored as JSON array)
create table if not exists moving_checklist (
  user_id    uuid references auth.users primary key,
  checked    jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

alter table moving_checklist enable row level security;

create policy "Users manage own checklist"
  on moving_checklist for all
  using (auth.uid() = user_id);
