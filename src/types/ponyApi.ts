export interface ApiResponse<T> {
  status: number
  data: T[]
  warning?: string
  error?: string
}

export interface RawCharacter {
  id: number
  name: string
  alias?: string
  url: string
  sex?: string
  residence?: string
  occupation?: string
  kind?: string[]
  image?: string[]
}

export interface RawEpisode {
  id: number
  name: string
  image?: string
  url: string
  season: number
  episode: number
  overall: number
  airdate?: string
  writtenby?: string
  storyboard?: string
  song?: string[]
}

export interface RawSong {
  id: number
  name: string
  video?: string
  length?: string
  url: string
  episode?: string
  musicby?: string
  lyricsby?: string
  keysignature?: string
}

export type NormalizedGender = 'Female' | 'Male' | 'Other'

export interface NormalizedCharacter {
  id: number
  name: string
  alias: string | null
  url: string
  gender: NormalizedGender
  kinds: string[]
  regions: string[]
  rawResidence: string
  roles: string[]
  rawOccupation: string
  images: string[]
  primaryImage: string | null
  formsCount: number
  isPlayable: boolean
}
