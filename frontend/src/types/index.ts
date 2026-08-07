export type UserRole = 'admin' | 'employee'

export interface User {
  id: string
  email: string
  full_name?: string
  role: UserRole
  department?: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Document {
  id: string
  filename: string
  title?: string
  document_type: string
  department?: string
  uploaded_at: string
  version: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  file_url?: string
  file_size?: number
  mime_type?: string
  page_count: number
  extracted_text_preview?: string
  metadata: Record<string, unknown>
  is_current_version: boolean
  created_by?: string
}

export interface DocumentListResponse {
  items: Document[]
  total: number
  page: number
  page_size: number
}

export interface DashboardStats {
  total_documents: number
  documents_processed: number
  documents_processing: number
  documents_failed: number
  upcoming_deadlines: number
  overdue_obligations: number
  potential_conflicts: number
  documents_by_category: Record<string, number>
  recent_documents: Document[]
}

export interface HealthResponse {
  status: string
  supabase_configured: boolean
  gemini_configured: boolean
}

export interface Deadline {
  id: string
  document_id: string
  title: string
  description?: string
  due_date?: string
  responsible_department?: string
  priority: string
  status: string
  source_page?: number
  document_filename?: string
}

export interface Contradiction {
  id: string
  document_1_id: string
  document_2_id: string
  description?: string
  statement_1: string
  statement_2: string
  page_1?: number
  page_2?: number
  severity: string
  status: string
  possible_explanation?: string
  document_1_filename?: string
  document_2_filename?: string
}

export interface Relationship {
  id: string
  source_document_id: string
  target_document_id: string
  relationship_type: string
  reason?: string
  confidence: number
  source_filename?: string
  target_filename?: string
}

export interface ChatSource {
  document_id: string
  document_name: string
  page_number?: number
  excerpt: string
  chunk_index?: number
  similarity?: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources: ChatSource[]
  confidence?: number
  created_at: string
}

export interface ChatConversation {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export interface ChatAskResponse {
  conversation_id: string
  message: ChatMessage
}

export const DOCUMENT_TYPES = [
  'Contract',
  'Tender',
  'Technical Manual',
  'Maintenance Report',
  'Safety Circular',
  'Government Order',
  'Inspection Report',
  'Finance',
  'HR',
  'Operations',
  'Other',
] as const

export const DEPARTMENTS = [
  'Engineering',
  'Operations',
  'Finance',
  'HR',
  'Administration',
  'Safety',
  'Management',
] as const

export interface ExecutiveBriefActionItem {
  action: string
  owner: string
  priority: string
  source?: string | null
}

export interface ExecutiveBriefImportantDate {
  date: string
  event: string
  source?: string | null
}

export interface ExecutiveBriefItemWithSource {
  decision?: string
  risk?: string
  recommendation?: string
  text?: string
  source?: string | null
}

export interface ExecutiveBriefBudget {
  approved_budget?: string | null
  project_cost?: string | null
  remaining_budget?: string | null
  source?: string | null
}

export interface ExecutiveBriefData {
  summary: string
  key_decisions: (string | ExecutiveBriefItemWithSource)[]
  action_items: ExecutiveBriefActionItem[]
  important_dates: ExecutiveBriefImportantDate[]
  departments: string[]
  risks: (string | ExecutiveBriefItemWithSource)[]
  budget: ExecutiveBriefBudget
  recommendations: (string | ExecutiveBriefItemWithSource)[]
}

