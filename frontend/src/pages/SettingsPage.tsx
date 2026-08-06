import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { ErrorState, LoadingState } from '../components/ui/States'
import { getHealth } from '../services/api'
import type { HealthResponse } from '../types'

export default function SettingsPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to check health'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <TopNav title="Settings" subtitle="System configuration and service status" />
      <main className="flex-1 overflow-auto p-6">
        {loading && <LoadingState />}
        {error && <ErrorState message={error} />}

        {health && (
          <div className="max-w-2xl space-y-6">
            <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-kmrl-navy">Service Status</h2>
              <div className="space-y-3">
                <StatusRow
                  label="Backend API"
                  ok={health.status === 'ok'}
                  detail={health.status === 'ok' ? 'Running' : 'Unavailable'}
                />
                <StatusRow
                  label="Supabase Database"
                  ok={health.supabase_configured}
                  detail={health.supabase_configured ? 'Configured' : 'Not configured — set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'}
                />
                <StatusRow
                  label="Google Gemini AI"
                  ok={health.gemini_configured}
                  detail={health.gemini_configured ? 'Configured' : 'Not configured — required for Phase 2+ AI features'}
                />
              </div>
            </div>

            <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-base font-semibold text-kmrl-navy">Authentication</h2>
              <p className="text-sm text-kmrl-slate">
                Supabase Auth is active with role-based access (Admin, Employee). The first registered
                account is automatically granted the Admin role.
              </p>
            </div>
          </div>
        )}
      </main>
    </>
  )
}

function StatusRow({ label, ok, detail }: { label: string; ok: boolean; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-kmrl-border p-3">
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
      ) : (
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      )}
      <div>
        <p className="text-sm font-medium text-kmrl-navy">{label}</p>
        <p className="text-xs text-kmrl-slate">{detail}</p>
      </div>
    </div>
  )
}
