-- Online (WhatsApp) vendors: a shop no longer has to sit in a physical market, and can publish a WhatsApp number.
alter table shops alter column market_id drop not null;
alter table shops add column whatsapp_number text
  check (whatsapp_number is null or whatsapp_number ~ '^\+234[789][0-9]{9}$');
