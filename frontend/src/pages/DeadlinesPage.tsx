import { Calendar } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState } from '../components/ui/States'

export default function DeadlinesPage() {
  return (
    <>
      <TopNav title="Deadlines & Obligations" subtitle="Extracted compliance dates and responsibilities" />
      <main className="flex-1 overflow-auto p-6">
        <EmptyState
          title="Deadline Intelligence — Phase 3"
          description="Automatic deadline and obligation extraction from uploaded documents will be available in Phase 3."
          icon={<Calendar className="h-10 w-10" />}
        />
      </main>
    </>
  )
}
