import { LearningEntry, Goal, Conversation, ChatMessage } from './types'

const CONVERSATIONS_KEY = 'chat_conversations'

export function getConversations(): Conversation[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(CONVERSATIONS_KEY)
  return raw ? JSON.parse(raw) : []
}

export function createConversation(firstMessage: string): Conversation {
  const conv: Conversation = {
    id: getId(),
    title: firstMessage.slice(0, 60) + (firstMessage.length > 60 ? '…' : ''),
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  const convos = getConversations()
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify([conv, ...convos]))
  return conv
}

export function updateConversation(id: string, messages: ChatMessage[]): void {
  const convos = getConversations()
  const idx = convos.findIndex((c) => c.id === id)
  if (idx !== -1) {
    convos[idx].messages = messages
    convos[idx].updatedAt = new Date().toISOString()
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(convos))
  }
}

export function deleteConversation(id: string): void {
  const convos = getConversations().filter((c) => c.id !== id)
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(convos))
}

const ENTRIES_KEY = 'learning_entries'
const GOALS_KEY = 'learning_goals'

function getId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function getEntries(): LearningEntry[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(ENTRIES_KEY)
  return raw ? JSON.parse(raw) : []
}

export function saveEntry(entry: Omit<LearningEntry, 'id'>): LearningEntry {
  const entries = getEntries()
  const newEntry = { ...entry, id: getId() }
  localStorage.setItem(ENTRIES_KEY, JSON.stringify([newEntry, ...entries]))
  return newEntry
}

export function updateEntry(id: string, updates: Partial<LearningEntry>): void {
  const entries = getEntries()
  const idx = entries.findIndex((e) => e.id === id)
  if (idx !== -1) {
    entries[idx] = { ...entries[idx], ...updates }
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
  }
}

export function deleteEntry(id: string): void {
  const entries = getEntries().filter((e) => e.id !== id)
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
}

export function getGoals(): Goal[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(GOALS_KEY)
  return raw ? JSON.parse(raw) : []
}

export function saveGoal(goal: Omit<Goal, 'id' | 'createdAt'>): Goal {
  const goals = getGoals()
  const newGoal = { ...goal, id: getId(), createdAt: new Date().toISOString() }
  localStorage.setItem(GOALS_KEY, JSON.stringify([newGoal, ...goals]))
  return newGoal
}

export function updateGoal(id: string, updates: Partial<Goal>): void {
  const goals = getGoals()
  const idx = goals.findIndex((g) => g.id === id)
  if (idx !== -1) {
    goals[idx] = { ...goals[idx], ...updates }
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
  }
}

export function deleteGoal(id: string): void {
  const goals = getGoals().filter((g) => g.id !== id)
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
}
