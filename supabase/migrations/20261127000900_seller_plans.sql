-- Seller subscription plans. Online billing is not connected yet: paid plans are activated by an admin
-- after payment is confirmed (admin_set_plan). Prices below are PLACEHOLDERS; review before launch.
create table plans (
  id text primary key,
  name text not null,
  price_kobo bigint not null check (price_kobo >= 0),
  max_products int check (max_products is null or max_products > 0),
  sort int not null default 0
);
insert into plans (id, name, price_kobo, max_products, sort) values
  ('free', 'Free', 0, 10, 1),
  ('pro', 'Pro', 500000, 100, 2),
  ('business', 'Business', 1500000, null, 3);

create table subscriptions (
  shop_id uuid primary key references shops(id) on delete cascade,
  plan_id text not null default 'free' references plans(id),
  status text not null default 'active' check (status in ('active','past_due','cancelled')),
  current_period_end timestamptz,
  provider text, provider_ref text,
  created_at timestamptz not null default now()
);
create table plan_requests (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  plan_id text not null references plans(id),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create unique index plan_requests_one_pending on plan_requests(shop_id) where status = 'pending';

alter table plans enable row level security;
alter table subscriptions enable row level security;
alter table plan_requests enable row level security;

create policy plans_read on plans for select using (true);
create policy plans_admin on plans for all using (has_role('admin')) with check (has_role('admin'));
create policy subs_read on subscriptions for select using (
  has_role('admin') or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy subs_admin on subscriptions for all using (has_role('admin')) with check (has_role('admin'));
create policy reqs_read on plan_requests for select using (
  has_role('admin') or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy reqs_insert on plan_requests for insert with check (
  status = 'pending' and plan_id <> 'free'
  and exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy reqs_admin_update on plan_requests for update using (has_role('admin')) with check (has_role('admin'));

-- The plan a shop is actually on right now (expired paid plans fall back to free).
create or replace function effective_plan(p_shop uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select s.plan_id from subscriptions s
                   where s.shop_id = p_shop and s.status = 'active'
                     and (s.current_period_end is null or s.current_period_end > now())), 'free');
$$;

create or replace function create_free_subscription() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into subscriptions(shop_id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger shops_free_sub after insert on shops for each row execute function create_free_subscription();
insert into subscriptions(shop_id) select id from shops on conflict do nothing;

create or replace function enforce_product_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int; cnt int;
begin
  select p.max_products into lim from plans p where p.id = effective_plan(new.shop_id);
  if lim is not null then
    select count(*) into cnt from products where shop_id = new.shop_id;
    if cnt >= lim then raise exception 'Your plan allows % products. Upgrade to add more.', lim; end if;
  end if;
  return new;
end $$;
create trigger products_limit before insert on products for each row execute function enforce_product_limit();

create or replace function admin_set_plan(p_shop uuid, p_plan text, p_months int default 1) returns void
language plpgsql security definer set search_path = public as $$
declare ends timestamptz;
begin
  if not has_role('admin') then raise exception 'admins only'; end if;
  if not exists (select 1 from plans where id = p_plan) then raise exception 'unknown plan'; end if;
  if p_plan = 'free' or p_months <= 0 then
    ends := null;
  else
    select greatest(now(), coalesce((select current_period_end from subscriptions where shop_id = p_shop and plan_id = p_plan and status = 'active'), now()))
           + make_interval(months => p_months) into ends;
  end if;
  insert into subscriptions(shop_id, plan_id, status, current_period_end, provider)
    values (p_shop, p_plan, 'active', ends, 'manual')
  on conflict (shop_id) do update set plan_id = excluded.plan_id, status = 'active',
    current_period_end = excluded.current_period_end, provider = 'manual';
  update plan_requests set status = 'approved' where shop_id = p_shop and status = 'pending' and plan_id = p_plan;
end $$;

-- Audit trigger must tolerate tables without an "id" column.
create or replace function audit_admin_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not has_role('admin') then return coalesce(new, old); end if;
  insert into audit_logs(actor_id, action, entity, entity_id, detail) values (
    auth.uid(), tg_op, tg_table_name,
    coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id', to_jsonb(new)->>'shop_id', to_jsonb(old)->>'shop_id'),
    case tg_op when 'INSERT' then jsonb_build_object('new', to_jsonb(new))
               when 'DELETE' then jsonb_build_object('old', to_jsonb(old))
               else jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)) end);
  return coalesce(new, old);
end $$;
create trigger subscriptions_audit after insert or update on subscriptions for each row execute function audit_admin_change();
