import {
  MAX_ATTEMPTS,
  type AlphabetComparison,
  type GuessEvaluation,
  type MatchStatus,
  type NumberComparison,
  type SetComparison,
} from '@/types/game'
import type { NormalizedCharacter } from '@/types/ponyApi'

export function evaluateSetMatch(guessValues: string[], targetValues: string[]): MatchStatus {
  const guessSet = new Set(guessValues)
  const targetSet = new Set(targetValues)

  if (guessSet.size === 0 || targetSet.size === 0) return 'none'

  let overlap = 0
  for (const value of guessSet) {
    if (targetSet.has(value)) overlap++
  }

  if (overlap === 0) return 'none'
  if (overlap === guessSet.size && guessSet.size === targetSet.size) return 'exact'
  return 'partial'
}

export function evaluateNumberMatch(guessValue: number, targetValue: number): NumberComparison {
  if (guessValue === targetValue) {
    return { value: guessValue, status: 'exact', direction: 'equal' }
  }
  return {
    value: guessValue,
    status: 'none',
    direction: targetValue > guessValue ? 'higher' : 'lower',
  }
}

export function evaluateAlphabetMatch(
  guess: NormalizedCharacter,
  target: NormalizedCharacter,
): AlphabetComparison {
  const letter = guess.name.charAt(0).toUpperCase()
  if (guess.id === target.id) {
    return { letter, status: 'exact', direction: 'equal' }
  }

  const targetLetter = target.name.charAt(0).toUpperCase()
  const cmp = guess.name.localeCompare(target.name, 'en', { sensitivity: 'base' })
  const direction = cmp < 0 ? 'after' : cmp > 0 ? 'before' : 'equal'

  return {
    letter,
    status: letter === targetLetter ? 'partial' : 'none',
    direction,
  }
}

export function evaluateGuess(
  guess: NormalizedCharacter,
  target: NormalizedCharacter,
): GuessEvaluation {
  const kinds: SetComparison = {
    values: guess.kinds,
    status: evaluateSetMatch(guess.kinds, target.kinds),
  }
  const regions: SetComparison = {
    values: guess.regions,
    status: evaluateSetMatch(guess.regions, target.regions),
  }
  const roles: SetComparison = {
    values: guess.roles,
    status: evaluateSetMatch(guess.roles, target.roles),
  }
  const forms = evaluateNumberMatch(guess.formsCount, target.formsCount)
  const alphabet = evaluateAlphabetMatch(guess, target)

  return {
    character: guess,
    isCorrect: guess.id === target.id,
    gender: {
      value: guess.gender,
      status: guess.gender === target.gender ? 'exact' : 'none',
    },
    kinds,
    regions,
    roles,
    forms,
    alphabet,
  }
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function pickDailyCharacter(
  pool: NormalizedCharacter[],
  dateKey = getLocalDateKey(),
  salt = 'ponydle',
): NormalizedCharacter | null {
  if (pool.length === 0) return null
  const index = hashString(`${dateKey}:${salt}`) % pool.length
  return pool[index] ?? null
}

/**
 * Masks a character's name while keeping each word's first letter and punctuation visible.
 * Example: "Twilight Sparkle" -> "T_______ S______"
 */
export function maskCharacterName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 1) return word
      const first = word.charAt(0)
      const rest = word
        .slice(1)
        .replace(/[A-Za-z0-9]/g, '_')
      return `${first}${rest}`
    })
    .join('   ')
}

function statusToEmoji(status: MatchStatus): string {
  if (status === 'exact') return '🟩'
  if (status === 'partial') return '🟨'
  return '⬛'
}

export function formatShareGrid(
  guesses: GuessEvaluation[],
  headerLabel: string,
  won = true,
): string {
  // Board renders newest guess at top; share grid traditionally reads chronological order
  const chronological = [...guesses].reverse()
  const rows = chronological.map((row) => {
    const formCell =
      row.forms.status === 'exact'
        ? '🟩'
        : row.forms.direction === 'higher'
          ? '🔼'
          : '🔽'

    return [
      statusToEmoji(row.gender.status),
      statusToEmoji(row.kinds.status),
      statusToEmoji(row.regions.status),
      statusToEmoji(row.roles.status),
      formCell,
      statusToEmoji(row.alphabet.status),
    ].join('')
  })

  const scoreLabel = won ? `${guesses.length}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`
  return [`Pony-dle (${headerLabel}) — ${scoreLabel}`, ...rows].join('\n')
}
