import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, FileText, Loader2, MessageSquarePlus, RotateCcw, Send } from 'lucide-react'
import TopNav from '../components/layout/TopNav'
import Markdown from '../components/chat/Markdown'
import { askChat, getApiErrorMessage, getConversationMessages, listConversations } from '../services/api'
import type { ChatConversation, ChatMessage } from '../types'

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1 py-2">
      <span className="h-2 w-2 animate-bounce rounded-full bg-kmrl-teal [animation-delay:-0.2s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-kmrl-teal [animation-delay:-0.1s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-kmrl-teal" />
    </div>
  )
}

function ConfidenceBadge({ confidence }: { confidence?: number }) {
  if (confidence === undefined || confidence === null) return null
  const pct = Math.round(confidence * 100)
  const tone =
    pct >= 70 ? 'bg-emerald-100 text-emerald-700' : pct >= 40 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{pct}% confidence</span>
  )
}

function SourceList({ sources }: { sources: ChatMessage['sources'] }) {
  if (!sources || sources.length === 0) return null
  return (
    <div className="mt-3 space-y-2 border-t border-kmrl-border pt-3">
      <p className="text-xs font-medium uppercase tracking-wide text-kmrl-slate">Sources</p>
      {sources.map((source, index) => (
        <div key={index} className="rounded-lg bg-slate-50 p-2.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-kmrl-navy">
            <FileText className="h-3.5 w-3.5 shrink-0 text-kmrl-teal" />
            <span className="truncate">{source.document_name}</span>
            {source.page_number && <span className="text-kmrl-slate">· page {source.page_number}</span>}
            {source.similarity !== undefined && (
              <span className="ml-auto shrink-0 text-kmrl-slate">{Math.round(source.similarity * 100)}% match</span>
            )}
          </div>
          <p className="mt-1 text-kmrl-slate">{source.excerpt}</p>
        </div>
      ))}
    </div>
  )
}

export default function ChatPage() {
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [isLoadingConversations, setIsLoadingConversations] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  useEffect(() => {
    refreshConversations()
  }, [])

  async function refreshConversations() {
    setIsLoadingConversations(true)
    try {
      const data = await listConversations()
      setConversations(data)
    } catch (err) {
      // Chat history is a convenience, not the core flow — fail quietly here
      // and let the main send path surface configuration errors instead.
      console.error(getApiErrorMessage(err))
    } finally {
      setIsLoadingConversations(false)
    }
  }

  async function openConversation(id: string) {
    setActiveConversationId(id)
    setError(null)
    setIsLoadingMessages(true)
    try {
      const data = await getConversationMessages(id)
      setMessages(data)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setIsLoadingMessages(false)
    }
  }

  function startNewChat() {
    setActiveConversationId(null)
    setMessages([])
    setError(null)
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isSending) return

    setError(null)
    setLastFailedMessage(null)
    setInput('')

    const optimisticUserMessage: ChatMessage = {
      id: `pending-${Date.now()}`,
      role: 'user',
      content: trimmed,
      sources: [],
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimisticUserMessage])
    setIsSending(true)

    try {
      const response = await askChat(trimmed, activeConversationId ?? undefined)
      setMessages((prev) => [...prev, response.message])

      const isNewConversation = !activeConversationId
      setActiveConversationId(response.conversation_id)
      if (isNewConversation) {
        refreshConversations()
      }
    } catch (err) {
      setError(getApiErrorMessage(err))
      setLastFailedMessage(trimmed)
      // Roll back the optimistic bubble so retry doesn't duplicate it.
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUserMessage.id))
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <>
      <TopNav title="AI Chat" subtitle="Ask questions across every uploaded document, with citations" />
      <main className="flex flex-1 overflow-hidden">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-kmrl-border bg-white md:flex">
          <div className="p-3">
            <button
              type="button"
              onClick={startNewChat}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-kmrl-teal px-3 py-2 text-sm font-medium text-kmrl-teal transition hover:bg-kmrl-teal/5"
            >
              <MessageSquarePlus className="h-4 w-4" />
              New chat
            </button>
          </div>
          <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
            {isLoadingConversations && (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-kmrl-slate" />
              </div>
            )}
            {!isLoadingConversations && conversations.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-kmrl-slate">No conversations yet</p>
            )}
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => openConversation(conversation.id)}
                className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm transition ${
                  activeConversationId === conversation.id
                    ? 'bg-kmrl-teal/10 font-medium text-kmrl-teal'
                    : 'text-kmrl-navy hover:bg-slate-50'
                }`}
              >
                {conversation.title}
              </button>
            ))}
          </div>
        </aside>

        <section className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6">
            {isLoadingMessages ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-kmrl-teal" />
              </div>
            ) : messages.length === 0 ? (
              <div className="mx-auto max-w-md py-16 text-center">
                <MessageSquarePlus className="mx-auto mb-3 h-10 w-10 text-kmrl-slate" />
                <h3 className="text-base font-semibold text-kmrl-navy">Ask about your documents</h3>
                <p className="mt-2 text-sm text-kmrl-slate">
                  Answers are grounded strictly in what's been uploaded, with a source citation for every claim.
                </p>
              </div>
            ) : (
              <div className="mx-auto max-w-2xl space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-kmrl-teal text-white'
                          : 'border border-kmrl-border bg-white text-kmrl-navy'
                      }`}
                    >
                      {message.role === 'user' ? (
                        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                      ) : (
                        <>
                          <Markdown content={message.content} />
                          <div className="mt-2 flex items-center gap-2">
                            <ConfidenceBadge confidence={message.confidence} />
                          </div>
                          <SourceList sources={message.sources} />
                        </>
                      )}
                    </div>
                  </div>
                ))}

                {isSending && (
                  <div className="flex justify-start">
                    <div className="rounded-xl border border-kmrl-border bg-white px-4 py-1">
                      <TypingIndicator />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="flex-1">
                      <p>{error}</p>
                      {lastFailedMessage && (
                        <button
                          type="button"
                          onClick={() => sendMessage(lastFailedMessage)}
                          className="mt-2 flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Retry
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div ref={scrollRef} />
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-kmrl-border bg-white p-4">
            <div className="mx-auto flex max-w-2xl items-end gap-2">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    sendMessage(input)
                  }
                }}
                placeholder="Ask a question about your documents..."
                rows={1}
                className="max-h-32 flex-1 resize-none rounded-lg border border-kmrl-border px-3 py-2.5 text-sm outline-none focus:border-kmrl-teal focus:ring-1 focus:ring-kmrl-teal"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-kmrl-teal text-white transition hover:bg-kmrl-teal-dark disabled:opacity-50"
                aria-label="Send message"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  )
}
