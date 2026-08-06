import type { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: number | string
  icon: ReactNode
  accent?: 'teal' | 'amber' | 'red' | 'slate'
}

const accentMap = {
  teal: 'bg-teal-50 text-teal-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  slate: 'bg-slate-50 text-slate-700',
}

export default function StatCard({ title, value, icon, accent = 'teal' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-kmrl-border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-kmrl-slate">{title}</p>
          <p className="mt-2 text-3xl font-bold text-kmrl-navy">{value}</p>
        </div>
        <div className={`rounded-lg p-2.5 ${accentMap[accent]}`}>{icon}</div>
      </div>
    </div>
  )
}
