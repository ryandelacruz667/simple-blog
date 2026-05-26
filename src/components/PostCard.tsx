import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import type { Post } from '../types'

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  const excerpt =
    post.body.length > 140 ? `${post.body.slice(0, 140).trim()}…` : post.body

  return (
    <Link
      to={`/post/${post.id}`}
      className="group block rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg transition hover:border-violet-500/50 hover:bg-slate-900"
    >
      <h2 className="text-xl font-semibold text-white group-hover:text-violet-300">
        {post.title}
      </h2>
      <p className="mt-2 text-sm text-slate-400">
        {post.writer} · {format(new Date(post.published_at), 'PPp')}
      </p>
      {excerpt && (
        <p className="mt-3 line-clamp-3 text-slate-300">{excerpt}</p>
      )}
    </Link>
  )
}
