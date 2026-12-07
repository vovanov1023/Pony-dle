import type { NormalizedGender } from '@/types/ponyApi'

const GENDER_UK: Record<NormalizedGender, string> = {
  Female: 'Жіноча',
  Male: 'Чоловіча',
  Other: 'Інша',
}

const KIND_UK: Record<string, string> = {
  Earth: 'Земний поні',
  Pegasus: 'Пегас',
  Unicorn: 'Єдиноріг',
  Alicorn: 'Алікорн',
  Human: 'Людина',
  Crystal: 'Кристальний',
  Griffon: 'Грифон',
  Seapony: 'Морський поні',
  Hippogriff: 'Гіпогриф',
  Dragon: 'Дракон',
  Changeling: 'Перевертень',
  Siren: 'Сирена',
  Rock: 'Камінь',
  Dog: 'Пес',
  Yak: 'Як',
  Breezie: 'Брізі',
  Draconequus: 'Драконеквус',
  Zebra: 'Зебра',
  Donkey: 'Віслюк',
  Mule: 'Мул',
  Buffalo: 'Бізон',
  Cat: 'Кіт',
  Kirin: 'Кірін',
  Phoenix: 'Фенікс',
  Bat: 'Кажан',
}

const REGION_UK: Record<string, string> = {
  'Sweet Apple Acres': 'Яблунева Алея',
  Ponyville: 'Понівілль',
  Canterlot: 'Кантерлот',
  Cloudsdale: 'Клаудсдейл',
  'Crystal Empire': 'Кристальна Імперія',
  Manehattan: 'Мейнгеттен',
  'Everfree Forest': 'Вічнозелений ліс',
  Griffonstone: 'Грифонстоун',
  'Dragon Lands': 'Землі Драконів',
  'Changeling Kingdom': 'Королівство Перевертнів',
  'Seaquestria / Mount Aris': 'Сіквестрія / Гора Аріс',
  Yakyakistan: 'Як-Якістан',
  Appleloosa: 'Еплуза',
  'Rock Farm': 'Кам’яна ферма',
  'Silver Shoals': 'Срібні Мілини',
  Baltimare: 'Балтімер',
  'Las Pegasus': 'Лас-Пегас',
  Vanhoover: 'Ванхувер',
  Fillydelphia: 'Філлідельфія',
  Klugetown: 'Клуджтаун',
  Tartarus: 'Тартар',
  'Our Town': 'Наше Містечко',
  'Human World': 'Людський світ',
  Maretropolis: 'Метрополіс',
  'Other Region': 'Інший регіон',
}

const ROLE_UK: Record<string, string> = {
  'Royalty / Ruler': 'Правитель / Знать',
  'Educator / Student': 'Освітянин / Учень',
  'Wonderbolt / Guard': 'Вандерболт / Варта',
  'Farmer / Nature': 'Фермер / Природа',
  'Artist / Fashion': 'Митець / Мода',
  'Food / Baker': 'Кухар / Кондитер',
  'Music / Entertainment': 'Музика / Сцена',
  'Merchant / Business': 'Торговець / Бізнес',
  'Scholar / Magic': 'Вчений / Магія',
  'Cutie Mark Crusader': 'Шукачі відзнак',
  'Assistant / Companion': 'Помічник / Компаньйон',
  'Antagonist / Thief': 'Антагоніст / Крадій',
  'Citizen / Other': 'Мешканець / Інше',
}

export function formatGender(gender: NormalizedGender): string {
  return GENDER_UK[gender] ?? gender
}

export function formatKind(kind: string): string {
  return KIND_UK[kind] ?? kind
}

export function formatRegion(region: string): string {
  return REGION_UK[region] ?? region
}

export function formatRole(role: string): string {
  return ROLE_UK[role] ?? role
}

export function pluralizeWordsUk(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'слово'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'слова'
  return 'слів'
}
