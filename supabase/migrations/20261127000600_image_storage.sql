-- Image storage. Skipped automatically on plain Postgres (CI) where the storage schema does not exist.
do $$
begin
  if not exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    raise notice 'storage schema not found; skipping image storage setup';
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
    ('public-images', 'public-images', true,  3145728, array['image/jpeg','image/png','image/webp']),
    ('chat-images',   'chat-images',   false, 3145728, array['image/jpeg','image/png','image/webp'])
  on conflict (id) do nothing;

  -- Public catalogue photos: users write only inside their own folder (<user id>/...).
  execute $p$create policy public_images_read on storage.objects for select
    using (bucket_id = 'public-images')$p$;
  execute $p$create policy public_images_insert on storage.objects for insert to authenticated
    with check (bucket_id = 'public-images' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
  execute $p$create policy public_images_delete on storage.objects for delete to authenticated
    using (bucket_id = 'public-images' and (storage.foldername(name))[1] = auth.uid()::text)$p$;

  -- Private chat photos live at <shop id>/<customer id>/<file>; only that customer and that shop's owner can access them.
  execute $p$create policy chat_images_read on storage.objects for select to authenticated
    using (bucket_id = 'chat-images' and exists (
      select 1 from public.shops s where s.id::text = (storage.foldername(name))[1]
        and (s.owner_id = auth.uid() or (storage.foldername(name))[2] = auth.uid()::text)))$p$;
  execute $p$create policy chat_images_insert on storage.objects for insert to authenticated
    with check (bucket_id = 'chat-images' and exists (
      select 1 from public.shops s where s.id::text = (storage.foldername(name))[1]
        and (s.owner_id = auth.uid() or (storage.foldername(name))[2] = auth.uid()::text)))$p$;
end $$;
