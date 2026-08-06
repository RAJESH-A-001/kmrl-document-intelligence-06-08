import { AlertTriangle } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState } from '../components/ui/States'

export default function ConflictsPage() {
  return (
    <>
      <TopNav title="Conflict Detector" subtitle="Potential contradictions across KMRL documents" />
      <main className="flex-1 overflow-auto p-6">
        <EmptyState
          title="Contradiction Detection — Phase 3"
          description="Cross-document conflict analysis will identify potentially conflicting statements with source citations in Phase 3."
          icon={<AlertTriangle className="h-10 w-10" />}
        />
      </main>
    </>
  )
}
