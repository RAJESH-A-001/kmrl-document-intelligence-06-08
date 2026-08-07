import axios from 'axios'
import type {
  AuthResponse,
  ChatAskResponse,
  ChatConversation,
  ChatMessage,
  Contradiction,
  DashboardStats,
  Deadline,
  Document,
  DocumentListResponse,
  ExecutiveBriefData,
  HealthResponse,
  Relationship,
  User,
} from '../types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'
const TOKEN_KEY = 'kmrl_access_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

const api = axios.create({
  baseURL: API_BASE,
 
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// A 401 means the stored token is missing/expired — clear it so the app
// falls back to the login page instead of looping on failed requests.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearToken()
    }
    return Promise.reject(error)
  }
)

export async function registerUser(payload: {
  email: string
  password: string
  full_name: string
  department?: string
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', payload)
  return data
}

export async function loginUser(payload: { email: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', payload)
  return data
}

export async function logoutUser(): Promise<void> {
  await api.post('/auth/logout')
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<User>('/auth/me')
  return data
}

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/dashboard/health')
  return data
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>('/dashboard/stats')
  return data
}

export async function listDocuments(params?: {
  page?: number
  page_size?: number
  document_type?: string
  department?: string
  status?: string
  search?: string
}): Promise<DocumentListResponse> {
  const { data } = await api.get<DocumentListResponse>('/documents', { params })
  return data
}

export async function getDocument(id: string): Promise<Document> {
  const { data } = await api.get<Document>(`/documents/${id}`)
  return data
}

export async function uploadDocument(
  file: File,
  meta?: { title?: string; department?: string; document_type?: string }
): Promise<Document> {
  const formData = new FormData()
  formData.append('file', file)
  if (meta?.title) formData.append('title', meta.title)
  if (meta?.department) formData.append('department', meta.department)
  if (meta?.document_type) formData.append('document_type', meta.document_type)

  // Do NOT set Content-Type manually here — axios/the browser must generate
  // it (including the multipart boundary) automatically from the FormData
  // instance. Setting 'multipart/form-data' without a boundary breaks
  // parsing on the backend.
  const { data } = await api.post<Document>('/documents/upload', formData)
  return data
}

export async function deleteDocument(id: string): Promise<void> {
  await api.delete(`/documents/${id}`)
}

export async function listDeadlines(status?: string): Promise<Deadline[]> {
  const { data } = await api.get<Deadline[]>('/intelligence/deadlines', { params: { status } })
  return data
}

export async function listContradictions(status?: string): Promise<Contradiction[]> {
  const { data } = await api.get<Contradiction[]>('/intelligence/contradictions', { params: { status } })
  return data
}

export async function listRelationships(): Promise<Relationship[]> {
  const { data } = await api.get<Relationship[]>('/intelligence/relationships')
  return data
}

export async function listConversations(): Promise<ChatConversation[]> {
  const { data } = await api.get<ChatConversation[]>('/chat/conversations')
  return data
}

export async function getConversationMessages(conversationId: string): Promise<ChatMessage[]> {
  const { data } = await api.get<ChatMessage[]>(`/chat/conversations/${conversationId}/messages`)
  return data
}

export async function askChat(message: string, conversationId?: string): Promise<ChatAskResponse> {
  const { data } = await api.post<ChatAskResponse>('/chat/ask', {
    message,
    conversation_id: conversationId,
  })
  return data
}

export async function generateExecutiveBrief(documentIds: string[]): Promise<ExecutiveBriefData> {
  const { data } = await api.post<ExecutiveBriefData>('/executive-brief', {
    document_ids: documentIds,
  })
  return data
}


export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.map((d) => d.msg).join(', ')
    return error.message
  }
  if (error instanceof Error) return error.message
  return 'An unexpected error occurred'
}
