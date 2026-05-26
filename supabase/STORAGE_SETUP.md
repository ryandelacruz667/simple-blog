# Supabase storage setup

1. In **Storage**, create a bucket named `blog-images`.
2. Enable **Public bucket** so image URLs work on the public site.
3. Under the bucket’s **Policies**, add:

**Public read**

- Operation: SELECT
- Policy: `bucket_id = 'blog-images'`
- Target roles: public (or `true` for all)

**Authenticated upload**

- Operation: INSERT
- Policy: `bucket_id = 'blog-images'`
- Target roles: authenticated

Repeat for UPDATE and DELETE if you want writers to replace or remove images later.

Alternatively, run the commented SQL at the bottom of `migrations/001_initial.sql` in the SQL editor.
