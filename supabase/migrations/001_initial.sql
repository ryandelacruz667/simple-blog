-- Simple Blog schema for Supabase
-- Run in Supabase SQL Editor (Dashboard → SQL → New query)

-- Posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  writer text not null,
  published_at timestamptz not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

-- Images (multiple per post)
create table if not exists public.post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists post_images_post_id_idx on public.post_images(post_id);
create index if not exists posts_published_at_idx on public.posts(published_at desc);
create index if not exists posts_writer_idx on public.posts(writer);

-- Row Level Security
alter table public.posts enable row level security;
alter table public.post_images enable row level security;

-- Public read
create policy "Public read posts"
  on public.posts for select
  using (true);

create policy "Public read post_images"
  on public.post_images for select
  using (true);

-- Authenticated writers can manage content
create policy "Writers insert posts"
  on public.posts for insert
  to authenticated
  with check (true);

create policy "Writers update posts"
  on public.posts for update
  to authenticated
  using (true);

create policy "Writers delete posts"
  on public.posts for delete
  to authenticated
  using (true);

create policy "Writers insert post_images"
  on public.post_images for insert
  to authenticated
  with check (true);

create policy "Writers update post_images"
  on public.post_images for update
  to authenticated
  using (true);

create policy "Writers delete post_images"
  on public.post_images for delete
  to authenticated
  using (true);

-- Storage bucket: create "blog-images" in Dashboard → Storage (public bucket)
-- Then run these policies (adjust if policies already exist):

-- insert into storage.buckets (id, name, public) values ('blog-images', 'blog-images', true)
-- on conflict do nothing;

-- create policy "Public read blog images"
--   on storage.objects for select
--   using (bucket_id = 'blog-images');

-- create policy "Writers upload blog images"
--   on storage.objects for insert
--   to authenticated
--   with check (bucket_id = 'blog-images');

-- create policy "Writers update blog images"
--   on storage.objects for update
--   to authenticated
--   using (bucket_id = 'blog-images');

-- create policy "Writers delete blog images"
--   on storage.objects for delete
--   to authenticated
--   using (bucket_id = 'blog-images');
