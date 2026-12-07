create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  line1 text not null check (char_length(line1) between 5 and 200),
  area text, city text not null, state text not null,
  created_at timestamptz not null default now()
);
create index on addresses(user_id);

create table favourites (
  user_id uuid not null references auth.users(id) on delete cascade,
  shop_id uuid not null references shops(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, shop_id)
);

create table issue_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references orders(id) on delete set null,
  message text not null check (char_length(message) between 5 and 1000),
  status text not null default 'open' check (status in ('open','resolved')),
  created_at timestamptz not null default now()
);

alter table addresses enable row level security;
alter table favourites enable row level security;
alter table issue_reports enable row level security;

create policy addresses_own on addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy favourites_own on favourites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy issues_insert on issue_reports for insert with check (
  user_id = auth.uid() and status = 'open'
  and (order_id is null or exists (select 1 from orders o where o.id = order_id and o.customer_id = auth.uid())));
create policy issues_read on issue_reports for select using (user_id = auth.uid() or has_role('admin'));
create policy issues_admin_update on issue_reports for update using (has_role('admin')) with check (has_role('admin'));
