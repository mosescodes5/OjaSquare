-- CI only: minimal stand-ins for Supabase's auth schema and test helpers.
create schema if not exists auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  phone text, email text, raw_user_meta_data jsonb default '{}'::jsonb
);
create or replace function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create role app_user nologin;

create function assert_true(b boolean, msg text) returns void language plpgsql as
$$ begin if b is not true then raise exception 'FAIL: %', msg; end if; end $$;
create function assert_raises(stmt text, msg text) returns void language plpgsql as
$$ begin begin execute stmt; exception when others then return; end; raise exception 'FAIL: %', msg; end $$;
