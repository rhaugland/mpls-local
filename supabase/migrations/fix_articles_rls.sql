-- Fix articles RLS policies: use auth_user_id (not auth_id) to match team_members column
drop policy if exists "Team members read own articles"   on articles;
drop policy if exists "Team members insert own articles" on articles;
drop policy if exists "Team members update own articles" on articles;
drop policy if exists "Team members delete own articles" on articles;

create policy "Team members read own articles"
  on articles for select
  using (
    team_member_id in (
      select id from team_members where auth_user_id = auth.uid()
    )
  );

create policy "Team members insert own articles"
  on articles for insert
  with check (
    team_member_id in (
      select id from team_members where auth_user_id = auth.uid()
    )
  );

create policy "Team members update own articles"
  on articles for update
  using (
    team_member_id in (
      select id from team_members where auth_user_id = auth.uid()
    )
  );

create policy "Team members delete own articles"
  on articles for delete
  using (
    team_member_id in (
      select id from team_members where auth_user_id = auth.uid()
    )
  );
