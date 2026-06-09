'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LearningEntry, Goal } from '@/lib/types'
import { getEntries, getGoals } from '@/lib/storage'

const statusColors: Record<string, string> = {
  'in-progress': 'bg-blue-100 text-blue-700',
  complete: 'bg-green-100 text-green-700',
  paused: 'bg-yellow-100 text-yellow-700',
}

export default function Dashboard() {
  const [entries, setEntries] = useState<LearningEntry[]>([])
  const [goals, setGoals] = useState<Goal[]>([])

  useEffect(() => {
    setEntries(getEntries().slice(0, 3))
    setGoals(getGoals().filter((g) => g.status === 'in-progress').slice(0, 3))
  }, [])

  return (
    <div className="px-4 py-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Hey there 👋
        </h2>
        <p className="text-gray-500 text-sm mt-1">Here&apos;s your learning summary</p>
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700">Recent Learning</h3>
          <Link href="/log" className="text-sm text-indigo-600 hover:underline">
            View all →
          </Link>
        </div>
        {entries.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-gray-200 p-6 text-center text-gray-400 text-sm">
            No entries yet.{' '}
            <Link href="/log" className="text-indigo-500 hover:underline">
              Add your first learning
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-gray-800 leading-snug">{entry.what}</p>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{entry.date}</span>
                </div>
                <div className="flex gap-2 mt-2">
                  <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                    {entry.category}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                    {entry.source}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700">Active Goals</h3>
          <Link href="/goals" className="text-sm text-indigo-600 hover:underline">
            View all →
          </Link>
        </div>
        {goals.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-gray-200 p-6 text-center text-gray-400 text-sm">
            No active goals.{' '}
            <Link href="/goals" className="text-indigo-500 hover:underline">
              Set a goal
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-800">{goal.title}</p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[goal.status]}`}
                  >
                    {goal.status}
                  </span>
                </div>
                {goal.targetDate && (
                  <p className="text-xs text-gray-400 mt-1">Target: {goal.targetDate}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <Link
          href="/chat"
          className="block bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-4 text-center transition-colors shadow"
        >
          <div className="text-2xl mb-1">🤖</div>
          <p className="font-semibold">Chat with AI Assistant</p>
          <p className="text-indigo-200 text-xs mt-0.5">Get suggestions and feedback</p>
        </Link>
      </section>
    </div>
  )
}
