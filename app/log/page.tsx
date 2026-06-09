'use client'

import { useEffect, useState } from 'react'
import { LearningEntry, Source, Category } from '@/lib/types'
import { getEntries, saveEntry, updateEntry, deleteEntry } from '@/lib/storage'

const SOURCES: Source[] = ['YouTube', 'Claude', 'Book', 'Article', 'Course', 'Podcast', 'Other']
const CATEGORIES: Category[] = [
  'AI',
  'Software Development',
  'Technology',
  'Tools',
  'Productivity',
  'Other',
]

const empty = {
  what: '',
  date: new Date().toISOString().split('T')[0],
  source: 'YouTube' as Source,
  category: 'AI' as Category,
  notes: '',
}

export default function LogPage() {
  const [entries, setEntries] = useState<LearningEntry[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<LearningEntry | null>(null)
  const [form, setForm] = useState(empty)

  useEffect(() => {
    setEntries(getEntries())
  }, [])

  function refresh() {
    setEntries(getEntries())
  }

  function openAdd() {
    setEditing(null)
    setForm(empty)
    setShowForm(true)
  }

  function openEdit(entry: LearningEntry) {
    setEditing(entry)
    setForm({ what: entry.what, date: entry.date, source: entry.source, category: entry.category, notes: entry.notes ?? '' })
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editing) {
      updateEntry(editing.id, form)
    } else {
      saveEntry(form)
    }
    setShowForm(false)
    refresh()
  }

  function handleDelete(id: string) {
    if (confirm('Delete this entry?')) {
      deleteEntry(id)
      refresh()
    }
  }

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Learning Log</h2>
        <button
          onClick={openAdd}
          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + Add
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4 shadow-xl">
            <h3 className="font-bold text-gray-900">{editing ? 'Edit Entry' : 'New Entry'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">What did you learn?</label>
                <textarea
                  required
                  rows={3}
                  value={form.what}
                  onChange={(e) => setForm({ ...form, what: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Describe what you learned..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Source</label>
                  <select
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value as Source })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    {SOURCES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                >
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Notes (optional)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Any extra notes..."
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm hover:bg-indigo-700"
                >
                  {editing ? 'Save' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="text-center text-gray-400 py-16 text-sm">
          No entries yet. Tap <strong>+ Add</strong> to log what you&apos;ve learned.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div key={entry.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-gray-800 leading-snug flex-1">{entry.what}</p>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(entry)}
                    className="text-gray-400 hover:text-indigo-600 p-1 text-xs"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="text-gray-400 hover:text-red-500 p-1 text-xs"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              {entry.notes && (
                <p className="text-xs text-gray-500 mt-1">{entry.notes}</p>
              )}
              <div className="flex gap-2 mt-2 flex-wrap">
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                  {entry.category}
                </span>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                  {entry.source}
                </span>
                <span className="text-xs text-gray-400">{entry.date}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
