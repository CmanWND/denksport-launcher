-- DenkSpiel Community: in Supabase SQL Editor ausführen.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Spieler' check (char_length(username) between 1 and 22),
  total_points bigint not null default 0,
  xp bigint not null default 0,
  played bigint not null default 0,
  legacy_imported_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.game_runs (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null,
  points bigint not null default 0 check (points >= 0),
  xp bigint not null default 0 check (xp >= 0),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.game_runs enable row level security;
drop policy if exists "Public leaderboard" on public.profiles;
create policy "Public leaderboard" on public.profiles for select using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Users read own runs" on public.game_runs;
create policy "Users read own runs" on public.game_runs for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users add own runs" on public.game_runs;
create policy "Users add own runs" on public.game_runs for insert to authenticated with check (auth.uid() = user_id);
create or replace function public.create_denkspiel_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, username) values (new.id, coalesce(new.raw_user_meta_data->>'username','Spieler'))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created_denkspiel on auth.users;
create trigger on_auth_user_created_denkspiel after insert on auth.users for each row execute procedure public.create_denkspiel_profile();
create or replace function public.add_denkspiel_run()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set total_points=total_points+new.points, xp=xp+new.xp, played=played+1 where id=new.user_id;
  return new;
end; $$;
drop trigger if exists on_denkspiel_run_added on public.game_runs;
create trigger on_denkspiel_run_added after insert on public.game_runs for each row execute procedure public.add_denkspiel_run();
create or replace function public.import_legacy_progress(p_username text,p_total_points bigint,p_xp bigint,p_played bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,username,total_points,xp,played,legacy_imported_at)
  values(auth.uid(),left(coalesce(nullif(trim(p_username),''),'Spieler'),22),greatest(p_total_points,0),greatest(p_xp,0),greatest(p_played,0),now())
  on conflict(id) do update set
    username=excluded.username,total_points=excluded.total_points,xp=excluded.xp,played=excluded.played,legacy_imported_at=now()
  where public.profiles.legacy_imported_at is null;
end; $$;
revoke all on function public.import_legacy_progress(text,bigint,bigint,bigint) from public;
grant execute on function public.import_legacy_progress(text,bigint,bigint,bigint) to authenticated;
