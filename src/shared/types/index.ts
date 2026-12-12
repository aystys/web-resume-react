// Re-export all generated types
export * from '../services/gen/data-contracts'

// Application-specific types
export interface UserInfo {
  id: number
  username: string
  avatar?: string
  role?: number
}

export interface JobPart {
  JobPart1: string
  JobPart2: string[]
}

export interface JobInfo {
  TotalApply: number
  IsStopped: boolean
}

export type InputMode = 'create' | 'owner_view' | 'other_view'
export type InternalMode = InputMode | 'change'
export type AuthStep = 'login' | 'choose-role' | 'register'