-- OjaSquare Phase 1 core schema. Money is stored in kobo (integer) to avoid float errors.
create extension if not exists pgcrypto;

create type app_role as enum ('customer','seller','admin','errand','logistics');
create type shop_status as enum ('pending','approved','rejected','suspended');
create type order_status as enum ('requested','seller_confirmed','ready','out_for_delivery','completed','cancelled','disputed');
create type fulfilment_method as enum ('pickup','errand','logistics');

create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null, last_name text not null,
  phone text unique, email text,
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now()
);
create table user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  primary key (user_id, role)
);

create or replace function has_role(r app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from user_roles where user_id = auth.uid() and role = r);
$$;

create table markets (
  id uuid primary key default gen_random_uuid(),
  name text not null, city text not null, state text not null,
  address text, description text, cover_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique, slug text not null unique
);
create table shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  market_id uuid not null references markets(id),
  name text not null, stall_number text, description text,
  logo_url text, cover_url text,
  status shop_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index on shops(market_id); create index on shops(owner_id);

create table products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  category_id uuid references product_categories(id),
  name text not null, description text,
  unit text not null check (unit in ('kg','g','litre','piece','bag','pack','paint_bucket','crate')),
  price_kobo bigint not null check (price_kobo >= 0),
  stock_qty numeric(12,2) not null default 0 check (stock_qty >= 0),
  is_available boolean not null default true,
  image_url text,
  created_at timestamptz not null default now()
);
create index on products(shop_id); create index on products(category_id);
create index on products using gin (to_tsvector('simple', name));

create table carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
create table cart_items (
  cart_id uuid not null references carts(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  qty numeric(12,2) not null check (qty > 0),
  primary key (cart_id, product_id)
);

create table checkouts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id),
  fulfilment fulfilment_method not null default 'pickup',
  total_kobo bigint not null,
  created_at timestamptz not null default now()
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique default ('OJA-' || upper(substr(gen_random_uuid()::text,1,8))),
  checkout_id uuid not null references checkouts(id),
  customer_id uuid not null references auth.users(id),
  shop_id uuid not null references shops(id),
  status order_status not null default 'requested',
  subtotal_kobo bigint not null,
  pickup_pin text not null default lpad((floor(random()*10000))::int::text, 4, '0'),
  created_at timestamptz not null default now()
);
create index on orders(customer_id); create index on orders(shop_id);
-- Snapshot of confirmed price/quantity at order time
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null, unit text not null,
  unit_price_kobo bigint not null, qty numeric(12,2) not null
);
create table order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status order_status not null, changed_by uuid, note text,
  created_at timestamptz not null default now()
);
create table messages (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id),
  customer_id uuid not null references auth.users(id),
  order_id uuid references orders(id),
  sender_id uuid not null references auth.users(id),
  body text, image_url text,
  created_at timestamptz not null default now()
);
create table audit_logs (
  id bigserial primary key, actor_id uuid, action text not null,
  entity text not null, entity_id text, detail jsonb,
  created_at timestamptz not null default now()
);

-- Atomic multi-vendor checkout: locks stock rows, splits by shop, snapshots prices.
create or replace function place_checkout()
returns uuid language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); cid uuid; chk uuid; oid uuid;
  s record; i record; total bigint := 0; sub bigint;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select id into cid from carts where user_id = uid;
  if cid is null or not exists (select 1 from cart_items where cart_id = cid) then
    raise exception 'cart is empty'; end if;

  insert into checkouts(customer_id, total_kobo) values (uid, 0) returning id into chk;

  for s in select distinct p.shop_id from cart_items ci join products p on p.id = ci.product_id where ci.cart_id = cid loop
    insert into orders(checkout_id, customer_id, shop_id, subtotal_kobo) values (chk, uid, s.shop_id, 0) returning id into oid;
    sub := 0;
    for i in
      select p.id, p.name, p.unit, p.price_kobo, p.stock_qty, p.is_available, ci.qty
      from cart_items ci join products p on p.id = ci.product_id
      where ci.cart_id = cid and p.shop_id = s.shop_id
      for update of p
    loop
      if not i.is_available or i.stock_qty < i.qty then
        raise exception 'insufficient stock for %', i.name; end if;
      update products set stock_qty = stock_qty - i.qty where id = i.id;
      insert into order_items(order_id, product_id, product_name, unit, unit_price_kobo, qty)
        values (oid, i.id, i.name, i.unit, i.price_kobo, i.qty);
      sub := sub + (i.price_kobo * i.qty)::bigint;
    end loop;
    update orders set subtotal_kobo = sub where id = oid;
    insert into order_status_history(order_id, status, changed_by) values (oid, 'requested', uid);
    total := total + sub;
  end loop;

  update checkouts set total_kobo = total where id = chk;
  delete from cart_items where cart_id = cid;
  return chk;
