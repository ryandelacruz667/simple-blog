import { useEffect, useState } from 'react'
import { PostCard } from '../components/PostCard'
import { fetchPosts } from '../lib/posts'
import { isSupabaseConfigured } from '../lib/supabase'
import type { Post } from '../types'

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      setError('Supabase is not configured. See README to set up .env')
      return
    }

    fetchPosts()
      .then(setPosts)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load posts'),
      )
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-32 animate-pulse rounded-2xl bg-slate-800/80"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-6 text-red-300">
        {error}
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center">
        <h1 className="text-2xl font-semibold text-white">No posts yet</h1>
        <p className="mt-2 text-slate-400">
          Be the first to share something on the Write page.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Posts</h1>
        <p className="mt-1 text-slate-400">Newest first</p>
      </div>
      <ul className="space-y-4">
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </div>
  )
}
