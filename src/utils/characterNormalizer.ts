import type { NormalizedCharacter, NormalizedGender, RawCharacter } from '@/types/ponyApi'

const REGION_RULES: ReadonlyArray<{ label: string; patterns: RegExp[] }> = [
  { label: 'Sweet Apple Acres', patterns: [/sweet apple acres/i] },
  { label: 'Ponyville', patterns: [/ponyville/i, /sugarcube corner/i, /carousel boutique/i, /school of friendship/i, /castle of friendship/i, /golden oak/i] },
  { label: 'Canterlot', patterns: [/canterlot/i] },
  { label: 'Cloudsdale', patterns: [/cloudsdale/i] },
  { label: 'Crystal Empire', patterns: [/crystal empire/i] },
  { label: 'Manehattan', patterns: [/manehattan/i] },
  { label: 'Everfree Forest', patterns: [/everfree/i, /castle of the two sisters/i] },
  { label: 'Griffonstone', patterns: [/griffonstone/i] },
  { label: 'Dragon Lands', patterns: [/dragon lands/i] },
  { label: 'Changeling Kingdom', patterns: [/changeling kingdom/i, /changeling hive/i] },
  { label: 'Seaquestria / Mount Aris', patterns: [/seaquestria/i, /mount aris/i, /hippogriffia/i] },
  { label: 'Yakyakistan', patterns: [/yakyakistan/i] },
  { label: 'Appleloosa', patterns: [/appleloosa/i] },
  { label: 'Rock Farm', patterns: [/rock farm/i, /rockville/i] },
  { label: 'Silver Shoals', patterns: [/silver shoals/i] },
  { label: 'Baltimare', patterns: [/baltimare/i] },
  { label: 'Las Pegasus', patterns: [/las pegasus/i] },
  { label: 'Vanhoover', patterns: [/vanhoover/i] },
  { label: 'Fillydelphia', patterns: [/fillydelphia/i] },
  { label: 'Klugetown', patterns: [/klugetown/i] },
  { label: 'Tartarus', patterns: [/tartarus/i] },
  { label: 'Our Town', patterns: [/our town/i] },
  { label: 'Human World', patterns: [/human world/i, /canterlot high/i, /crystal prep/i] },
  { label: 'Maretropolis', patterns: [/maretropolis/i] },
]

const ROLE_RULES: ReadonlyArray<{ label: string; patterns: RegExp[] }> = [
  { label: 'Royalty / Ruler', patterns: [/princess/i, /prince/i, /king/i, /queen/i, /ruler/i, /empress/i, /emperor/i, /leader of/i, /council of friendship/i] },
  { label: 'Educator / Student', patterns: [/teacher/i, /principal/i, /professor/i, /student/i, /school/i, /headmare/i, /headmaster/i, /counselor/i, /mentor/i] },
  { label: 'Wonderbolt / Guard', patterns: [/wonderbolt/i, /guard/i, /captain/i, /commander/i, /cadet/i, /soldier/i] },
  { label: 'Farmer / Nature', patterns: [/farmer/i, /apple/i, /caretaker/i, /gardener/i, /rancher/i, /veterinarian/i, /animal/i] },
  { label: 'Artist / Fashion', patterns: [/fashion/i, /designer/i, /seamstress/i, /dressmaker/i, /artist/i, /painter/i, /sculptor/i, /photographer/i] },
  { label: 'Food / Baker', patterns: [/baker/i, /chef/i, /cook/i, /caterer/i, /party planner/i, /confectioner/i] },
  { label: 'Music / Entertainment', patterns: [/singer/i, /musician/i, /dj/i, /performer/i, /entertainer/i, /dancer/i, /actor/i, /actress/i, /comedian/i, /magician/i] },
  { label: 'Merchant / Business', patterns: [/shopkeeper/i, /owner/i, /sales/i, /merchant/i, /business/i, /tycoon/i, /entrepreneur/i, /vendor/i, /manager/i, /barista/i] },
  { label: 'Scholar / Magic', patterns: [/librarian/i, /wizard/i, /sorcer/i, /archaeologist/i, /scientist/i, /inventor/i, /researcher/i, /author/i, /writer/i, /reporter/i, /journalist/i] },
  { label: 'Cutie Mark Crusader', patterns: [/cutie mark crusader/i] },
  { label: 'Assistant / Companion', patterns: [/assistant/i, /butler/i, /pet/i, /servant/i] },
  { label: 'Antagonist / Thief', patterns: [/villain/i, /thief/i, /pirate/i, /con artist/i, /swindler/i, /smuggler/i, /crime/i] },
]

export function normalizeGender(rawSex?: string): NormalizedGender {
  if (!rawSex) return 'Other'
  const cleaned = rawSex.trim().toLowerCase()
  if (cleaned.startsWith('female')) return 'Female'
  if (cleaned.startsWith('male')) return 'Male'
  return 'Other'
}

export function extractRegions(rawResidence?: string): string[] {
  if (!rawResidence || !rawResidence.trim()) return []
  const matched: string[] = []
  for (const rule of REGION_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(rawResidence))) {
      matched.push(rule.label)
    }
  }
  if (matched.length === 0) {
    return ['Other Region']
  }
  return matched
}

export function extractRoleTags(rawOccupation?: string): string[] {
  if (!rawOccupation || !rawOccupation.trim()) return []
  const matched: string[] = []
  for (const rule of ROLE_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(rawOccupation))) {
      matched.push(rule.label)
    }
  }
  if (matched.length === 0) {
    return ['Citizen / Other']
  }
  return matched
}

export function isDuplicateOrGroupName(name: string): boolean {
  return (
    /\(EG\)/i.test(name) ||
    /\band\b/i.test(name) ||
    /^Cutie Mark Crusaders/i.test(name) ||
    /families$/i.test(name)
  )
}

export function normalizeCharacter(raw: RawCharacter): NormalizedCharacter {
  const name = raw.name.trim()
  const gender = normalizeGender(raw.sex)
  const kinds = Array.isArray(raw.kind) ? raw.kind.filter(Boolean) : []
  const regions = extractRegions(raw.residence)
  const roles = extractRoleTags(raw.occupation)
  const images = Array.isArray(raw.image) ? raw.image.filter(Boolean) : []

  const isPlayable =
    !isDuplicateOrGroupName(name) &&
    images.length > 0 &&
    gender !== 'Other' &&
    kinds.length > 0 &&
    regions.length > 0 &&
    roles.length > 0

  return {
    id: raw.id,
    name,
    alias: raw.alias?.trim() || null,
    url: raw.url,
    gender,
    kinds,
    regions,
    rawResidence: raw.residence?.trim() ?? '',
    roles,
    rawOccupation: raw.occupation?.trim() ?? '',
    images,
    primaryImage: images[0] ?? null,
    formsCount: images.length,
    isPlayable,
  }
}

export function isMainCastCharacter(char: NormalizedCharacter): boolean {
  return char.isPlayable && char.id <= 120
}
