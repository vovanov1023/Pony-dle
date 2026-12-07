import type { NormalizedCharacter } from './ponyApi'

export const MAX_ATTEMPTS = 8

export type MatchStatus = 'exact' | 'partial' | 'none'
export type NumberDirection = 'equal' | 'higher' | 'lower'
export type AlphabetDirection = 'equal' | 'after' | 'before'

export type GameMode = 'daily' | 'endless'
export type CharacterPoolMode = 'main' | 'all'
export type StreakKey = `${GameMode}:${CharacterPoolMode}`

export interface ModeStreak {
  current: number
  best: number
}

export interface NumberComparison {
  value: number
  status: MatchStatus
  direction: NumberDirection
}

export interface AlphabetComparison {
  letter: string
  status: MatchStatus
  direction: AlphabetDirection
}

export interface SetComparison {
  values: string[]
  status: MatchStatus
}

export interface GuessEvaluation {
  character: NormalizedCharacter
  isCorrect: boolean
  gender: {
    value: string
    status: MatchStatus
  }
  kinds: SetComparison
  regions: SetComparison
  roles: SetComparison
  forms: NumberComparison
  alphabet: AlphabetComparison
}

export interface GameStats {
  gamesPlayed: number
  gamesWon: number
  streaks: Record<StreakKey, ModeStreak>
  guessDistribution: Record<number, number>
}

export interface DailySaveState {
  dateKey: string
  pool: CharacterPoolMode
  targetId: number
  guessIds: number[]
  won: boolean
  lost?: boolean
}
