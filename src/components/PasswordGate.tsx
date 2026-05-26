import { useState, type FormEvent, type ReactNode } from 'react'
import { signInWriter } from '../lib/posts'

interface PasswordGateProps {
  children: ReactNode
}

export function PasswordGate({ children }: PasswordGateProps) {
  const [unlocked, setUnlocked] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signInWriter(password)
      setUnlocked(true)
      setPassword('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Invalid password. Try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (unlocked) return <>{children}</>

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
      <h1 className="text-2xl font-semibold text-white">Writer access</h1>
      <p className="mt-2 text-sm text-slate-400">
        Enter the shared write password to create posts.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="write-password"
            className="block text-sm font-medium text-slate-300"
          >
            Password
          </label>
          <input
            id="write-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-white outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
          />
        </div>
        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="min-h-11 w-full rounded-xl bg-violet-600 px-4 font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Unlock writing'}
        </button>
      </form>
    </div>
  )
}
