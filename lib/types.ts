export type Source = 'YouTube' | 'Claude' | 'Book' | 'Article' | 'Course' | 'Podcast' | 'Other'

export type Category =
  | 'AI'
  | 'Software Development'
  | 'Technology'
  | 'Tools'
  | 'Productivity'
  | 'Other'

export type GoalStatus = 'in-progress' | 'complete' | 'paused'

export interface LearningEntry {
  id: string
  what: string
  date: string
  source: Source
  category: Category
  notes?: string
}

export interface Goal {
  id: string
  title: string
  description?: string
  targetDate?: string
  status: GoalStatus
  createdAt: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}
