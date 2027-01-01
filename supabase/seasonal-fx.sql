-- Seasonal FX is independent from the existing portfolio draft and publish history.
-- Apply once in the dedicated orbital-portfolio Supabase SQL Editor.
begin;
create table if not exists public.portfolio_season_settings (
  id boolean primary key default true check (id),
  settings jsonb not null default '[]'::jsonb
    check (jsonb_typeof(settings) = 'array' and octet_length(settings::text) <= 40000 and jsonb_array_length(settings) <= 12),
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now()
);
insert into public.portfolio_season_settings(id) values(true) on conflict(id) do nothing;
alter table public.portfolio_season_settings enable row level security;
revoke all on public.portfolio_season_settings from public, anon, authenticated;
grant select on public.portfolio_season_settings to anon, authenticated;
drop policy if exists seasonal_public_read on public.portfolio_season_settings;
create policy seasonal_public_read on public.portfolio_season_settings for select to anon, authenticated using (id);
create or replace function public.save_season_settings(p_settings jsonb, p_expected bigint)
returns bigint language plpgsql security definer set search_path=''
as $$
declare next_revision bigint;
begin
  if not public.is_portfolio_admin() then
    raise exception 'Not a portfolio administrator' using errcode='42501';
  end if;
  if p_expected is null or p_expected < 0 or p_settings is null
      or jsonb_typeof(p_settings) <> 'array' or octet_length(p_settings::text) > 40000 then
    raise exception 'Invalid seasonal settings' using errcode='22023';
  end if;
  if jsonb_array_length(p_settings) > 12 then raise exception 'Too many seasonal settings' using errcode='22023'; end if;
  update public.portfolio_season_settings set settings=p_settings,revision=revision+1,updated_at=now()
    where id=true and revision=p_expected returning revision into next_revision;
  if next_revision is null then raise exception 'Season settings changed; reload' using errcode='40001'; end if;
  return next_revision;
end;
$$;
revoke all on function public.save_season_settings(jsonb,bigint) from public, anon, authenticated;
grant execute on function public.save_season_settings(jsonb,bigint) to authenticated;
commit;
