-- SECURITY FIX: owners could update their own shop to 'approved'. Only admins (or SQL editor) may change status/owner.
create or replace function guard_shop_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or has_role('admin') then return new; end if;
  if new.status <> old.status or new.owner_id <> old.owner_id then
    raise exception 'only admins can change shop status or owner';
  end if;
  return new;
end $$;
create trigger shops_guard before update on shops for each row execute function guard_shop_update();

alter table shops add column review_note text;

-- Profiles: users edit their own; admins may update any. Users cannot change their own status.
drop policy profile_self on user_profiles;
create policy profile_read on user_profiles for select using (id = auth.uid() or has_role('admin'));
create policy profile_insert on user_profiles for insert with check (id = auth.uid());
create policy profile_update on user_profiles for update
  using (id = auth.uid() or has_role('admin')) with check (id = auth.uid() or has_role('admin'));

create or replace function guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or has_role('admin') then return new; end if;
  if new.status <> old.status then raise exception 'only admins can change account status'; end if;
  return new;
end $$;
create trigger profiles_guard before update on user_profiles for each row execute function guard_profile_update();

-- Suspended customers cannot check out.
create or replace function block_suspended_checkout() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from user_profiles where id = new.customer_id and status = 'suspended') then
    raise exception 'this account is suspended';
  end if;
  return new;
end $$;
create trigger checkouts_block_suspended before insert on checkouts for each row execute function block_suspended_checkout();

-- Audit log of admin changes.
create or replace function audit_admin_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not has_role('admin') then return coalesce(new, old); end if;
  insert into audit_logs(actor_id, action, entity, entity_id, detail) values (
    auth.uid(), tg_op, tg_table_name, coalesce(new.id::text, old.id::text),
    case tg_op when 'INSERT' then jsonb_build_object('new', to_jsonb(new))
               when 'DELETE' then jsonb_build_object('old', to_jsonb(old))
               else jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)) end);
  return coalesce(new, old);
end $$;
create trigger shops_audit after update or delete on shops for each row execute function audit_admin_change();
create trigger markets_audit after insert or update or delete on markets for each row execute function audit_admin_change();
create trigger profiles_audit after update on user_profiles for each row execute function audit_admin_change();
create trigger orders_audit after update on orders for each row execute function audit_admin_change();
