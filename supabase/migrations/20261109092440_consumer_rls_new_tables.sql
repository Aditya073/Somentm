create policy consumer_vehicles_select_own on public.consumer_vehicles
  for select to authenticated using (consumer_id = (select public.current_consumer_id()));
create policy consumer_subscriptions_select_own on public.consumer_subscriptions
  for select to authenticated using (consumer_id = (select public.current_consumer_id()));
create policy consumer_usage_select_own on public.consumer_usage
  for select to authenticated using (consumer_id = (select public.current_consumer_id()));
create policy emergency_contacts_select_own on public.emergency_contacts
  for select to authenticated using (consumer_id = (select public.current_consumer_id()));

create policy consumer_plans_select_active on public.consumer_plans
  for select to authenticated using (is_active);
create policy doorstep_services_select_active on public.doorstep_services
  for select to authenticated using (is_active);

revoke all on public.consumer_vehicles, public.consumer_plans, public.consumer_subscriptions,
  public.consumer_usage, public.doorstep_services, public.emergency_contacts from public, anon, authenticated;
grant select on public.consumer_vehicles, public.consumer_plans, public.consumer_subscriptions,
  public.consumer_usage, public.doorstep_services, public.emergency_contacts to authenticated;