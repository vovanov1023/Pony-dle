import type { ApiResponse, RawCharacter, RawEpisode, RawSong } from '@/types/ponyApi'

const BASE_URL = 'https://ponyapi.net/v1'

let charactersPromise: Promise<RawCharacter[]> | null = null
let episodesPromise: Promise<RawEpisode[]> | null = null
let songsPromise: Promise<RawSong[]> | null = null

async function fetchCollection<T>(endpoint: string): Promise<T[]> {
  const response = await fetch(`${BASE_URL}${endpoint}?limit=1000`)
  if (!response.ok) {
    throw new Error(`Pony API returned HTTP ${response.status} for ${endpoint}`)
  }
  const payload = (await response.json()) as ApiResponse<T>
  if (payload.error) {
    throw new Error(payload.error)
  }
  return Array.isArray(payload.data) ? payload.data : []
}

export function fetchAllCharacters(): Promise<RawCharacter[]> {
  if (!charactersPromise) {
    charactersPromise = fetchCollection<RawCharacter>('/character/all').catch((err) => {
      charactersPromise = null
      throw err
    })
  }
  return charactersPromise
}

export function fetchAllEpisodes(): Promise<RawEpisode[]> {
  if (!episodesPromise) {
    episodesPromise = fetchCollection<RawEpisode>('/episode/all').catch((err) => {
      episodesPromise = null
      throw err
    })
  }
  return episodesPromise
}

export function fetchAllSongs(): Promise<RawSong[]> {
  if (!songsPromise) {
    songsPromise = fetchCollection<RawSong>('/song/all').catch((err) => {
      songsPromise = null
      throw err
    })
  }
  return songsPromise
}
