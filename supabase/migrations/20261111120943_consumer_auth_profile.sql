alter table public.consumers add column if not exists email text;

-- CQ-8: a Clerk account may be a consumer OR a fleet role, never both.
create or replace function public.consumer_role_conflict()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  t text;
  hit boolean;
begin
  if coalesce(auth.jwt() ->> 'app_role', 'consumer') <> 'consumer' then
    return true;
  end if;
  foreach t in array array['drivers', 'fleet_managers', 'staff'] loop
    if to_regclass(format('public.%I', t)) is not null then
      if not exists (select 1 from information_schema.columns
                     where table_schema = 'public' and table_name = t and column_name = 'clerk_user_id') then
        perform public.raise_app_error('ROLE_CHECK_MISCONFIGURED', 'Role table ' || t || ' has no clerk_user_id column.');
      end if;
      execute format('select exists (select 1 from public.%I where clerk_user_id = $1)', t)
        into hit using public.clerk_uid();
      if hit then
        return true;
      end if;
    end if;
  end loop;
  return false;
end;
$$;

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
  if public.consumer_role_conflict() then
    perform public.raise_app_error('ROLE_CONFLICT', 'This account is used for SomenTm Fleet. Use a different number/email.');
  end if;
  insert into public.consumers (clerk_user_id) values (v_uid)
  on conflict (clerk_user_id) do nothing;
  select id into v_id from public.consumers where clerk_user_id = v_uid;
  return v_id;
end;
$$;

drop function if exists public.complete_consumer_profile(text, text);
create function public.complete_consumer_profile(p_full_name text, p_phone text, p_email text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := public.current_consumer_id();
  v_name text := btrim(coalesce(p_full_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[\s-]', '', 'g');
  v_email text := nullif(btrim(coalesce(p_email, '')), '');
begin
  if v_id is null then
    perform public.raise_app_error('NO_CONSUMER', 'Please sign in again.');
  end if;
  if public.consumer_role_conflict() then
    perform public.raise_app_error('ROLE_CONFLICT', 'This account is used for SomenTm Fleet. Use a different number/email.');
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    perform public.raise_app_error('INVALID_NAME', 'Enter your full name (2 to 80 characters).');
  end if;
  if v_phone !~ '^(\+91)?[6-9][0-9]{9}$' then
    perform public.raise_app_error('INVALID_PHONE', 'Enter a valid 10-digit Indian mobile number.');
  end if;
  if v_email is not null and v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    perform public.raise_app_error('INVALID_EMAIL', 'Enter a valid email address.');
  end if;
  if v_phone !~ '^\+91' then
    v_phone := '+91' || v_phone;
  end if;

  update public.consumers
     set full_name = v_name,
         phone = v_phone,
         email = v_email,
         profile_completed_at = coalesce(profile_completed_at, now())
   where id = v_id;
end;
$$;

create or replace function public.clear_push_token(p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.push_tokens
   where consumer_id = public.current_consumer_id() and token = p_token;
end;
$$;

revoke all on function public.consumer_role_conflict() from public, anon;
revoke all on function public.complete_consumer_profile(text, text, text) from public, anon;
revoke all on function public.clear_push_token(text) from public, anon;
grant execute on function public.complete_consumer_profile(text, text, text) to authenticated;
grant execute on function public.clear_push_token(text) to authenticated;