end $$;

-- Row Level Security
alter table user_profiles enable row level security;
alter table user_roles enable row level security;
alter table markets enable row level security;
alter table product_categories enable row level security;
alter table shops enable row level security;
alter table products enable row level security;
alter table carts enable row level security;
alter table cart_items enable row level security;
alter table checkouts enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_status_history enable row level security;
alter table messages enable row level security;
alter table audit_logs enable row level security;

create policy profile_self on user_profiles for all using (id = auth.uid() or has_role('admin')) with check (id = auth.uid());
create policy roles_read_self on user_roles for select using (user_id = auth.uid() or has_role('admin'));
create policy roles_admin_write on user_roles for all using (has_role('admin')) with check (has_role('admin'));

create policy markets_read on markets for select using (is_active or has_role('admin'));
create policy markets_admin on markets for all using (has_role('admin')) with check (has_role('admin'));
create policy cats_read on product_categories for select using (true);
create policy cats_admin on product_categories for all using (has_role('admin')) with check (has_role('admin'));

create policy shops_read on shops for select using (status = 'approved' or owner_id = auth.uid() or has_role('admin'));
create policy shops_owner_insert on shops for insert with check (owner_id = auth.uid() and status = 'pending');
create policy shops_owner_update on shops for update using (owner_id = auth.uid() and status in ('pending','approved'))
  with check (owner_id = auth.uid() and status in ('pending','approved'));
create policy shops_admin on shops for all using (has_role('admin')) with check (has_role('admin'));

create policy products_read on products for select using (
  exists (select 1 from shops s where s.id = shop_id and (s.status = 'approved' or s.owner_id = auth.uid())) or has_role('admin'));
create policy products_owner on products for all
  using (exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid() and s.status = 'approved'))
  with check (exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid() and s.status = 'approved'));

create policy carts_self on carts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy cart_items_self on cart_items for all
  using (exists (select 1 from carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from carts c where c.id = cart_id and c.user_id = auth.uid()));

create policy checkouts_self on checkouts for select using (customer_id = auth.uid() or has_role('admin'));
create policy orders_read on orders for select using (
  customer_id = auth.uid() or has_role('admin')
  or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy orders_seller_update on orders for update
  using (exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy order_items_read on order_items for select using (
  exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or has_role('admin')
    or exists (select 1 from shops s where s.id = o.shop_id and s.owner_id = auth.uid()))));
create policy history_read on order_status_history for select using (
  exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or has_role('admin')
    or exists (select 1 from shops s where s.id = o.shop_id and s.owner_id = auth.uid()))));

create policy messages_read on messages for select using (
  customer_id = auth.uid() or has_role('admin')
  or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy messages_send on messages for insert with check (
  sender_id = auth.uid() and (customer_id = auth.uid()
  or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid())));
create policy audit_admin_read on audit_logs for select using (has_role('admin'));

-- Self-registration may only grant the customer or seller role, never admin.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into user_profiles(id, first_name, last_name, phone, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'first_name',''), coalesce(new.raw_user_meta_data->>'last_name',''), new.phone, new.email);
  insert into user_roles(user_id, role) values (new.id, 'customer');
  insert into carts(user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
