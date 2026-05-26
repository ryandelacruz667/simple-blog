import { supabase, BLOG_IMAGES_BUCKET } from './supabase'
import type { Post, PostImage, PostWithImages } from '../types'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_FILE_BYTES = 5 * 1024 * 1024

export function assertSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env',
    )
  }
  return supabase
}

export async function fetchPosts(): Promise<Post[]> {
  const client = assertSupabase()
  const { data, error } = await client
    .from('posts')
    .select('*')
    .order('published_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function fetchPostById(id: string): Promise<PostWithImages | null> {
  const client = assertSupabase()
  const { data: post, error: postError } = await client
    .from('posts')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (postError) throw postError
  if (!post) return null

  const { data: images, error: imagesError } = await client
    .from('post_images')
    .select('*')
    .eq('post_id', id)
    .order('sort_order', { ascending: true })

  if (imagesError) throw imagesError

  return { ...post, images: images ?? [] }
}

export async function fetchPostsByWriter(writer: string): Promise<PostWithImages[]> {
  const client = assertSupabase()
  const normalized = writer.trim()

  const { data: posts, error } = await client
    .from('posts')
    .select('*')
    .ilike('writer', normalized)
    .order('published_at', { ascending: true })

  if (error) throw error
  if (!posts?.length) return []

  const ids = posts.map((p) => p.id)
  const { data: images, error: imagesError } = await client
    .from('post_images')
    .select('*')
    .in('post_id', ids)
    .order('sort_order', { ascending: true })

  if (imagesError) throw imagesError

  const byPost = new Map<string, PostImage[]>()
  for (const img of images ?? []) {
    const list = byPost.get(img.post_id) ?? []
    list.push(img)
    byPost.set(img.post_id, list)
  }

  return posts.map((post) => ({
    ...post,
    images: byPost.get(post.id) ?? [],
  }))
}

export interface CreatePostInput {
  title: string
  writer: string
  publishedAt: Date
  body: string
  imageFiles: File[]
}

function validateImageFile(file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`${file.name}: only JPEG, PNG, WebP, and GIF are allowed`)
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`${file.name}: must be 5 MB or smaller`)
  }
}

function formatPublishError(err: unknown, step: string): Error {
  const message =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message: string }).message)
      : err instanceof Error
        ? err.message
        : 'Unknown error'

  if (message.includes('row-level security')) {
    return new Error(
      `${step}: permission denied. In Supabase SQL Editor, run the file supabase/fix_rls.sql (see README), then try again while signed in on Write.`,
    )
  }
  return new Error(`${step}: ${message}`)
}

export async function createPostWithImages(
  input: CreatePostInput,
): Promise<PostWithImages> {
  const client = assertSupabase()

  const session = await getWriterSession()
  if (!session) {
    throw new Error('Not signed in. Go to Write and unlock with the shared password again.')
  }

  const { data: post, error: postError } = await client
    .from('posts')
    .insert({
      title: input.title.trim(),
      writer: input.writer.trim(),
      published_at: input.publishedAt.toISOString(),
      body: input.body,
    })
    .select()
    .single()

  if (postError) throw formatPublishError(postError, 'Saving post')

  const uploaded: PostImage[] = []

  try {
    await Promise.all(
      input.imageFiles.map(async (file, index) => {
        validateImageFile(file)
        const ext = file.name.split('.').pop() ?? 'jpg'
        const path = `${post.id}/${crypto.randomUUID()}.${ext}`

        const { error: uploadError } = await client.storage
          .from(BLOG_IMAGES_BUCKET)
          .upload(path, file, { upsert: false, contentType: file.type })

        if (uploadError) throw formatPublishError(uploadError, 'Uploading image')

        const { data: urlData } = client.storage
          .from(BLOG_IMAGES_BUCKET)
          .getPublicUrl(path)

        const { data: row, error: rowError } = await client
          .from('post_images')
          .insert({
            post_id: post.id,
            storage_path: path,
            public_url: urlData.publicUrl,
            sort_order: index,
          })
          .select()
          .single()

        if (rowError) throw formatPublishError(rowError, 'Saving image record')
        uploaded.push(row)
      }),
    )
  } catch (err) {
    await client.from('posts').delete().eq('id', post.id)
    throw err instanceof Error ? err : formatPublishError(err, 'Publishing')
  }

  return { ...post, images: uploaded }
}

export async function signInWriter(password: string) {
  const client = assertSupabase()
  const email = import.meta.env.VITE_WRITER_EMAIL ?? 'writer@yourblog.app'
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw error
  return data.session
}

export async function signOutWriter() {
  const client = assertSupabase()
  await client.auth.signOut()
}

export async function getWriterSession() {
  const client = assertSupabase()
  const { data } = await client.auth.getSession()
  return data.session
}
