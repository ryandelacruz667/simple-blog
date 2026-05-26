-- Run this in Supabase → SQL → New query if you see:
-- "new row violates row-level security policy" when publishing with images

-- ========== Tables (posts, post_images) ==========
alter table public.posts enable row level security;
alter table public.post_images enable row level security;

drop policy if exists "Public read posts" on public.posts;
drop policy if exists "Writers insert posts" on public.posts;
drop policy if exists "Writers update posts" on public.posts;
drop policy if exists "Writers delete posts" on public.posts;

create policy "Public read posts"
  on public.posts for select
  using (true);

create policy "Writers insert posts"
  on public.posts for insert
  to authenticated
  with check (true);

create policy "Writers update posts"
  on public.posts for update
  to authenticated
  using (true)
  with check (true);

create policy "Writers delete posts"
  on public.posts for delete
  to authenticated
  using (true);

drop policy if exists "Public read post_images" on public.post_images;
drop policy if exists "Writers insert post_images" on public.post_images;
drop policy if exists "Writers update post_images" on public.post_images;
drop policy if exists "Writers delete post_images" on public.post_images;

create policy "Public read post_images"
  on public.post_images for select
  using (true);

create policy "Writers insert post_images"
  on public.post_images for insert
  to authenticated
  with check (true);

create policy "Writers update post_images"
  on public.post_images for update
  to authenticated
  using (true)
  with check (true);

create policy "Writers delete post_images"
  on public.post_images for delete
  to authenticated
  using (true);

-- ========== Storage (blog-images bucket) ==========
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read blog images" on storage.objects;
drop policy if exists "Writers upload blog images" on storage.objects;
drop policy if exists "Writers update blog images" on storage.objects;
drop policy if exists "Writers delete blog images" on storage.objects;

create policy "Public read blog images"
  on storage.objects for select
  to public
  using (bucket_id = 'blog-images');

create policy "Writers upload blog images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'blog-images');

create policy "Writers update blog images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'blog-images')
  with check (bucket_id = 'blog-images');

create policy "Writers delete blog images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog-images');
