'use client'

import { useEffect, useState } from 'react'
import { Goal, GoalStatus } from '@/lib/types'
import { getGoals, saveGoal, updateGoal, deleteGoal } from '@/lib/storage'

const STATUS_OPTIONS: GoalStatus[] = ['in-progress', 'complete', 'paused']

const statusConfig: Record<GoalStatus, { color: string; icon: string }> = {
  'in-progress': { color: 'bg-red-100 text-red-600', icon: '🔴' },
  complete: { color: 'bg-green-100 text-green-700', icon: '✅' },
  paused: { color: 'bg-yellow-100 text-yellow-700', icon: '⏸️' },
}

const emptyForm = { title: '', description: '', targetDate: '', status: 'in-progress' as GoalStatus }

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [filter, setFilter] = useState<GoalStatus | 'all'>('all')

  useEffect(() => {
    setGoals(getGoals())
  }, [])

  function refresh() {
    setGoals(getGoals())
  }

  function openAdd() {
    setEditing(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  function openEdit(goal: Goal) {
    setEditing(goal)
    setForm({
      title: goal.title,
      description: goal.description ?? '',
      targetDate: goal.targetDate ?? '',
      status: goal.status,
    })
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editing) {
      updateGoal(editing.id, form)
    } else {
      saveGoal(form)
    }
    setShowForm(false)
    refresh()
  }

  function handleDelete(id: string) {
    if (confirm('Delete this goal?')) {
      deleteGoal(id)
      refresh()
    }
  }

  function quickStatus(id: string, status: GoalStatus) {
    updateGoal(id, { status })
    refresh()
  }

  const counts = {
    'in-progress': goals.filter((g) => g.status === 'in-progress').length,
    complete: goals.filter((g) => g.status === 'complete').length,
    paused: goals.filter((g) => g.status === 'paused').length,
  }

  const filtered = filter === 'all' ? goals : goals.filter((g) => g.status === filter)

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Goals</h2>
        <button
          onClick={openAdd}
          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + Add
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {(Object.keys(statusConfig) as GoalStatus[]).map((s) => (
          <div key={s} className={`rounded-xl p-3 text-center ${statusConfig[s].color}`}>
            <div className="text-xl font-bold">{counts[s]}</div>
            <div className="text-xs capitalize">{s.replace('-', ' ')}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {(['all', ...STATUS_OPTIONS] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
              filter === s
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s === 'all' ? 'All' : s.replace('-', ' ')}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4 shadow-xl">
            <h3 className="font-bold text-gray-900">{editing ? 'Edit Goal' : 'New Goal'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Goal Title</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="e.g. Learn TypeScript"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Description (optional)</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="What does success look like?"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Target Date</label>
                  <input
                    type="date"
                    value={form.targetDate}
                    onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as GoalStatus })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s.replace('-', ' ')}</option>
                    ))}
                  </select>
                </div>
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

      {filtered.length === 0 ? (
        <div className="text-center text-gray-400 py-16 text-sm">
          No goals here. Tap <strong>+ Add</strong> to set one.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((goal) => (
            <div key={goal.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">{goal.title}</p>
                  {goal.description && (
                    <p className="text-xs text-gray-500 mt-0.5">{goal.description}</p>
                  )}
                  {goal.targetDate && (
                    <p className="text-xs text-gray-400 mt-1">Target: {goal.targetDate}</p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEdit(goal)} className="text-gray-400 hover:text-indigo-600 p-1 text-xs">✏️</button>
                  <button onClick={() => handleDelete(goal.id)} className="text-gray-400 hover:text-red-500 p-1 text-xs">🗑️</button>
                </div>
              </div>
              <div className="flex gap-2 mt-3 flex-wrap">
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => quickStatus(goal.id, s)}
                    className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                      goal.status === s
                        ? statusConfig[s].color + ' font-semibold'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {statusConfig[s].icon} {s.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
