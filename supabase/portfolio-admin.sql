-- Apply to a new dedicated portfolio Supabase project only.
-- No other tables or users are modified. Run in a transaction.
begin;
create table if not exists public.portfolio_admin_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.portfolio_admin_accounts enable row level security;
revoke all on public.portfolio_admin_accounts from public, anon, authenticated;

create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.portfolio_admin_accounts where user_id = auth.uid());
$$;
revoke all on function public.is_portfolio_admin() from public,anon,authenticated;
grant execute on function public.is_portfolio_admin() to authenticated;

create table if not exists public.portfolio_content (
  slot text primary key check (slot in ('draft','published')),
  content jsonb not null check (jsonb_typeof(content)='object' and octet_length(content::text)<=250000),
  revision bigint not null check (revision>0),
  updated_at timestamptz not null default now()
);
alter table public.portfolio_content enable row level security;
revoke all on public.portfolio_content from public,anon,authenticated;
grant select on public.portfolio_content to anon,authenticated;
drop policy if exists portfolio_published_read on public.portfolio_content;
create policy portfolio_published_read on public.portfolio_content for select to anon,authenticated using (slot='published');
drop policy if exists portfolio_admin_read on public.portfolio_content;
create policy portfolio_admin_read on public.portfolio_content for select to authenticated using (public.is_portfolio_admin());

create table if not exists public.portfolio_history (
  revision bigint primary key,
  content jsonb not null check(jsonb_typeof(content)='object'),
  published_at timestamptz not null default now()
);
alter table public.portfolio_history enable row level security;
revoke all on public.portfolio_history from public,anon,authenticated;
grant select on public.portfolio_history to authenticated;
drop policy if exists portfolio_admin_history on public.portfolio_history;
create policy portfolio_admin_history on public.portfolio_history for select to authenticated using (public.is_portfolio_admin());

-- Only an allowlisted, authenticated owner can change content.
-- Expected revisions prevent silently overwriting a newer draft from another tab.
create or replace function public.save_portfolio_draft(p_content jsonb,p_expected bigint)
returns bigint language plpgsql security definer set search_path=''
as $$
declare next_revision bigint;
begin
  if not public.is_portfolio_admin() then raise exception 'Not authorized' using errcode='42501';end if;
  if p_expected is null or p_expected<0 or p_content is null or jsonb_typeof(p_content)<>'object'
    or octet_length(p_content::text)>250000 then raise exception 'Invalid draft' using errcode='22023';end if;
  if p_expected=0 then
    insert into public.portfolio_content(slot,content,revision)
      values('draft',p_content,1) on conflict(slot) do nothing returning revision into next_revision;
  else
    update public.portfolio_content set content=p_content,revision=revision+1,updated_at=now()
      where slot='draft' and revision=p_expected returning revision into next_revision;
  end if;
  if next_revision is null then raise exception 'Draft changed, reload before saving' using errcode='40001';end if;
  return next_revision;
end $$;
revoke all on function public.save_portfolio_draft(jsonb,bigint) from public,anon,authenticated;
grant execute on function public.save_portfolio_draft(jsonb,bigint) to authenticated;

create or replace function public.publish_portfolio_draft(p_expected bigint)
returns bigint language plpgsql security definer set search_path=''
as $$
declare
  snapshot jsonb;
  actual bigint;
  next_revision bigint;
begin
  if not public.is_portfolio_admin() then raise exception 'Not authorized' using errcode='42501';end if;
  select content,revision into snapshot,actual from public.portfolio_content where slot='draft' for update;
  if actual is null or p_expected is null or actual<>p_expected then
    raise exception 'Draft changed or not saved' using errcode='40001';
  end if;
  insert into public.portfolio_content as pc(slot,content,revision) values('published',snapshot,1)
    on conflict(slot) do update set content=excluded.content,revision=pc.revision+1,updated_at=now()
    returning revision into next_revision;
  insert into public.portfolio_history(revision,content,published_at) values(next_revision,snapshot,now());
  return next_revision;
end $$;
revoke all on function public.publish_portfolio_draft(bigint) from public,anon,authenticated;
grant execute on function public.publish_portfolio_draft(bigint) to authenticated;

-- This bucket is for deliberately PUBLIC portfolio photos and PDFs ONLY.
-- Public URLs work without auth; anonymous listing and writes are not allowed.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-media','portfolio-media',true,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do nothing;
drop policy if exists portfolio_media_owner_select on storage.objects;
create policy portfolio_media_owner_select on storage.objects for select to authenticated
using(bucket_id='portfolio-media' and public.is_portfolio_admin());
drop policy if exists portfolio_media_owner_insert on storage.objects;
create policy portfolio_media_owner_insert on storage.objects for insert to authenticated
with check(bucket_id='portfolio-media' and public.is_portfolio_admin() and (storage.foldername(name))[1]='uploads');
-- No UPDATE/DELETE policies: replace by uploading a new file, not destroying prior assets.
commit;

-- After setting up the ONE personal owner account under Auth > Users,
-- copy that exact user's UUID and run this separately in the SQL Editor:
-- insert into public.portfolio_admin_accounts(user_id) values ('YOUR-OWNER-USER-UUID');
-- Never use a password, email, service role or secret key in this migration.
