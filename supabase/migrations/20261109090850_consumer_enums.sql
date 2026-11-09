create type public.sos_status as enum ('open', 'assigned', 'arrived', 'closed', 'cancelled');
create type public.consumer_vehicle_type as enum ('car', 'bike', 'scooter', 'other');
create type public.plan_interval as enum ('month', 'year');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'cancelled', 'expired');
create type public.doorstep_category as enum ('battery', 'tyre', 'fuel', 'lockout', 'minor_repair');
create type public.usage_kind as enum ('sos', 'doorstep', 'towing');