import { useCallback, useEffect, useState } from 'react'
import {
  FileText,
  Filter,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { deleteDocument, getApiErrorMessage, listDocuments, uploadDocument } from '../services/api'
import type { Document } from '../types'
import { DEPARTMENTS, DOCUMENT_TYPES } from '../types'
import { formatDateTime, formatFileSize, statusBadgeClass } from '../utils/format'

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [showUpload, setShowUpload] = useState(false)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadDept, setUploadDept] = useState('')
  const [uploadType, setUploadType] = useState('')

  const loadDocuments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listDocuments({
        search: search || undefined,
        document_type: typeFilter || undefined,
        department: deptFilter || undefined,
        status: statusFilter || undefined,
      })
      setDocuments(data.items)
      setTotal(data.total)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [search, typeFilter, deptFilter, statusFilter])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const handleUpload = async () => {
    if (!selectedFile) return
    setUploading(true)
    setError(null)
    setSuccess(null)
    try {
      await uploadDocument(selectedFile, {
        title: uploadTitle || undefined,
        department: uploadDept || undefined,
        document_type: uploadType || undefined,
      })
      setSuccess(`${selectedFile.name} uploaded and processed successfully.`)
      setShowUpload(false)
      setSelectedFile(null)
      setUploadTitle('')
      setUploadDept('')
      setUploadType('')
      await loadDocuments()
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Delete "${doc.filename}"? This cannot be undone.`)) return
    try {
      await deleteDocument(doc.id)
      setSuccess(`Deleted ${doc.filename}`)
      await loadDocuments()
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <>
      <TopNav
        title="Document Library"
        subtitle="Upload, classify, and manage KMRL documents"
      />

      <main className="flex-1 overflow-auto p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-kmrl-slate" />
              <input
                type="text"
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg border border-kmrl-border bg-white py-2 pl-9 pr-3 text-sm focus:border-kmrl-teal focus:outline-none focus:ring-1 focus:ring-kmrl-teal"
              />
            </div>
            <div className="flex items-center gap-2 text-kmrl-slate">
              <Filter className="h-4 w-4" />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-kmrl-border bg-white px-3 py-2 text-sm"
            >
              <option value="">All Types</option>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-lg border border-kmrl-border bg-white px-3 py-2 text-sm"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-kmrl-border bg-white px-3 py-2 text-sm"
            >
              <option value="">All Status</option>
              <option value="completed">Completed</option>
              <option value="processing">Processing</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-kmrl-teal px-4 py-2 text-sm font-medium text-white hover:bg-kmrl-teal-dark"
          >
            <Upload className="h-4 w-4" />
            Upload Document
          </button>
        </div>

        {success && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-4">
            <ErrorState message={error} onRetry={loadDocuments} />
          </div>
        )}

        {loading ? (
          <LoadingState message="Loading documents..." />
        ) : documents.length === 0 && !error ? (
          <EmptyState
            title="No documents found"
            description="Upload PDF, DOCX, or TXT files to build your KMRL document library."
            icon={<FileText className="h-10 w-10" />}
            action={
              <button
                type="button"
                onClick={() => setShowUpload(true)}
                className="rounded-lg bg-kmrl-teal px-4 py-2 text-sm font-medium text-white hover:bg-kmrl-teal-dark"
              >
                Upload your first document
              </button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-kmrl-border bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-kmrl-border">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Filename</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Department</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Uploaded</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Pages</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Size</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-kmrl-border">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-kmrl-navy">{doc.filename}</p>
                          {doc.extracted_text_preview && (
                            <p className="mt-0.5 max-w-xs truncate text-xs text-kmrl-slate">
                              {doc.extracted_text_preview}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-kmrl-slate">{doc.document_type}</td>
                      <td className="px-4 py-3 text-sm text-kmrl-slate">{doc.department || '—'}</td>
                      <td className="px-4 py-3 text-sm text-kmrl-slate">{formatDateTime(doc.uploaded_at)}</td>
                      <td className="px-4 py-3 text-sm text-kmrl-slate">{doc.page_count || '—'}</td>
                      <td className="px-4 py-3 text-sm text-kmrl-slate">{formatFileSize(doc.file_size)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusBadgeClass(doc.status)}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(doc)}
                          className="rounded p-1.5 text-red-500 hover:bg-red-50"
                          aria-label={`Delete ${doc.filename}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-kmrl-border px-4 py-3 text-sm text-kmrl-slate">
              Showing {documents.length} of {total} documents
            </div>
          </div>
        )}

        {showUpload && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-kmrl-navy">Upload Document</h2>
                <button type="button" onClick={() => setShowUpload(false)} className="text-kmrl-slate hover:text-kmrl-navy">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-kmrl-navy">File (PDF, DOCX, TXT)</label>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-kmrl-navy">Title (optional)</label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm"
                    placeholder="Document title"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-kmrl-navy">Department</label>
                    <select
                      value={uploadDept}
                      onChange={(e) => setUploadDept(e.target.value)}
                      className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm"
                    >
                      <option value="">Auto-detect later</option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-kmrl-navy">Type</label>
                    <select
                      value={uploadType}
                      onChange={(e) => setUploadType(e.target.value)}
                      className="w-full rounded-lg border border-kmrl-border px-3 py-2 text-sm"
                    >
                      <option value="">Auto-classify</option>
                      {DOCUMENT_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="rounded-lg border border-kmrl-border px-4 py-2 text-sm font-medium text-kmrl-slate hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                  className="rounded-lg bg-kmrl-teal px-4 py-2 text-sm font-medium text-white hover:bg-kmrl-teal-dark disabled:opacity-50"
                >
                  {uploading ? 'Processing...' : 'Upload & Process'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  )
}
