import { Brain } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState } from '../components/ui/States'

export default function ExecutiveBriefPage() {
  return (
    <>
      <TopNav title="Executive Brief" subtitle="Management intelligence summaries from KMRL documents" />
      <main className="flex-1 overflow-auto p-6">
        <EmptyState
          title="Executive Brief — Phase 4"
          description="Department and project-level management briefs with traceable sources will be available in Phase 4."
          icon={<Brain className="h-10 w-10" />}
        />
      </main>
    </>
  )
}
