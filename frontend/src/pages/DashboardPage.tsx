import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FileText,
  Loader2,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import TopNav from '../components/layout/TopNav'
import StatCard from '../components/ui/StatCard'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { getDashboardStats } from '../services/api'
import type { DashboardStats } from '../types'
import { formatDateTime, statusBadgeClass } from '../utils/format'

const CHART_COLORS = ['#0d9488', '#0f766e', '#14b8a6', '#2dd4bf', '#5eead4', '#64748b']

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadStats = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDashboardStats()
      setStats(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStats()
  }, [])

  const chartData = stats
    ? Object.entries(stats.documents_by_category).map(([name, value]) => ({ name, value }))
    : []

  return (
    <>
      <TopNav
        title="Dashboard"
        subtitle="KMRL Document Intelligence overview"
      />

      <main className="flex-1 overflow-auto p-6">
        {loading && <LoadingState message="Loading dashboard..." />}
        {error && <ErrorState message={error} onRetry={loadStats} />}

        {!loading && !error && stats && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Documents"
                value={stats.total_documents}
                icon={<FileText className="h-5 w-5" />}
              />
              <StatCard
                title="Processed"
                value={stats.documents_processed}
                icon={<CheckCircle2 className="h-5 w-5" />}
                accent="teal"
              />
              <StatCard
                title="Upcoming Deadlines"
                value={stats.upcoming_deadlines}
                icon={<Calendar className="h-5 w-5" />}
                accent="amber"
              />
              <StatCard
                title="Potential Conflicts"
                value={stats.potential_conflicts}
                icon={<AlertTriangle className="h-5 w-5" />}
                accent="red"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-kmrl-border bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-base font-semibold text-kmrl-navy">Documents by Category</h2>
                {chartData.length === 0 ? (
                  <EmptyState
                    title="No documents yet"
                    description="Upload KMRL documents to see category distribution."
                    icon={<FileText className="h-10 w-10" />}
                    action={
                      <Link
                        to="/documents"
                        className="rounded-lg bg-kmrl-teal px-4 py-2 text-sm font-medium text-white hover:bg-kmrl-teal-dark"
                      >
                        Go to Documents
                      </Link>
                    }
                  />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {chartData.map((_, index) => (
                          <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="rounded-xl border border-kmrl-border bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-kmrl-navy">Recent Uploads</h2>
                  <Link to="/documents" className="text-sm text-kmrl-teal hover:underline">
                    View all
                  </Link>
                </div>

                {stats.recent_documents.length === 0 ? (
                  <p className="py-8 text-center text-sm text-kmrl-slate">No documents uploaded yet.</p>
                ) : (
                  <div className="divide-y divide-kmrl-border">
                    {stats.recent_documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-kmrl-navy">{doc.filename}</p>
                          <p className="text-xs text-kmrl-slate">
                            {doc.document_type} · {formatDateTime(doc.uploaded_at)}
                          </p>
                        </div>
                        <span
                          className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusBadgeClass(doc.status)}`}
                        >
                          {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {(stats.documents_processing > 0 || stats.documents_failed > 0) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                {stats.documents_processing > 0 && (
                  <span className="mr-4 inline-flex items-center gap-1">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {stats.documents_processing} document(s) processing
                  </span>
                )}
                {stats.documents_failed > 0 && (
                  <span>{stats.documents_failed} document(s) failed processing</span>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  )
}
