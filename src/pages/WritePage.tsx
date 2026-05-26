import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImageUploader } from '../components/ImageUploader'
import { PasswordGate } from '../components/PasswordGate'
import { createPostWithImages } from '../lib/posts'
import { isSupabaseConfigured } from '../lib/supabase'

function WriteForm() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [writer, setWriter] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [time, setTime] = useState(() =>
    new Date().toTimeString().slice(0, 5),
  )
  const [body, setBody] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const trimmedTitle = title.trim()
    const trimmedWriter = writer.trim()

    if (!trimmedTitle) {
      setError('Title is required')
      return
    }
    if (!trimmedWriter) {
      setError('Writer is required')
      return
    }
    if (!date) {
      setError('Date is required')
      return
    }

    const publishedAt = new Date(`${date}T${time || '00:00'}`)
    if (Number.isNaN(publishedAt.getTime())) {
      setError('Invalid date or time')
      return
    }

    setSubmitting(true)
    try {
      const post = await createPostWithImages({
        title: trimmedTitle,
        writer: trimmedWriter,
        publishedAt,
        body,
        imageFiles: images,
      })
      navigate(`/post/${post.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish post')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-1 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-white outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Write a post</h1>
        <p className="mt-1 text-slate-400">
          Title, date, and writer are required.
        </p>
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-300">
          Title <span className="text-red-400">*</span>
        </label>
        <input
          id="title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="writer" className="block text-sm font-medium text-slate-300">
            Writer <span className="text-red-400">*</span>
          </label>
          <input
            id="writer"
            required
            value={writer}
            onChange={(e) => setWriter(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-slate-300">
            Date <span className="text-red-400">*</span>
          </label>
          <input
            id="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="time" className="block text-sm font-medium text-slate-300">
          Time
        </label>
        <input
          id="time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="body" className="block text-sm font-medium text-slate-300">
          Body (Markdown)
        </label>
        <textarea
          id="body"
          rows={10}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={`${inputClass} min-h-[200px] resize-y py-3`}
        />
      </div>

      <ImageUploader files={images} onChange={setImages} disabled={submitting} />

      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="min-h-11 w-full rounded-xl bg-violet-600 px-4 font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50 sm:w-auto sm:px-8"
      >
        {submitting ? 'Publishing…' : 'Publish post'}
      </button>
    </form>
  )
}

export function WritePage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl border border-amber-900/50 bg-amber-950/30 p-6 text-amber-200">
        Configure Supabase in <code className="text-amber-100">.env</code> before
        writing posts. See README.
      </div>
    )
  }

  return (
    <PasswordGate>
      <WriteForm />
    </PasswordGate>
  )
}
