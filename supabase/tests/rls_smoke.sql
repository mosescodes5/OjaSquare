\set ON_ERROR_STOP on
-- Fixtures (superuser). A = seller with pending shop, B = customer, C = seller with approved shop.
insert into auth.users(id, phone) values
 ('aaaaaaaa-0000-0000-0000-000000000001','2348010000001'),
 ('bbbbbbbb-0000-0000-0000-000000000002','2348010000002'),
 ('cccccccc-0000-0000-0000-000000000003','2348010000003');
insert into markets(id,name,city,state) values ('dddddddd-0000-0000-0000-000000000004','Test Market','Ikeja','Lagos');
insert into shops(id,owner_id,market_id,name) values
 ('11111111-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','dddddddd-0000-0000-0000-000000000004','Pending Shop'),
 ('22222222-0000-0000-0000-000000000002','cccccccc-0000-0000-0000-000000000003','dddddddd-0000-0000-0000-000000000004','Approved Shop');
update shops set status='approved' where id='22222222-0000-0000-0000-000000000002';
insert into products(id,shop_id,name,unit,price_kobo,stock_qty) values
 ('33333333-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','Rice','bag',2500000,10);

grant usage on schema public, auth to app_user;
grant select, insert, update, delete on all tables in schema public to app_user;
grant usage, select on all sequences in schema public to app_user;
grant execute on all functions in schema public to app_user;
grant execute on function auth.uid() to app_user;

-- Seller A
set role app_user;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select assert_raises($$update shops set status='approved' where owner_id='aaaaaaaa-0000-0000-0000-000000000001'$$, 'seller must not self-approve');

-- Customer B
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
select assert_true((select count(*) from shops where owner_id='aaaaaaaa-0000-0000-0000-000000000001') = 0, 'pending shops hidden from customers');
select assert_true((select count(*) from products) = 1, 'customer sees approved shop product');
select assert_raises($$update user_profiles set status='suspended' where id='bbbbbbbb-0000-0000-0000-000000000002'$$, 'user must not change own status');
insert into cart_items(cart_id, product_id, qty) select id, '33333333-0000-0000-0000-000000000001', 2 from carts where user_id='bbbbbbbb-0000-0000-0000-000000000002';
select place_checkout();
select assert_true((select stock_qty from products) = 8, 'stock reduced by checkout');
select assert_true((select count(*) from orders) = 1, 'customer sees own order');
select assert_true((select count(*) from order_pins) = 1, 'customer sees own pin');
insert into messages(shop_id,customer_id,sender_id,body) values ('22222222-0000-0000-0000-000000000002','bbbbbbbb-0000-0000-0000-000000000002','bbbbbbbb-0000-0000-0000-000000000002','Is the rice fresh?');
select assert_raises($$insert into messages(shop_id,customer_id,sender_id,body) values ('22222222-0000-0000-0000-000000000002','bbbbbbbb-0000-0000-0000-000000000002','cccccccc-0000-0000-0000-000000000003','spoofed')$$, 'sender must be the caller');
insert into cart_items(cart_id, product_id, qty) select id, '33333333-0000-0000-0000-000000000001', 100 from carts where user_id='bbbbbbbb-0000-0000-0000-000000000002';
select assert_raises($$select place_checkout()$$, 'overselling must be rejected');

-- Other seller A sees nothing of this order
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select assert_true((select count(*) from orders) = 0, 'other sellers cannot see the order');
select assert_true((select count(*) from messages) = 0, 'other sellers cannot see the chat');

-- Owning seller C
select set_config('request.jwt.claim.sub','cccccccc-0000-0000-0000-000000000003',false);
select assert_true((select count(*) from orders) = 1, 'owning seller sees order');
select assert_true((select count(*) from order_pins) = 0, 'seller must not see pickup pin');
select assert_true((select count(*) from messages) = 1, 'seller sees the customer message');
select assert_raises($$update orders set subtotal_kobo = 1$$, 'seller must not edit totals');
select assert_raises($$update orders set status='ready'$$, 'invalid transition must be rejected');
update orders set status='seller_confirmed';

-- Change request: seller proposes, customer approves
reset role;
select id as oid from orders limit 1 \gset
select id as itemid from order_items limit 1 \gset
set role app_user;
select set_config('request.jwt.claim.sub','cccccccc-0000-0000-0000-000000000003',false);
insert into order_change_requests(order_id, order_item_id, proposed_price_kobo, proposed_qty, note) values (:'oid', :'itemid', 2600000, 3, 'price rose');
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select assert_true((select count(*) from order_change_requests) = 0, 'unrelated sellers cannot see change requests');
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
select id as crid from order_change_requests \gset
select assert_true((select old_qty from order_change_requests) = 2, 'server recorded old quantity');
select assert_raises(format('select respond_change_request(%L, true)', '22222222-0000-0000-0000-000000000002'), 'bad id must fail');
select respond_change_request(:'crid', true);
select assert_true((select subtotal_kobo from orders) = 7800000, 'subtotal recomputed after approval');
select assert_true((select stock_qty from products) = 7, 'stock adjusted after approval');
select assert_raises(format('select respond_change_request(%L, true)', :'crid'), 'cannot answer twice');
select set_config('request.jwt.claim.sub','cccccccc-0000-0000-0000-000000000003',false);
select assert_raises(format('select respond_change_request(%L, true)', :'crid'), 'seller cannot answer');
update orders set status='ready';

-- Handover with PIN
reset role;
select id as oid from orders limit 1 \gset
select pin from order_pins where order_id = :'oid' \gset
select case when :'pin' = '0000' then '0001' else '0000' end as badpin \gset
set role app_user;
select set_config('request.jwt.claim.sub','cccccccc-0000-0000-0000-000000000003',false);
select assert_true(complete_order(:'oid', :'badpin') = false, 'wrong pin must fail');
select assert_true(complete_order(:'oid', :'pin') = true, 'right pin must complete');
select assert_true((select status from orders) = 'completed', 'order completed');

-- Profile data is private
set role app_user;
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
insert into addresses(user_id,label,line1,city,state) values ('bbbbbbbb-0000-0000-0000-000000000002','Home','12 Test Street','Ikeja','Lagos');
insert into favourites(user_id,shop_id) values ('bbbbbbbb-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000002');
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select assert_true((select count(*) from addresses) = 0, 'addresses are private');
select assert_true((select count(*) from favourites) = 0, 'favourites are private');
select assert_raises($$insert into issue_reports(user_id,message) values ('bbbbbbbb-0000-0000-0000-000000000002','spoofed report')$$, 'cannot report as someone else');

-- Seller plans: free plan caps products; sellers cannot upgrade themselves
select set_config('request.jwt.claim.sub','cccccccc-0000-0000-0000-000000000003',false);
insert into products(shop_id,name,unit,price_kobo,stock_qty) select '22222222-0000-0000-0000-000000000002', 'Filler ' || g, 'kg', 100, 1 from generate_series(1,9) g;
select assert_raises($$insert into products(shop_id,name,unit,price_kobo,stock_qty) values ('22222222-0000-0000-0000-000000000002','Overflow','kg',100,1)$$, 'free plan product limit enforced');
update subscriptions set plan_id = 'business';
select assert_true((select count(*) from subscriptions where plan_id = 'business') = 0, 'sellers cannot self-upgrade');
select assert_raises(format('select admin_set_plan(%L, %L, 1)', '22222222-0000-0000-0000-000000000002', 'pro'), 'only admins can set plans');

reset role;
select 'RLS smoke tests passed' as result;
