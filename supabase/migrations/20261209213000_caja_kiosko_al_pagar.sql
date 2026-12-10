-- Caja y kiosko al quedar el pago activo. No convierte mesas de salón.

create or replace function public.ensure_paid_channels(p_restaurant uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_number int;
begin
  if p_restaurant is null then
    return;
  end if;

  if not exists (
    select 1 from public.dining_tables
    where restaurant_id = p_restaurant and channel_type = 'caja'
  ) then
    if not exists (
      select 1 from public.dining_tables
      where restaurant_id = p_restaurant and number = 1
    ) then
      v_number := 1;
    else
      select coalesce(max(number), 0) + 1 into v_number
      from public.dining_tables
      where restaurant_id = p_restaurant;
    end if;
    insert into public.dining_tables (restaurant_id, number, seats, state, active, channel_type)
    values (p_restaurant, v_number, 1, 'libre', true, 'caja');
  end if;

  if not exists (
    select 1 from public.dining_tables
    where restaurant_id = p_restaurant and channel_type = 'kiosko'
  ) then
    select coalesce(max(number), 0) + 1 into v_number
    from public.dining_tables
    where restaurant_id = p_restaurant;
    insert into public.dining_tables (restaurant_id, number, seats, state, active, channel_type)
    values (p_restaurant, v_number, 1, 'libre', true, 'kiosko');
  end if;
end;
$$;

revoke all on function public.ensure_paid_channels(uuid) from public, anon, authenticated;
grant execute on function public.ensure_paid_channels(uuid) to service_role;

create or replace function public.activate_plan(
  p_restaurant uuid,
  p_plan text,
  p_billing text default 'mensual',
  p_provider text default 'mercadopago',
  p_provider_ref text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_canon text;
  v_amount numeric(10,2);
  v_days int;
  v_id uuid;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'activar plan solo desde el webhook';
  end if;

  v_canon := public.canonical_plan(p_plan);
  if v_canon is null then
    raise exception 'plan inválido';
  end if;

  if p_provider_ref is not null then
    select id into v_id
    from public.subscriptions
    where provider = coalesce(p_provider, 'mercadopago')
      and provider_ref = p_provider_ref
      and status = 'active'
    limit 1;
    if v_id is not null then
      perform public.ensure_paid_channels(p_restaurant);
      return v_id;
    end if;
  end if;

  if coalesce(p_billing, 'mensual') = 'anual' then
    v_days := 365;
    v_amount := case v_canon
      when 'brasa' then 3000
      when 'comal' then 5000
      when 'fogon' then 8000
      when 'brasas' then 5000
      when 'comales' then 8000
      else 10000
    end;
  else
    v_days := 30;
    v_amount := case v_canon
      when 'brasa' then 300
      when 'comal' then 500
      when 'fogon' then 800
      when 'brasas' then 500
      when 'comales' then 800
      else 1000
    end;
  end if;

  insert into public.subscriptions (
    restaurant_id, plan, status, amount, billing, provider, provider_ref, ends_at
  ) values (
    p_restaurant,
    v_canon,
    'active',
    v_amount,
    coalesce(p_billing, 'mensual'),
    coalesce(p_provider, 'mercadopago'),
    p_provider_ref,
    now() + make_interval(days => v_days)
  )
  returning id into v_id;

  update public.subscriptions
  set status = 'replaced'
  where restaurant_id = p_restaurant
    and status in ('active', 'trialing')
    and id <> v_id;

  perform public.ensure_paid_channels(p_restaurant);
  return v_id;
end;
$$;

revoke all on function public.activate_plan(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.activate_plan(uuid, text, text, text, text) to service_role;

do $$
declare
  r uuid;
begin
  for r in
    select distinct restaurant_id
    from public.subscriptions
    where status = 'active'
      and (ends_at is null or ends_at > now())
  loop
    perform public.ensure_paid_channels(r);
  end loop;
end $$;
