import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  Brain,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  FileText,
  Lightbulb,
  ListChecks,
  Loader2,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import StatCard from '../components/ui/StatCard'
import { generateExecutiveBrief, getApiErrorMessage, listDocuments } from '../services/api'
import type { Document, ExecutiveBriefData } from '../types'
import { formatDateTime } from '../utils/format'

export default function ExecutiveBriefPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [docError, setDocError] = useState<string | null>(null)

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')
  const [showSelector, setShowSelector] = useState(true)

  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [briefData, setBriefData] = useState<ExecutiveBriefData | null>(null)
  const [generatedAt, setGeneratedAt] = useState<string | null>(null)

  const fetchDocuments = useCallback(async () => {
    setLoadingDocs(true)
    setDocError(null)
    try {
      const res = await listDocuments({ page_size: 100 })
      setDocuments(res.items)
    } catch (err) {
      setDocError(getApiErrorMessage(err))
    } finally {
      setLoadingDocs(false)
    }
  }, [])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const filteredDocuments = documents.filter((doc) => {
    if (!search.trim()) return true
    const term = search.toLowerCase()
    return (
      doc.filename.toLowerCase().includes(term) ||
      (doc.title && doc.title.toLowerCase().includes(term)) ||
      (doc.department && doc.department.toLowerCase().includes(term)) ||
      doc.document_type.toLowerCase().includes(term)
    )
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const selectAll = () => {
    const allFilteredIds = filteredDocuments.map((doc) => doc.id)
    setSelectedIds(new Set(allFilteredIds))
  }

  const clearSelection = () => {
    setSelectedIds(new Set())
  }

  const handleGenerate = async () => {
    if (selectedIds.size === 0 || generating) return

    setGenerating(true)
    setError(null)

    try {
      const idsArray = Array.from(selectedIds)
      const data = await generateExecutiveBrief(idsArray)
      setBriefData(data)
      setGeneratedAt(new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }))
      setShowSelector(false) // Collapse selector to prioritize dashboard view
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setGenerating(false)
    }
  }

  const handleClearReport = () => {
    setBriefData(null)
    setGeneratedAt(null)
    setShowSelector(true)
  }

  const handlePrintPDF = () => {
    window.print()
  }

  const isAllSelected =
    filteredDocuments.length > 0 &&
    filteredDocuments.every((doc) => selectedIds.has(doc.id))

  const priorityBadgeClass = (priority: string) => {
    const p = priority.toLowerCase()
    if (p.includes('high')) return 'bg-red-50 text-red-700 border-red-200'
    if (p.includes('medium') || p.includes('med')) return 'bg-amber-50 text-amber-700 border-amber-200'
    return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }

  const hasBudgetData =
    briefData?.budget &&
    (briefData.budget.approved_budget ||
      briefData.budget.project_cost ||
      briefData.budget.remaining_budget)

  return (
    <>
      {/* Hide TopNav when printing PDF */}
      <div className="print:hidden">
        <TopNav
          title="Executive Brief"
          subtitle="Generate AI-powered summaries for senior management."
        />
      </div>

      <main className="flex-1 overflow-auto p-6 space-y-6 print:p-0 print:overflow-visible">
        {/* Document Selection Card */}
        <div className="print:hidden rounded-xl border border-kmrl-border bg-white shadow-sm transition-all">
          <div className="flex items-center justify-between p-6 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-kmrl-teal">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-kmrl-navy">
                  Document Selection
                </h2>
                <p className="text-xs text-kmrl-slate">
                  Select documents from the library to generate an executive brief
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-kmrl-slate bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
                Selected: <strong className="text-kmrl-navy">{selectedIds.size}</strong> of {documents.length}
              </span>

              {briefData && (
                <button
                  type="button"
                  onClick={() => setShowSelector(!showSelector)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-kmrl-teal hover:underline"
                >
                  {showSelector ? (
                    <>Hide Selector <ChevronUp className="h-4 w-4" /></>
                  ) : (
                    <>Change Selected Documents <ChevronDown className="h-4 w-4" /></>
                  )}
                </button>
              )}
            </div>
          </div>

          {showSelector && (
            <div className="px-6 pb-6 border-t border-kmrl-border pt-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                {/* Search Filter */}
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-kmrl-slate" />
                  <input
                    type="text"
                    placeholder="Search documents by title, department, type..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border border-kmrl-border bg-white py-2 pl-9 pr-3 text-sm focus:border-kmrl-teal focus:outline-none focus:ring-1 focus:ring-kmrl-teal"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={selectAll}
                    disabled={filteredDocuments.length === 0 || isAllSelected}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-kmrl-border bg-white px-3 py-1.5 text-xs font-medium text-kmrl-navy hover:bg-slate-50 disabled:opacity-50"
                  >
                    <CheckSquare className="h-3.5 w-3.5" />
                    Select All
                  </button>

                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={selectedIds.size === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-kmrl-border bg-white px-3 py-1.5 text-xs font-medium text-kmrl-slate hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={selectedIds.size === 0 || generating}
                    className="inline-flex items-center gap-2 rounded-lg bg-kmrl-teal px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-kmrl-teal-dark disabled:opacity-50 transition-colors"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate Executive Brief
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Document List */}
              {loadingDocs ? (
                <LoadingState message="Loading documents..." />
              ) : docError ? (
                <ErrorState message={docError} onRetry={fetchDocuments} />
              ) : filteredDocuments.length === 0 ? (
                <div className="py-6 text-center text-sm text-kmrl-slate">
                  No documents match your search term.
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto rounded-lg border border-kmrl-border">
                  <table className="min-w-full divide-y divide-kmrl-border">
                    <thead className="bg-slate-50 sticky top-0 z-10">
                      <tr>
                        <th className="w-10 px-4 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => (isAllSelected ? clearSelection() : selectAll())}
                            className="text-kmrl-slate hover:text-kmrl-navy"
                          >
                            {isAllSelected ? (
                              <CheckSquare className="h-4 w-4 text-kmrl-teal" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Document Name</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Department</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Type</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-kmrl-slate">Uploaded Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-kmrl-border bg-white">
                      {filteredDocuments.map((doc) => {
                        const isSelected = selectedIds.has(doc.id)
                        return (
                          <tr
                            key={doc.id}
                            onClick={() => toggleSelect(doc.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-teal-50/60 hover:bg-teal-50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-4 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelect(doc.id)}
                                className="h-4 w-4 rounded border-gray-300 text-kmrl-teal focus:ring-kmrl-teal cursor-pointer"
                              />
                            </td>
                            <td className="px-4 py-2">
                              <p className="text-sm font-medium text-kmrl-navy">{doc.filename}</p>
                            </td>
                            <td className="px-4 py-2">
                              {doc.department ? (
                                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 border border-blue-100">
                                  {doc.department}
                                </span>
                              ) : (
                                <span className="text-xs text-kmrl-slate">—</span>
                              )}
                            </td>
                            <td className="px-4 py-2">
                              <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                {doc.document_type}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-xs text-kmrl-slate">
                              {formatDateTime(doc.uploaded_at)}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Loading Spinner State */}
        {generating && (
          <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-12 text-center shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-kmrl-teal mb-4">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <h3 className="text-base font-semibold text-kmrl-navy">Analyzing Documents & Generating Brief</h3>
            <p className="mt-1 text-sm text-kmrl-slate max-w-md mx-auto">
              Reading contents from {selectedIds.size} selected document(s) using Gemini AI.
              Extracting key decisions, assignments, critical risks, monetary budgets, and recommendations...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <ErrorState message={error} onRetry={handleGenerate} />
        )}

        {/* Initial Empty State before generation */}
        {!briefData && !generating && !error && (
          <EmptyState
            title="No Executive Brief Generated Yet"
            description="Select one or more documents from the library above and click 'Generate Executive Brief' to produce an AI-powered executive report."
            icon={<Brain className="h-10 w-10 text-kmrl-teal" />}
          />
        )}

        {/* ========================================================================= */}
        {/* ENTERPRISE EXECUTIVE BRIEF DASHBOARD (8 CARDS + HEADER + EXPORT CONTROLS) */}
        {/* ========================================================================= */}
        {briefData && !generating && (
          <div className="space-y-6">
            {/* Top Dashboard Header Card & Action Bar */}
            <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-xl font-bold text-kmrl-navy">
                      Executive Brief — Management Dashboard
                    </h1>
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                      Generated Successfully
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-kmrl-slate">
                    <span>Selected Documents: <strong className="text-kmrl-navy">{selectedIds.size}</strong></span>
                    <span>•</span>
                    <span>Generated: <strong className="text-kmrl-navy">{generatedAt || 'Just now'}</strong></span>
                    <span>•</span>
                    <span>AI Model: <strong className="text-kmrl-navy">Gemini AI</strong></span>
                  </div>
                </div>

                {/* Dashboard Action Buttons */}
                <div className="print:hidden flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintPDF}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-kmrl-border bg-white px-3.5 py-2 text-xs font-medium text-kmrl-navy shadow-sm hover:bg-slate-50 transition-colors"
                  >
                    <Printer className="h-4 w-4 text-kmrl-teal" />
                    Download as PDF
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-kmrl-border bg-white px-3.5 py-2 text-xs font-medium text-kmrl-navy shadow-sm hover:bg-slate-50 transition-colors"
                  >
                    <RefreshCw className="h-4 w-4 text-kmrl-teal" />
                    Generate Again
                  </button>

                  <button
                    type="button"
                    onClick={handleClearReport}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 shadow-sm hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear Report
                  </button>
                </div>
              </div>
            </div>

            {/* Dashboard Cards Grid Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              
              {/* CARD 1 — Executive Summary */}
              <div className="lg:col-span-2 rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-kmrl-teal">
                    <FileText className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Executive Summary
                  </h2>
                </div>
                {briefData.summary ? (
                  <div className="prose max-w-none text-sm leading-relaxed text-slate-700 space-y-3">
                    {briefData.summary.split('\n\n').map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-kmrl-slate italic">No executive summary available.</p>
                )}
              </div>

              {/* CARD 2 — Key Decisions */}
              <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm flex flex-col">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Key Decisions
                  </h2>
                </div>

                {briefData.key_decisions && briefData.key_decisions.length > 0 ? (
                  <ul className="space-y-3 flex-1">
                    {briefData.key_decisions.map((decision, index) => {
                      const decText = typeof decision === 'string' ? decision : (decision.decision || decision.text || '')
                      const decSrc = typeof decision === 'object' ? decision.source : null
                      return (
                        <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <span>{decText}</span>
                            {decSrc && (
                              <span className="mt-0.5 block text-[11px] font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 w-fit">
                                Source: {decSrc}
                              </span>
                            )}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <div className="py-6 text-center text-sm text-kmrl-slate italic">
                    No key decisions identified.
                  </div>
                )}
              </div>

              {/* CARD 3 — Action Items */}
              <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm flex flex-col">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <ListChecks className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Action Items & Assignments
                  </h2>
                </div>

                {briefData.action_items && briefData.action_items.length > 0 ? (
                  <div className="overflow-x-auto flex-1">
                    <table className="min-w-full divide-y divide-kmrl-border text-left text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-3 py-2 font-semibold text-xs text-kmrl-slate uppercase">Action</th>
                          <th className="px-3 py-2 font-semibold text-xs text-kmrl-slate uppercase">Owner</th>
                          <th className="px-3 py-2 font-semibold text-xs text-kmrl-slate uppercase">Priority</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-kmrl-border">
                        {briefData.action_items.map((item, index) => (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="px-3 py-2.5 text-slate-800 font-medium">
                              <div>{item.action}</div>
                              {item.source && (
                                <span className="mt-0.5 inline-block text-[10px] font-medium text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                                  Source: {item.source}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-kmrl-slate text-xs">{item.owner}</td>
                            <td className="px-3 py-2.5">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${priorityBadgeClass(item.priority)}`}>
                                {item.priority}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-6 text-center text-sm text-kmrl-slate italic">
                    No action items identified.
                  </div>
                )}
              </div>

              {/* CARD 4 — Important Dates */}
              <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm flex flex-col">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Important Dates & Milestones
                  </h2>
                </div>

                {briefData.important_dates && briefData.important_dates.length > 0 ? (
                  <div className="overflow-x-auto flex-1">
                    <table className="min-w-full divide-y divide-kmrl-border text-left text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-3 py-2 font-semibold text-xs text-kmrl-slate uppercase">Date</th>
                          <th className="px-3 py-2 font-semibold text-xs text-kmrl-slate uppercase">Event</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-kmrl-border">
                        {briefData.important_dates.map((dateObj, index) => (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
                                <Calendar className="h-3 w-3" />
                                {dateObj.date}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-slate-800">
                              <div>{dateObj.event}</div>
                              {dateObj.source && (
                                <span className="mt-0.5 inline-block text-[10px] font-medium text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                                  Source: {dateObj.source}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-6 text-center text-sm text-kmrl-slate italic">
                    No important dates found.
                  </div>
                )}
              </div>

              {/* CARD 5 — Departments */}
              <div className="rounded-xl border border-kmrl-border bg-white p-6 shadow-sm flex flex-col">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Involved Departments
                  </h2>
                </div>

                {briefData.departments && briefData.departments.length > 0 ? (
                  <div className="flex flex-wrap gap-2 py-2 flex-1">
                    {briefData.departments.map((dept, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 border border-purple-100 shadow-2xs"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        {dept}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-sm text-kmrl-slate italic">
                    No departments specified.
                  </div>
                )}
              </div>

              {/* CARD 6 — Risks */}
              <div className="lg:col-span-2 rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Risks & Bottlenecks
                  </h2>
                </div>

                {briefData.risks && briefData.risks.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {briefData.risks.map((risk, index) => {
                      const rkText = typeof risk === 'string' ? risk : (risk.risk || risk.text || '')
                      const rkSrc = typeof risk === 'object' ? risk.source : null
                      return (
                        <div
                          key={index}
                          className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 text-amber-900"
                        >
                          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-sm leading-snug">{rkText}</span>
                            {rkSrc && (
                              <span className="mt-1 block text-[11px] font-medium text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded border border-teal-200 w-fit">
                                Source: {rkSrc}
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="py-4 text-center text-sm text-kmrl-slate italic">
                    No risks identified.
                  </div>
                )}
              </div>

              {/* CARD 7 — Budget Statistics (Rendered if budget data present) */}
              <div className="lg:col-span-2 rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    Budget & Financial Overview
                  </h2>
                </div>

                {hasBudgetData ? (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <StatCard
                        title="Approved Budget"
                        value={briefData.budget.approved_budget || 'N/A'}
                        icon={<Wallet className="h-5 w-5" />}
                        accent="teal"
                      />
                      <StatCard
                        title="Project Cost"
                        value={briefData.budget.project_cost || 'N/A'}
                        icon={<Wallet className="h-5 w-5" />}
                        accent="amber"
                      />
                      <StatCard
                        title="Remaining Budget"
                        value={briefData.budget.remaining_budget || 'N/A'}
                        icon={<Wallet className="h-5 w-5" />}
                        accent="slate"
                      />
                    </div>
                    {briefData.budget.source && (
                      <p className="mt-2 text-[11px] text-kmrl-slate">
                        Source: <span className="font-semibold text-teal-700">{briefData.budget.source}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="py-4 text-center text-sm text-kmrl-slate italic">
                    No budget information available in the selected document(s).
                  </div>
                )}
              </div>

              {/* CARD 8 — Recommendations */}
              <div className="lg:col-span-2 rounded-xl border border-kmrl-border bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-kmrl-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-50 text-yellow-600">
                    <Lightbulb className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-kmrl-navy">
                    AI Recommendations & Next Steps
                  </h2>
                </div>

                {briefData.recommendations && briefData.recommendations.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {briefData.recommendations.map((rec, index) => {
                      const rcText = typeof rec === 'string' ? rec : (rec.recommendation || rec.text || '')
                      const rcSrc = typeof rec === 'object' ? rec.source : null
                      return (
                        <div
                          key={index}
                          className="flex items-start gap-3 rounded-lg border border-kmrl-border bg-slate-50/70 p-3.5 text-slate-800"
                        >
                          <Lightbulb className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-sm leading-snug">{rcText}</span>
                            {rcSrc && (
                              <span className="mt-1 block text-[11px] font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 w-fit">
                                Source: {rcSrc}
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="py-4 text-center text-sm text-kmrl-slate italic">
                    No recommendations specified.
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </main>
    </>
  )
}
