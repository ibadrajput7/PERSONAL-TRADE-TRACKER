export type TradeBehaviour = {
  movedSL?: boolean
  cutTPShort?: boolean
  closedEarly?: boolean
  addedToLoser?: boolean
  watchedTicks?: boolean
  followedExit?: boolean
}

export type Trade = {
  id: number
  pair: string
  date: string
  time?: string
  session: string
  direction: string
  strategy: string
  timeframe: string
  linkedSetupId?: string | null
  linkedSetupName?: string | null
  entry: number
  exit: number
  sl?: number | null
  tp?: number | null
  mfe?: number | null
  mae?: number | null
  lots: number
  pipValue: number
  fees?: number
  balance?: number | null
  outcome: string
  followedPlan: string
  outcomeVsPlan?: string
  mood: string
  rating: number
  conviction?: number
  energy?: number
  riskAccepted?: boolean
  readinessScore?: number | null
  postFeeling?: string
  emotionalIntensity?: number
  behaviour?: TradeBehaviour
  discipline?: number
  patience?: number
  confidence?: number
  mistake?: string
  thesis?: string
  notes?: string
  lesson?: string
  tags: string[]
  checklistScore?: number | null
  shotCount?: number
  pnl: number
  riskAmount?: number | null
  plannedRR?: number | null
  r?: number | null
  exitEff?: number | null
  processScore?: number
  processGrade?: string
  durationMin?: number | null
  trendState?: string | null
  volatility?: string | null
  marketBias?: string | null
  tradeGrade?: string | null
  tradeSource?: string | null
  mgmtStyle?: string | null
}

export type ChecklistItem = {
  id: number
  text: string
  imp: 'must' | 'nice'
}

export type PlaybookSetup = {
  id: number
  name: string
  mkt: string
  tf: string
  sess: string
  rr: string
  wr: string
  rules: string
  inv: string
}

export interface MissedTrade {
  id: number
  user_id: number
  session_id: number
  pair: string
  date: string
  direction: 'Long' | 'Short'
  strategy: string
  session?: string
  entry?: number
  sl?: number
  tp?: number
  emotional_state?: string
  reason: string
  notes?: string
  screenshot?: string
  confirmed: boolean
  outcome?: string
  actual_r?: number
  created_at: string
  updated_at: string
}

export type DailyPlan = {
  bias: string
  levels: string
  narrative: string
}

export type MonthlyReviewReflection = {
  worked: string
  failed: string
  mistake: string
  lesson: string
  improve: string
  stop: string
}

export type PsychJournalEntry = {
  id: number
  date: string
  challenge: string
  behavior: string
  tomorrow: string
  good: string
  grade: string
}

export type SessionReview = {
  id: number
  date: string
  q1: string
  q2: string
  q3: string
  q4: string
  pre: number
  mid: number
  post: number
  q6: string
  score: number
}

export type DiscStreakDay = {
  date: string
  status: 'done' | 'miss' | 'skip'
}

export type DciHistoryEntry = {
  date: string
  score: number
}
