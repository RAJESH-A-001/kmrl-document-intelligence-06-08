import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, Train } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../services/api'
import { DEPARTMENTS } from '../types'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [department, setDepartment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setInfo(null)
    setIsSubmitting(true)
    try {
      await register({ email, password, full_name: fullName, department: department || undefined })
      navigate('/', { replace: true })
    } catch (err) {
      const message = getApiErrorMessage(err)
      // Supabase projects with email confirmation enabled don't return a
      // session on sign-up — treat that case as an informational message.
      if (message.toLowerCase().includes('confirm')) {
        setInfo(message)
      } else {
        setError(message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-kmrl-bg px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-kmrl-navy">
            <Train className="h-6 w-6 text-kmrl-teal" />
          </div>
          <h1 className="text-lg font-semibold text-kmrl-navy">Create your account</h1>
          <p className="text-sm text-kmrl-slate">KMRL Document Intelligence Platform</p>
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
          {info && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {info}
            </div>
          )}

          <div>
            <label htmlFor="full_name" className="mb-1 block text-sm font-medium text-kmrl-navy">
              Full name
            </label>
            <input
              id="full_name"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm outline-none focus:border-kmrl-teal focus:ring-1 focus:ring-kmrl-teal"
              placeholder="Priya Nair"
            />
          </div>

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
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm outline-none focus:border-kmrl-teal focus:ring-1 focus:ring-kmrl-teal"
              placeholder="At least 8 characters"
            />
          </div>

          <div>
            <label htmlFor="department" className="mb-1 block text-sm font-medium text-kmrl-navy">
              Department <span className="text-kmrl-slate">(optional)</span>
            </label>
            <select
              id="department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm outline-none focus:border-kmrl-teal focus:ring-1 focus:ring-kmrl-teal"
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-kmrl-teal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-kmrl-teal-dark disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create account
          </button>

          <p className="text-center text-sm text-kmrl-slate">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-kmrl-teal hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
