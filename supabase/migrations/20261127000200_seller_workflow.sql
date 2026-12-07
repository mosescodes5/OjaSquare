-- Grant the seller role when a shop is registered.
create or replace function grant_seller_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into user_roles(user_id, role) values (new.owner_id, 'seller') on conflict do nothing;
  return new;
end $$;
create trigger shops_grant_seller after insert on shops for each row execute function grant_seller_role();

-- Sellers may only move orders along allowed transitions and cannot edit money/ownership fields.
create or replace function guard_order_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if has_role('admin') then return new; end if;
  if new.subtotal_kobo <> old.subtotal_kobo or new.customer_id <> old.customer_id
     or new.shop_id <> old.shop_id or new.pickup_pin <> old.pickup_pin or new.checkout_id <> old.checkout_id then
    raise exception 'order fields are immutable';
  end if;
  if new.status <> old.status and not (
       (old.status = 'requested' and new.status in ('seller_confirmed','cancelled'))
    or (old.status = 'seller_confirmed' and new.status in ('ready','cancelled'))) then
    raise exception 'invalid status transition % -> %', old.status, new.status;
  end if;
  return new;
end $$;
create trigger orders_guard before update on orders for each row execute function guard_order_update();

-- Record history on every status change; return stock when an order is cancelled.
create or replace function log_order_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into order_status_history(order_id, status, changed_by) values (new.id, new.status, auth.uid());
    if new.status = 'cancelled' then
      update products p set stock_qty = p.stock_qty + oi.qty
      from order_items oi where oi.order_id = new.id and oi.product_id = p.id;
    end if;
  end if;
  return new;
end $$;
create trigger orders_log after update on orders for each row execute function log_order_status();
