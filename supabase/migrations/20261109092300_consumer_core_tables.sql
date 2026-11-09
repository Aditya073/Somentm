create table public.consumer_vehicles (
  id uuid primary key default gen_random_uuid(),
  consumer_id uuid not null references public.consumers(id) on delete cascade,
  plate text not null check (plate ~ '^[A-Z]{2}[0-9]{2}[A-Z]{1,3}[0-9]{4}$'),
  vehicle_type public.consumer_vehicle_type not null default 'car',
  make text,
  model text,
  year smallint check (year between 1980 and 2100),
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (consumer_id, plate)
);
create unique index consumer_vehicles_one_primary on public.consumer_vehicles (consumer_id) where is_primary;

create table public.consumer_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  plan_interval public.plan_interval not null,
  price_paise integer not null check (price_paise >= 0),
  sos_quota integer not null default 0 check (sos_quota >= 0),
  doorstep_quota integer not null default 0 check (doorstep_quota >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.consumer_subscriptions (
  id uuid primary key default gen_random_uuid(),
  consumer_id uuid not null references public.consumers(id) on delete cascade,
  plan_id uuid not null references public.consumer_plans(id),
  status public.subscription_status not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  razorpay_subscription_id text unique,
  created_at timestamptz not null default now()
);
create unique index consumer_subscriptions_one_live
  on public.consumer_subscriptions (consumer_id) where status in ('trialing', 'active', 'past_due');

create table public.consumer_usage (
  id uuid primary key default gen_random_uuid(),
  consumer_id uuid not null references public.consumers(id) on delete cascade,
  subscription_id uuid references public.consumer_subscriptions(id),
  kind public.usage_kind not null,
  ref_id uuid,
  client_id uuid not null,
  used_at timestamptz not null default now(),
  unique (consumer_id, client_id)
);
create index consumer_usage_lookup on public.consumer_usage (consumer_id, kind, used_at desc);

create table public.doorstep_services (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  category public.doorstep_category not null,
  name text not null,
  description text,
  price_paise integer not null check (price_paise >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  consumer_id uuid not null references public.consumers(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^\+91[6-9][0-9]{9}$'),
  relation text,
  created_at timestamptz not null default now(),
  unique (consumer_id, phone)
);

alter table public.consumer_vehicles enable row level security;
alter table public.consumer_plans enable row level security;
alter table public.consumer_subscriptions enable row level security;
alter table public.consumer_usage enable row level security;
alter table public.doorstep_services enable row level security;
alter table public.emergency_contacts enable row level security;

-- Seeds. PLACEHOLDER numbers: replace with the real pricing before launch.
insert into public.consumer_plans (code, name, plan_interval, price_paise, sos_quota, doorstep_quota, sort_order) values
  ('free',  'Free',  'month', 0,      1, 0, 1),
  ('basic', 'Basic', 'month', 19900,  3, 1, 2),
  ('plus',  'Plus',  'year',  149900, 12, 4, 3);

insert into public.doorstep_services (code, category, name, description, price_paise, sort_order) values
  ('battery_jump', 'battery', 'Battery jump-start', 'We bring a jump-starter to you.', 29900, 1),
  ('tyre_change',  'tyre',    'Tyre change',        'Spare tyre fitted on the spot.',   24900, 2),
  ('fuel_5l',      'fuel',    'Emergency fuel',     '5 litres delivered.',              19900, 3),
  ('lockout',      'lockout', 'Lockout help',       'Get back into your vehicle.',      34900, 4);