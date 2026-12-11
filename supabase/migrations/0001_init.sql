create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists btree_gist with schema extensions;
grant usage on schema extensions to anon, authenticated;

create or replace function public.is_admin() returns boolean language sql stable as $$
  select coalesce((auth.jwt()->'app_metadata'->>'role') = 'admin', false);
$$;

create table if not exists public.services (
  id text primary key,
  name text not null,
  description text not null default '',
  duration_minutes integer not null check (duration_minutes between 15 and 480),
  price_cents integer not null check (price_cents >= 0),
  image_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weekly_availability (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  check (closes_at > opens_at)
);

create table if not exists public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  exception_date date not null unique,
  opens_at time,
  closes_at time,
  note text,
  check ((opens_at is null and closes_at is null) or (closes_at > opens_at))
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  service_id text not null references public.services(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null default '',
  customer_note text not null default '',
  status text not null default 'pending' check (status in ('pending','confirmed','declined','cancelled','completed')),
  manage_token_hash bytea not null,
  manage_token_expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

alter table public.bookings drop constraint if exists bookings_no_overlap;
alter table public.bookings add constraint bookings_no_overlap exclude using gist
  (tsrange(starts_at at time zone 'UTC', (ends_at at time zone 'UTC') + interval '15 minutes', '[)') with &&)
  where (status in ('pending','confirmed'));

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '',
  description text not null default '',
  image_url text not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.services enable row level security;
alter table public.weekly_availability enable row level security;
alter table public.availability_exceptions enable row level security;
alter table public.bookings enable row level security;
alter table public.portfolio_items enable row level security;

create policy "Public can view active services" on public.services for select using (active or public.is_admin());
create policy "Admins manage services" on public.services for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage weekly hours" on public.weekly_availability for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage exceptions" on public.availability_exceptions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage bookings" on public.bookings for all using (public.is_admin()) with check (public.is_admin());
create policy "Public can view portfolio" on public.portfolio_items for select using (published or public.is_admin());
create policy "Admins manage portfolio" on public.portfolio_items for all using (public.is_admin()) with check (public.is_admin());

grant select on public.services, public.portfolio_items to anon, authenticated;
grant all on public.services, public.weekly_availability, public.availability_exceptions, public.bookings, public.portfolio_items to authenticated;

create or replace function public.available_slots(p_service_id text, p_date date)
returns table(starts_at timestamptz)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_duration integer;
  v_window record;
  v_start timestamptz;
  v_end timestamptz;
  v_now timestamptz := now();
begin
  select duration_minutes into v_duration from public.services where id = p_service_id and active;
  if v_duration is null or p_date < (v_now at time zone 'Europe/Paris')::date then return; end if;
  for v_window in
    select e.opens_at,e.closes_at from public.availability_exceptions e where e.exception_date=p_date and e.opens_at is not null
    union all
    select w.opens_at,w.closes_at from public.weekly_availability w where w.weekday=extract(dow from p_date)::smallint
      and not exists(select 1 from public.availability_exceptions e where e.exception_date=p_date)
  loop
    v_start := (p_date + v_window.opens_at) at time zone 'Europe/Paris';
    v_end := (p_date + v_window.closes_at) at time zone 'Europe/Paris';
    while v_start + make_interval(mins => v_duration) <= v_end loop
      if v_start > v_now and not exists (
        select 1 from public.bookings b where b.status in ('pending','confirmed')
        and tstzrange(b.starts_at,b.ends_at + interval '15 minutes','[)') && tstzrange(v_start,v_start + make_interval(mins => v_duration + 15),'[)')
      ) then starts_at := v_start; return next; end if;
      v_start := v_start + interval '30 minutes';
    end loop;
  end loop;
end $$;

create or replace function public.create_booking(
  p_service_id text, p_starts_at timestamptz, p_name text, p_email text, p_phone text default '', p_note text default ''
) returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare
  v_service public.services%rowtype;
  v_token text := encode(gen_random_bytes(32),'hex');
  v_booking public.bookings%rowtype;
begin
  select * into v_service from public.services where id=p_service_id and active;
  if not found then raise exception 'service_unavailable'; end if;
  if not exists(select 1 from public.available_slots(p_service_id,(p_starts_at at time zone 'Europe/Paris')::date) s where s.starts_at=p_starts_at) then raise exception 'slot_unavailable' using errcode='23P01'; end if;
  insert into public.bookings(service_id,starts_at,ends_at,customer_name,customer_email,customer_phone,customer_note,manage_token_hash)
  values(p_service_id,p_starts_at,p_starts_at+make_interval(mins=>v_service.duration_minutes),left(trim(p_name),100),lower(trim(p_email)),left(trim(coalesce(p_phone,'')),30),left(trim(coalesce(p_note,'')),1000),digest(v_token,'sha256'))
  returning * into v_booking;
  return jsonb_build_object('id',v_booking.id,'manage_token',v_token,'status',v_booking.status);
end $$;

create or replace function public.available_dates(p_service_id text, p_from date, p_days integer default 21)
returns table(available_date date) language plpgsql security definer set search_path=public,pg_temp as $$
declare v_offset integer;
begin
  if p_days<1 or p_days>31 then raise exception 'invalid_range'; end if;
  for v_offset in 0..p_days-1 loop
    if exists(select 1 from public.available_slots(p_service_id,p_from+v_offset) s) then
      available_date:=p_from+v_offset;return next;
    end if;
  end loop;
end $$;

create or replace function public.cancel_booking(p_token text) returns boolean language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare v_count integer;
begin
  update public.bookings set status='cancelled',updated_at=now() where manage_token_hash=digest(p_token,'sha256') and manage_token_expires_at>now() and status in ('pending','confirmed') and starts_at>now() + interval '24 hours';
  get diagnostics v_count=row_count;
  return v_count=1;
end $$;

revoke all on function public.create_booking(text,timestamptz,text,text,text,text) from public;
grant execute on function public.create_booking(text,timestamptz,text,text,text,text) to anon, authenticated;
revoke all on function public.available_slots(text,date) from public;
grant execute on function public.available_slots(text,date) to anon, authenticated;
grant execute on function public.available_dates(text,date,integer) to anon, authenticated;
grant execute on function public.cancel_booking(text) to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('studio-media','studio-media',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do nothing;
create policy "Public read studio media" on storage.objects for select using (bucket_id='studio-media');
create policy "Admins upload studio media" on storage.objects for insert to authenticated with check (bucket_id='studio-media' and public.is_admin());
create policy "Admins update studio media" on storage.objects for update to authenticated using (bucket_id='studio-media' and public.is_admin()) with check (bucket_id='studio-media' and public.is_admin());
create policy "Admins delete studio media" on storage.objects for delete to authenticated using (bucket_id='studio-media' and public.is_admin());

insert into public.services(id,name,description,duration_minutes,price_cents,sort_order) values
('retwist','Retwist','Reprise et entretien des racines.',90,4000,1),
('starter-locks','Starter Locks','Création et départ de locks.',120,6000,2),
('locs-styling','Locs Styling','Création de coiffures sur locks existantes.',45,2500,3),
('entretien-complet','Entretien complet','Entretien et coiffage.',150,7500,4)
on conflict(id) do nothing;

insert into public.weekly_availability(weekday,opens_at,closes_at) values
(5,'10:00','18:00'),(6,'10:00','18:00')
on conflict do nothing;
