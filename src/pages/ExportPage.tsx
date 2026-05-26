import { useState, type FormEvent } from 'react'
import { fetchPostsByWriter } from '../lib/posts'
import { exportWriterPostsToPdf } from '../lib/pdfExport'
import { isSupabaseConfigured } from '../lib/supabase'

export function ExportPage() {
  const [writer, setWriter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  async function handleExport(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setStatus(null)

    const trimmed = writer.trim()
    if (!trimmed) {
      setError('Writer name is required')
      return
    }

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured')
      return
    }

    setLoading(true)
    try {
      const posts = await fetchPostsByWriter(trimmed)
      if (posts.length === 0) {
        setError(`No posts found for writer "${trimmed}"`)
        return
      }
      await exportWriterPostsToPdf(trimmed, posts)
      setStatus(
        `Exported ${posts.length} post${posts.length === 1 ? '' : 's'} (oldest to newest).`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Export to PDF</h1>
        <p className="mt-2 text-slate-400">
          Downloads all posts by a writer, sorted by date and time (oldest first).
        </p>
      </div>

      <form
        onSubmit={handleExport}
        className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl"
      >
        <label
          htmlFor="export-writer"
          className="block text-sm font-medium text-slate-300"
        >
          Writer name <span className="text-red-400">*</span>
        </label>
        <input
          id="export-writer"
          required
          value={writer}
          onChange={(e) => setWriter(e.target.value)}
          placeholder="Exact display name used on posts"
          className="mt-2 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-white outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
        />

        {error && (
          <p className="mt-4 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        {status && (
          <p className="mt-4 text-sm text-emerald-400" role="status">
            {status}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 min-h-11 w-full rounded-xl bg-violet-600 font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? 'Preparing PDF…' : 'Export PDF'}
        </button>
      </form>
    </div>
  )
}
