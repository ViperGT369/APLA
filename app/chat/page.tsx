'use client'

import { useEffect, useRef, useState } from 'react'
import { ChatMessage, Conversation } from '@/lib/types'
import { getEntries, getGoals, getConversations, createConversation, updateConversation, deleteConversation } from '@/lib/storage'

const SUGGESTIONS = [
  'What should I learn next?',
  'Summarise my recent progress',
  'Recommend YouTube channels for me',
  'How am I doing with my goals?',
  'Give me a motivational boost',
]

function formatDate(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [showHistory, setShowHistory] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const activeIdRef = useRef<string | null>(null)

  useEffect(() => {
    setConversations(getConversations())
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function loadConversation(conv: Conversation) {
    setMessages(conv.messages)
    setActiveId(conv.id)
    activeIdRef.current = conv.id
    setShowHistory(false)
  }

  function startNew() {
    setMessages([])
    setActiveId(null)
    activeIdRef.current = null
    setShowHistory(false)
  }

  function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    deleteConversation(id)
    const updated = getConversations()
    setConversations(updated)
    if (activeId === id) startNew()
  }

  async function send(text?: string) {
    const content = (text ?? input).trim()
    if (!content || loading) return

    const userMsg: ChatMessage = { role: 'user', content }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    // Create a new conversation on first message
    let convId = activeIdRef.current
    if (!convId) {
      const conv = createConversation(content)
      convId = conv.id
      setActiveId(convId)
      activeIdRef.current = convId
      setConversations(getConversations())
    }

    const entries = getEntries()
    const goals = getGoals()

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, entries, goals }),
      })

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }))
        throw new Error(err.error ?? 'Request failed')
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        assistantText += decoder.decode(value, { stream: true })
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: assistantText },
        ])
      }

      // Save completed conversation
      const finalMessages: ChatMessage[] = [...newMessages, { role: 'assistant', content: assistantText }]
      if (convId) {
        updateConversation(convId, finalMessages)
        setConversations(getConversations())
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      const errorMessages: ChatMessage[] = [...newMessages, { role: 'assistant', content: `⚠️ Error: ${msg}` }]
      setMessages(errorMessages)
      if (convId) {
        updateConversation(convId, errorMessages)
        setConversations(getConversations())
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-[calc(100vh-8rem)] relative">
      {/* History sidebar */}
      {showHistory && (
        <div className="absolute inset-0 z-30 flex">
          <div className="w-72 bg-white/95 backdrop-blur border-r border-gray-200 flex flex-col h-full shadow-xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800 text-sm">Conversations</h3>
              <button onClick={() => setShowHistory(false)} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
            </div>
            <button
              onClick={startNew}
              className="mx-3 mt-3 mb-1 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-3 py-2 rounded-lg transition-colors"
            >
              <span className="text-base">✏️</span> New conversation
            </button>
            <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
              {conversations.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-6">No conversations yet</p>
              )}
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => loadConversation(conv)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors group flex items-start justify-between gap-2 ${
                    activeId === conv.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-xs leading-snug">{conv.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(conv.updatedAt)} · {conv.messages.length} msgs</p>
                  </div>
                  <span
                    onClick={(e) => handleDelete(conv.id, e)}
                    className="text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs pt-0.5 shrink-0"
                  >
                    🗑️
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1" onClick={() => setShowHistory(false)} />
        </div>
      )}

      {/* Main chat */}
      <div className="flex flex-col flex-1 min-w-0">
        <div className="px-4 py-3 border-b border-gray-100 bg-white flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">AI Assistant</h2>
            <p className="text-xs text-gray-400">Powered by Claude</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={startNew}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors"
            >
              + New
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg transition-colors"
            >
              🕓 History {conversations.length > 0 && `(${conversations.length})`}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="text-center py-6">
                <div className="text-4xl mb-2">🤖</div>
                <p className="text-gray-600 font-medium text-sm">Hi! I&apos;m your learning coach.</p>
                <p className="text-gray-400 text-xs mt-1">Ask me anything about your learning journey.</p>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left text-sm bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-indigo-300 hover:bg-indigo-50 transition-colors text-gray-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm shadow-sm'
                }`}
              >
                {msg.content || (
                  <span className="flex gap-1 items-center text-gray-400">
                    <span className="animate-bounce">●</span>
                    <span className="animate-bounce" style={{ animationDelay: '0.15s' }}>●</span>
                    <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>●</span>
                  </span>
                )}
              </div>
            </div>
          ))}

          <div ref={bottomRef} />
        </div>

        <div className="px-4 py-3 border-t border-gray-100 bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask your learning coach..."
              disabled={loading}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ↑
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
