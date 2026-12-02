-- Page views tracking table
create table if not exists page_views (
  id         uuid        default gen_random_uuid() primary key,
  path       text        not null default '/',
  created_at timestamptz default now() not null
);

alter table page_views enable row level security;

-- Anyone can insert (tracking on every app load)
create policy "Public insert page_views"
  on page_views for insert
  with check (true);

-- Public select for dashboard stats (view counts aren't sensitive)
create policy "Public select page_views"
  on page_views for select
  using (true);

-- RPC: page views grouped by hour
create or replace function page_views_by_hour(hours_back int)
returns table(hour text, count bigint)
language sql
security definer
as $$
  select
    to_char(date_trunc('hour', created_at), 'YYYY-MM-DD"T"HH24') as hour,
    count(*) as count
  from page_views
  where created_at > now() - (hours_back || ' hours')::interval
  group by date_trunc('hour', created_at)
  order by date_trunc('hour', created_at);
$$;

-- RPC: page views grouped by day
create or replace function page_views_by_day(days_back int)
returns table(day text, count bigint)
language sql
security definer
as $$
  select
    to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as day,
    count(*) as count
  from page_views
  where created_at > now() - (days_back || ' days')::interval
  group by date_trunc('day', created_at)
  order by date_trunc('day', created_at);
$$;

-- RPC: signups grouped by day (from profiles table)
create or replace function signups_by_day(days_back int)
returns table(day text, count bigint)
language sql
security definer
as $$
  select
    to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as day,
    count(*) as count
  from profiles
  where created_at > now() - (days_back || ' days')::interval
  group by date_trunc('day', created_at)
  order by date_trunc('day', created_at);
$$;
