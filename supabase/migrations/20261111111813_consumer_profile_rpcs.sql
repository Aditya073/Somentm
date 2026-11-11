alter table public.consumers add column if not exists profile_completed_at timestamptz;

create or replace function public.ensure_consumer()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := public.clerk_uid();
  v_id uuid;
begin
  if v_uid is null then
    perform public.raise_app_error('NOT_AUTHENTICATED', 'Please sign in again.');
  end if;

  if coalesce(auth.jwt() ->> 'app_role', 'consumer') <> 'consumer' then
    perform public.raise_app_error('ROLE_CONFLICT', 'This account is already used for another role.');
  end if;

  insert into public.consumers (clerk_user_id) values (v_uid)
  on conflict (clerk_user_id) do nothing;

  select id into v_id from public.consumers where clerk_user_id = v_uid;
  return v_id;
end;
$$;

create or replace function public.complete_consumer_profile(p_full_name text, p_phone text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := public.current_consumer_id();
  v_name text := btrim(coalesce(p_full_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[\s-]', '', 'g');
begin
  if v_id is null then
    perform public.raise_app_error('NO_CONSUMER', 'Please sign in again.');
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    perform public.raise_app_error('INVALID_NAME', 'Enter your full name (2 to 80 characters).');
  end if;
  if v_phone !~ '^(\+91)?[6-9][0-9]{9}$' then
    perform public.raise_app_error('INVALID_PHONE', 'Enter a valid 10-digit Indian mobile number.');
  end if;
  if v_phone !~ '^\+91' then
    v_phone := '+91' || v_phone;
  end if;

  update public.consumers
     set full_name = v_name,
         phone = v_phone,
         profile_completed_at = coalesce(profile_completed_at, now())
   where id = v_id;
end;
$$;

revoke all on function public.complete_consumer_profile(text, text) from public, anon;
grant execute on function public.complete_consumer_profile(text, text) to authenticated;
revoke all on function public.raise_app_error(text, text) from public, anon;