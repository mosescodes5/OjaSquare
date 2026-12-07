-- Pickup PIN moves to a table sellers cannot read. Only the customer sees it;
-- the seller proves handover by entering it into complete_order().
create table order_pins (
  order_id uuid primary key references orders(id) on delete cascade,
  pin text not null,
  attempts int not null default 0
);
alter table order_pins enable row level security;
create policy pins_customer_read on order_pins for select using (
  exists (select 1 from orders o where o.id = order_id and o.customer_id = auth.uid()));

insert into order_pins(order_id, pin) select id, pickup_pin from orders on conflict do nothing;

create or replace function guard_order_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if current_setting('app.completing', true) = '1' then return new; end if;
  if has_role('admin') then return new; end if;
  if new.subtotal_kobo <> old.subtotal_kobo or new.customer_id <> old.customer_id
     or new.shop_id <> old.shop_id or new.checkout_id <> old.checkout_id then
    raise exception 'order fields are immutable';
  end if;
  if new.status <> old.status and not (
       (old.status = 'requested' and new.status in ('seller_confirmed','cancelled'))
    or (old.status = 'seller_confirmed' and new.status in ('ready','cancelled'))) then
    raise exception 'invalid status transition % -> %', old.status, new.status;
  end if;
  return new;
end $$;

alter table orders drop column pickup_pin;

create or replace function place_checkout()
returns uuid language plpgsql security definer set search_path = public, extensions as $$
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
    insert into order_pins(order_id, pin)
      values (oid, lpad((('x' || encode(gen_random_bytes(3), 'hex'))::bit(24)::int % 10000)::text, 4, '0'));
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

-- Seller confirms handover with the customer's PIN. Wrong PINs return false; 5 misses lock the order.
create or replace function complete_order(p_order uuid, p_pin text) returns boolean
language plpgsql security definer set search_path = public as $$
declare att int;
begin
  if not exists (
    select 1 from orders o join shops s on s.id = o.shop_id
    where o.id = p_order and s.owner_id = auth.uid() and o.status = 'ready') then
    raise exception 'order is not ready or not yours';
  end if;
  select attempts into att from order_pins where order_id = p_order for update;
  if att >= 5 then raise exception 'too many wrong PINs; contact support'; end if;
  if exists (select 1 from order_pins where order_id = p_order and pin = p_pin) then
    perform set_config('app.completing', '1', true);
    update orders set status = 'completed' where id = p_order;
    perform set_config('app.completing', '0', true);
    return true;
  end if;
  update order_pins set attempts = attempts + 1 where order_id = p_order;
  return false;
end $$;

-- Customers may cancel their own order while it is still only requested.
create policy orders_customer_cancel on orders for update
  using (customer_id = auth.uid() and status = 'requested')
  with check (customer_id = auth.uid() and status = 'cancelled');
