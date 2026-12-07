-- Order-aware chat with customer-approved price/quantity changes.
create index on messages(shop_id, customer_id, created_at);

drop policy messages_send on messages;
create policy messages_send on messages for insert with check (
  sender_id = auth.uid()
  and char_length(coalesce(body, '')) <= 1000
  and (customer_id = auth.uid() or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()))
  and exists (select 1 from shops s where s.id = messages.shop_id and s.status = 'approved')
  and (order_id is null or exists (
        select 1 from orders o where o.id = order_id and o.shop_id = messages.shop_id and o.customer_id = messages.customer_id)));

create table order_change_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  order_item_id uuid not null references order_items(id) on delete cascade,
  proposed_price_kobo bigint check (proposed_price_kobo >= 0),
  proposed_qty numeric(12,2) check (proposed_qty > 0),
  old_price_kobo bigint, old_qty numeric(12,2),
  note text check (char_length(note) <= 300),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (proposed_price_kobo is not null or proposed_qty is not null)
);
create index on order_change_requests(order_id);
alter table order_change_requests enable row level security;

create policy cr_read on order_change_requests for select using (
  exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or has_role('admin')
    or exists (select 1 from shops s where s.id = o.shop_id and s.owner_id = auth.uid()))));
create policy cr_seller_insert on order_change_requests for insert with check (
  status = 'pending'
  and exists (select 1 from orders o join shops s on s.id = o.shop_id
              where o.id = order_id and s.owner_id = auth.uid() and o.status in ('requested','seller_confirmed'))
  and exists (select 1 from order_items i where i.id = order_item_id and i.order_id = order_change_requests.order_id));

-- Server records the "before" values so the customer always sees a true comparison.
create or replace function cr_fill_old() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select unit_price_kobo, qty into new.old_price_kobo, new.old_qty from order_items where id = new.order_item_id;
  return new;
end $$;
create trigger cr_before_insert before insert on order_change_requests for each row execute function cr_fill_old();

-- Only the customer can answer. Approval applies the change, adjusts stock and recomputes totals atomically.
create or replace function respond_change_request(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r record; it record; new_qty numeric; new_price bigint; diff numeric;
begin
  select cr.*, o.customer_id, o.status as order_status, o.checkout_id as chk
    into r from order_change_requests cr join orders o on o.id = cr.order_id
    where cr.id = p_id for update of cr;
  if not found or r.customer_id <> auth.uid() then raise exception 'not allowed'; end if;
  if r.status <> 'pending' then raise exception 'this request was already answered'; end if;
  if r.order_status not in ('requested','seller_confirmed') then raise exception 'this order can no longer be changed'; end if;

  if not p_approve then
    update order_change_requests set status = 'rejected', responded_at = now() where id = p_id;
    return;
  end if;

  select * into it from order_items where id = r.order_item_id for update;
  new_qty := coalesce(r.proposed_qty, it.qty);
  new_price := coalesce(r.proposed_price_kobo, it.unit_price_kobo);
  diff := new_qty - it.qty;
  if diff <> 0 and it.product_id is not null then
    update products set stock_qty = stock_qty - diff where id = it.product_id and stock_qty - diff >= 0;
    if not found then raise exception 'not enough stock for that quantity'; end if;
  end if;
  update order_items set qty = new_qty, unit_price_kobo = new_price where id = it.id;

  perform set_config('app.completing', '1', true);
  update orders set subtotal_kobo = (select coalesce(sum((unit_price_kobo * qty)::bigint), 0) from order_items where order_id = r.order_id)
    where id = r.order_id;
  perform set_config('app.completing', '0', true);
  update checkouts set total_kobo = (select coalesce(sum(subtotal_kobo), 0) from orders where checkout_id = r.chk) where id = r.chk;
  update order_change_requests set status = 'approved', responded_at = now() where id = p_id;
end $$;

-- Lets a seller see only the first name of customers they have an order or chat with.
create or replace function customer_first_name(p_customer uuid) returns text
language sql stable security definer set search_path = public as $$
  select first_name from user_profiles where id = p_customer and exists (
    select 1 from shops s where s.owner_id = auth.uid() and (
      exists (select 1 from orders o where o.shop_id = s.id and o.customer_id = p_customer)
      or exists (select 1 from messages m where m.shop_id = s.id and m.customer_id = p_customer)));
$$;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table messages, order_change_requests, orders;
  end if;
end $$;
