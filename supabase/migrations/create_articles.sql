-- Articles table for DRG team member-authored resources
create table if not exists articles (
  id              uuid        default gen_random_uuid() primary key,
  team_member_id  uuid        references team_members(id) on delete cascade not null,
  title           text        not null,
  body            text        not null,
  published       boolean     default false not null,
  published_at    timestamptz,
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null
);

-- Index for fast published article lookups
create index if not exists articles_published_idx on articles(published, published_at desc);
create index if not exists articles_team_member_idx on articles(team_member_id);

-- RLS
alter table articles enable row level security;

-- Anyone can read published articles
create policy "Published articles are public"
  on articles for select
  using (published = true);

-- Team members can read all their own articles (drafts + published)
create policy "Team members read own articles"
  on articles for select
  using (
    team_member_id in (
      select id from team_members where auth_id = auth.uid()
    )
  );

-- Team members can insert their own articles
create policy "Team members insert own articles"
  on articles for insert
  with check (
    team_member_id in (
      select id from team_members where auth_id = auth.uid()
    )
  );

-- Team members can update their own articles
create policy "Team members update own articles"
  on articles for update
  using (
    team_member_id in (
      select id from team_members where auth_id = auth.uid()
    )
  );

-- Team members can delete their own articles
create policy "Team members delete own articles"
  on articles for delete
  using (
    team_member_id in (
      select id from team_members where auth_id = auth.uid()
    )
  );
