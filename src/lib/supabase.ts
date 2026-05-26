import { createClient } from '@supabase/supabase-js'

/** Project URL only — no /rest/v1/ or /auth/v1/ suffix. */
function normalizeSupabaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '')
  return trimmed
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/auth\/v1\/?$/i, '')
}

const url = import.meta.env.VITE_SUPABASE_URL
  ? normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL)
  : ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null

export const WRITER_EMAIL =
  import.meta.env.VITE_WRITER_EMAIL ?? 'writer@yourblog.app'

export const BLOG_IMAGES_BUCKET = 'blog-images'
