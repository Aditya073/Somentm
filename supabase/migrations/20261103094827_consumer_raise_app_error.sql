create or replace function raise_app_error(p_code text, p_msg text)
returns void language plpgsql as $$
begin
  raise exception '%', p_msg using errcode = 'P0001', detail = p_code;
end $$;