import { describe, expect, it } from 'vitest'
import type { NormalizedCharacter } from '@/types/ponyApi'
import {
  evaluateGuess,
  evaluateNumberMatch,
  evaluateSetMatch,
  formatShareGrid,
  maskCharacterName,
  pickDailyCharacter,
} from '@/utils/guessEngine'

function makeChar(overrides: Partial<NormalizedCharacter>): NormalizedCharacter {
  return {
    id: 1,
    name: 'Test Pony',
    alias: null,
    url: 'https://example.com',
    gender: 'Female',
    kinds: ['Unicorn'],
    regions: ['Ponyville'],
    rawResidence: 'Ponyville',
    roles: ['Scholar / Magic'],
    rawOccupation: 'Librarian',
    images: ['img1.png'],
    primaryImage: 'img1.png',
    formsCount: 1,
    isPlayable: true,
    ...overrides,
  }
}

describe('guessEngine', () => {
  it('evaluates exact, partial, and none set matches', () => {
    expect(evaluateSetMatch(['Alicorn', 'Unicorn'], ['Unicorn', 'Alicorn'])).toBe('exact')
    expect(evaluateSetMatch(['Alicorn', 'Unicorn'], ['Unicorn'])).toBe('partial')
    expect(evaluateSetMatch(['Pegasus'], ['Earth'])).toBe('none')
  })

  it('evaluates numeric form counts with direction hints', () => {
    expect(evaluateNumberMatch(4, 4)).toEqual({
      value: 4,
      status: 'exact',
      direction: 'equal',
    })
    expect(evaluateNumberMatch(2, 6)).toEqual({
      value: 2,
      status: 'none',
      direction: 'higher',
    })
    expect(evaluateNumberMatch(5, 3)).toEqual({
      value: 5,
      status: 'none',
      direction: 'lower',
    })
  })

  it('evaluates full character comparison and generates win/loss share grids', () => {
    const target = makeChar({
      id: 1,
      name: 'Twilight Sparkle',
      kinds: ['Alicorn', 'Unicorn', 'Human'],
      regions: ['Ponyville', 'Canterlot'],
      roles: ['Royalty / Ruler', 'Educator / Student'],
      formsCount: 6,
    })

    const guess = makeChar({
      id: 17,
      name: 'Princess Cadance',
      kinds: ['Alicorn', 'Human', 'Pegasus'],
      regions: ['Crystal Empire'],
      roles: ['Royalty / Ruler'],
      formsCount: 4,
    })

    const evaluation = evaluateGuess(guess, target)
    expect(evaluation.isCorrect).toBe(false)
    expect(evaluation.gender.status).toBe('exact')
    expect(evaluation.kinds.status).toBe('partial')
    expect(evaluation.regions.status).toBe('none')
    expect(evaluation.roles.status).toBe('partial')
    expect(evaluation.forms.direction).toBe('higher')
    expect(evaluation.alphabet).toEqual({
      letter: 'P',
      status: 'none',
      direction: 'after',
    })

    const sameInitial = evaluateGuess(
      makeChar({ id: 99, name: 'Spoiled Rich' }),
      makeChar({ id: 58, name: 'Silver Spoon' }),
    )
    expect(sameInitial.alphabet).toEqual({
      letter: 'S',
      status: 'partial',
      direction: 'before',
    })

    const winShare = formatShareGrid([evaluation], 'Test', true)
    expect(winShare).toContain('1/8')
    expect(winShare).toContain('🟩🟨⬛🟨🔼⬛')

    const lossShare = formatShareGrid([evaluation], 'Test', false)
    expect(lossShare).toContain('X/8')
  })

  it('masks character names keeping initial letters per word', () => {
    expect(maskCharacterName('Twilight Sparkle')).toBe('T_______   S______')
    expect(maskCharacterName('Mr. Shy')).toBe('M_.   S__')
  })

  it('picks a deterministic daily character for a given date', () => {
    const pool = [makeChar({ id: 1 }), makeChar({ id: 2 }), makeChar({ id: 3 })]
    const first = pickDailyCharacter(pool, '2026-12-07', 'main')
    const second = pickDailyCharacter(pool, '2026-12-07', 'main')
    expect(first?.id).toBe(second?.id)
  })
})
