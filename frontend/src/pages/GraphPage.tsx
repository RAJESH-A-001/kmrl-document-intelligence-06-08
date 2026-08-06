import { Network } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState } from '../components/ui/States'

export default function GraphPage() {
  return (
    <>
      <TopNav title="Knowledge Graph" subtitle="Interactive document relationship visualization" />
      <main className="flex-1 overflow-auto p-6">
        <EmptyState
          title="Knowledge Graph — Phase 4"
          description="React Flow document relationship graph will be implemented in Phase 4 after relationship detection is built."
          icon={<Network className="h-10 w-10" />}
        />
      </main>
    </>
  )
}
