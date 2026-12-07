import { describe, expect, it } from 'vitest'
import {
  extractRegions,
  extractRoleTags,
  normalizeCharacter,
  normalizeGender,
} from '@/utils/characterNormalizer'

describe('characterNormalizer', () => {
  it('normalizes gender strings including wiki footnotes', () => {
    expect(normalizeGender('Female')).toBe('Female')
    expect(normalizeGender('Male (Haakim)')).toBe('Male')
    expect(normalizeGender('  female… ')).toBe('Female')
    expect(normalizeGender(undefined)).toBe('Other')
  })

  it('extracts canonical Equestria regions from multiline wiki residence', () => {
    const regions = extractRegions(
      'Canterlot (S1E1, S9E26)\nCastle of Friendship, Ponyville (seasons 5-9)',
    )
    expect(regions).toEqual(['Ponyville', 'Canterlot'])
  })

  it('falls back to Other Region when residence is non-empty but unlisted', () => {
    expect(extractRegions('A remote desert oasis')).toEqual(['Other Region'])
    expect(extractRegions('')).toEqual([])
  })

  it('extracts role tags from occupation descriptions', () => {
    const roles = extractRoleTags(
      'Ruler of Equestria (S9E26)\nFounder/principal of the School of Friendship',
    )
    expect(roles).toContain('Royalty / Ruler')
    expect(roles).toContain('Educator / Student')
  })

  it('marks characters with complete data as playable', () => {
    const playable = normalizeCharacter({
      id: 1,
      name: 'Twilight Sparkle',
      url: 'https://example.com',
      sex: 'Female',
      residence: 'Ponyville',
      occupation: 'Princess',
      kind: ['Alicorn'],
      image: ['https://example.com/twilight.png'],
    })
    expect(playable.isPlayable).toBe(true)
    expect(playable.formsCount).toBe(1)

    const incomplete = normalizeCharacter({
      id: 10,
      name: 'Sweetie Belle',
      url: 'https://example.com',
      sex: 'Female',
      occupation: 'Cutie Mark Crusader',
      kind: ['Unicorn'],
      image: ['https://example.com/sb.png'],
    })
    expect(incomplete.isPlayable).toBe(false)

    const egDuplicate = normalizeCharacter({
      id: 314,
      name: 'Octavia Melody (EG)',
      url: 'https://example.com',
      sex: 'Female',
      residence: 'Human world',
      occupation: 'Student',
      kind: ['Human'],
      image: ['https://example.com/octavia-eg.png'],
    })
    expect(egDuplicate.regions).toEqual(['Human World'])
    expect(egDuplicate.isPlayable).toBe(false)
  })
})
