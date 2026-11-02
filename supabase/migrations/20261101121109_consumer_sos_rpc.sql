create table consumers (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  full_name text, phone text,
  created_at timestamptz default now()
);
create table sos_tickets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid unique not null,
  consumer_id uuid not null references consumers(id),
  level int not null check (level between 1 and 3),
  lat double precision, lng double precision,
  status text not null default 'open',
  created_at timestamptz default now()
);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_consumer_id uuid not null references consumers(id),
  title text, body text,
  created_at timestamptz default now()
);
create table push_tokens (
  consumer_id uuid not null references consumers(id),
  token text not null,
  primary key (consumer_id, token)
);

create function clerk_uid() returns text language sql stable
  as $$ select auth.jwt()->>'sub' $$;
create function current_consumer_id() returns uuid language sql stable
  security definer set search_path = public
  as $$ select id from consumers where clerk_user_id = clerk_uid() $$;

create function ensure_consumer() returns uuid language plpgsql
  security definer set search_path = public as $$
declare v uuid;
begin
  if clerk_uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  insert into consumers (clerk_user_id) values (clerk_uid())
    on conflict (clerk_user_id) do nothing;
  select id into v from consumers where clerk_user_id = clerk_uid();
  return v;
end $$;

create function consumer_trigger_sos(p_client_id uuid, p_level int,
  p_lat double precision, p_lng double precision) returns uuid
  language plpgsql security definer set search_path = public as $$
declare cid uuid := current_consumer_id(); tid uuid;
begin
  if cid is null then raise exception 'NO_CONSUMER'; end if;
  -- TODO: check active subscription here
  insert into sos_tickets (client_id, consumer_id, level, lat, lng)
    values (p_client_id, cid, p_level, p_lat, p_lng)
    on conflict (client_id) do nothing;
  select id into tid from sos_tickets where client_id = p_client_id;
  return tid;
end $$;

create function save_push_token(p_token text) returns void
  language plpgsql security definer set search_path = public as $$
begin
  insert into push_tokens (consumer_id, token)
    values (current_consumer_id(), p_token) on conflict do nothing;
end $$;

alter table consumers enable row level security;
alter table sos_tickets enable row level security;
alter table notifications enable row level security;
alter table push_tokens enable row level security;
create policy own_consumer on consumers for select using (clerk_user_id = clerk_uid());
create policy own_sos on sos_tickets for select using (consumer_id = current_consumer_id());
create policy own_notif on notifications for select using (recipient_consumer_id = current_consumer_id());

revoke execute on all functions in schema public from public, anon;
grant execute on function ensure_consumer, consumer_trigger_sos, save_push_token to authenticated;

alter publication supabase_realtime add table sos_tickets;