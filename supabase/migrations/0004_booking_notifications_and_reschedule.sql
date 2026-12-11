alter table public.bookings
  add column if not exists customer_sms_consent boolean not null default false,
  add column if not exists customer_sms_consent_at timestamptz;

drop function if exists public.create_booking(text, timestamptz, text, text, text, text);

create or replace function public.create_booking(
  p_service_id text,
  p_starts_at timestamptz,
  p_name text,
  p_email text,
  p_phone text default '',
  p_note text default '',
  p_sms_consent boolean default false
) returns jsonb
language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare
  v_service public.services%rowtype;
  v_token text := encode(gen_random_bytes(32),'hex');
  v_booking public.bookings%rowtype;
begin
  if not p_sms_consent then raise exception 'sms_consent_required'; end if;
  select * into v_service from public.services where id=p_service_id and active;
  if not found then raise exception 'service_unavailable'; end if;
  if not exists(select 1 from public.available_slots(p_service_id,(p_starts_at at time zone 'Europe/Paris')::date) s where s.starts_at=p_starts_at) then
    raise exception 'slot_unavailable' using errcode='23P01';
  end if;
  insert into public.bookings(service_id,starts_at,ends_at,customer_name,customer_email,customer_phone,customer_note,customer_sms_consent,customer_sms_consent_at,manage_token_hash)
  values(p_service_id,p_starts_at,p_starts_at+make_interval(mins=>v_service.duration_minutes),left(trim(p_name),100),lower(trim(p_email)),left(trim(coalesce(p_phone,'')),30),left(trim(coalesce(p_note,'')),1000),p_sms_consent,now(),digest(v_token,'sha256'))
  returning * into v_booking;
  return jsonb_build_object('id',v_booking.id,'manage_token',v_token,'status',v_booking.status);
end $$;

revoke all on function public.create_booking(text,timestamptz,text,text,text,text,boolean) from public;
grant execute on function public.create_booking(text,timestamptz,text,text,text,text,boolean) to anon,authenticated;

create or replace function public.get_booking_manage_details(p_token text)
returns table(service_id text, service_name text, starts_at timestamptz, status text, customer_name text, customer_email text, customer_phone text, customer_sms_consent boolean)
language sql security definer set search_path=public,extensions,pg_temp as $$
  select b.service_id,s.name,b.starts_at,b.status,b.customer_name,b.customer_email,b.customer_phone,b.customer_sms_consent
  from public.bookings b join public.services s on s.id=b.service_id
  where b.manage_token_hash=digest(p_token,'sha256') and b.manage_token_expires_at>now();
$$;

create or replace function public.reschedule_booking(p_token text, p_new_starts_at timestamptz)
returns boolean language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare
  v_booking public.bookings%rowtype;
  v_duration integer;
begin
  select * into v_booking from public.bookings
    where manage_token_hash=digest(p_token,'sha256') and manage_token_expires_at>now()
      and status in ('pending','confirmed') and starts_at>now()+interval '24 hours'
    for update;
  if not found or p_new_starts_at<=now()+interval '24 hours' or p_new_starts_at=v_booking.starts_at then return false; end if;

  select duration_minutes into v_duration from public.services where id=v_booking.service_id and active;
  if v_duration is null then return false; end if;

  -- Temporarily release this booking so available_slots can check the new time.
  update public.bookings set status='cancelled' where id=v_booking.id;
  if not exists(select 1 from public.available_slots(v_booking.service_id,(p_new_starts_at at time zone 'Europe/Paris')::date) s where s.starts_at=p_new_starts_at) then
    update public.bookings set status=v_booking.status where id=v_booking.id;
    return false;
  end if;

  update public.bookings set starts_at=p_new_starts_at, ends_at=p_new_starts_at+make_interval(mins=>v_duration), status='pending', updated_at=now()
    where id=v_booking.id;
  return true;
exception when exclusion_violation then
  return false;
end $$;

revoke all on function public.get_booking_manage_details(text) from public;
grant execute on function public.get_booking_manage_details(text) to anon,authenticated;
revoke all on function public.reschedule_booking(text,timestamptz) from public;
grant execute on function public.reschedule_booking(text,timestamptz) to anon,authenticated;
