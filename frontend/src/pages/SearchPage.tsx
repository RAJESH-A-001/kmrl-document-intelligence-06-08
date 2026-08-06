import { Search } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState } from '../components/ui/States'

export default function SearchPage() {
  return (
    <>
      <TopNav title="AI Search" subtitle="Cross-document intelligent search with source citations" />
      <main className="flex-1 overflow-auto p-6">
        <EmptyState
          title="AI Search — Phase 2"
          description="Cross-document Q&A with pgvector retrieval and Gemini grounding will be implemented in Phase 2. Upload documents now to prepare your knowledge base."
          icon={<Search className="h-10 w-10" />}
        />
      </main>
    </>
  )
}
