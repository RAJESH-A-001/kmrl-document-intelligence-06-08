import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2, Train } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../services/api'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from = (location.state as { from?: Location })?.from?.pathname || '/'

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-kmrl-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-kmrl-navy">
            <Train className="h-6 w-6 text-kmrl-teal" />
          </div>
          <h1 className="text-lg font-semibold text-kmrl-navy">KMRL Document Intelligence</h1>
          <p className="text-sm text-kmrl-slate">Sign in to your account</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-kmrl-border bg-white p-6 shadow-sm"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-kmrl-navy">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm outline-none focus:border-kmrl-teal focus:ring-1 focus:ring-kmrl-teal"
              placeholder="you@kmrl.co.in"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-kmrl-navy">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm outline-none focus:border-kmrl-teal focus:ring-1 focus:ring-kmrl-teal"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-kmrl-teal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-kmrl-teal-dark disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </button>

          <p className="text-center text-sm text-kmrl-slate">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-kmrl-teal hover:underline">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
