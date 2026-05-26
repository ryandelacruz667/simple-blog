import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { format } from 'date-fns'
import { fetchPostById } from '../lib/posts'
import { isSupabaseConfigured } from '../lib/supabase'
import type { PostWithImages } from '../types'

export function PostPage() {
  const { id } = useParams<{ id: string }>()
  const [post, setPost] = useState<PostWithImages | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    if (!isSupabaseConfigured) {
      setLoading(false)
      setError('Supabase is not configured')
      return
    }

    fetchPostById(id)
      .then((data) => {
        if (!data) setError('Post not found')
        else setPost(data)
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load post'),
      )
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-slate-800/80" />
  }

  if (error || !post) {
    return (
      <div className="space-y-4">
        <p className="text-red-400">{error ?? 'Post not found'}</p>
        <Link to="/" className="text-violet-400 hover:text-violet-300">
          ← Back to home
        </Link>
      </div>
    )
  }

  return (
    <article className="space-y-8">
      <Link
        to="/"
        className="inline-flex min-h-11 items-center text-sm text-violet-400 hover:text-violet-300"
      >
        ← All posts
      </Link>

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-slate-400">
          {post.writer} · {format(new Date(post.published_at), 'PPpp')}
        </p>
      </header>

      {post.images.length > 0 && (
        <div className="-mx-1 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
          {post.images.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightbox(img.public_url)}
              className="snap-center shrink-0 overflow-hidden rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <img
                src={img.public_url}
                alt=""
                className="h-48 w-auto max-w-[85vw] object-cover sm:h-64"
              />
            </button>
          ))}
        </div>
      )}

      <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-white prose-a:text-violet-400">
        <ReactMarkdown>{post.body || '_No content._'}</ReactMarkdown>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 min-h-11 rounded-lg bg-slate-800 px-4 text-white"
            onClick={() => setLightbox(null)}
          >
            Close
          </button>
          <img
            src={lightbox}
            alt=""
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </article>
  )
}
