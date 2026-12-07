import { computed, ref } from 'vue'
import { fetchAllCharacters, fetchAllEpisodes, fetchAllSongs } from '@/services/ponyApi'
import type { NormalizedCharacter, RawEpisode, RawSong } from '@/types/ponyApi'
import { normalizeCharacter } from '@/utils/characterNormalizer'

export function useCodex() {
  const characters = ref<NormalizedCharacter[]>([])
  const episodes = ref<RawEpisode[]>([])
  const songs = ref<RawSong[]>([])

  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const loaded = ref(false)

  async function loadCodex() {
    if (loaded.value) return
    isLoading.value = true
    error.value = null
    try {
      const [rawChars, rawEps, rawSongs] = await Promise.all([
        fetchAllCharacters(),
        fetchAllEpisodes(),
        fetchAllSongs(),
      ])
      characters.value = rawChars.map(normalizeCharacter)
      episodes.value = rawEps
      songs.value = rawSongs
      loaded.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Не вдалося завантажити дані Кодексу'
    } finally {
      isLoading.value = false
    }
  }

  const allKinds = computed(() => {
    const set = new Set<string>()
    for (const c of characters.value) {
      for (const k of c.kinds) set.add(k)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  })

  const seasons = computed(() => {
    const set = new Set<number>()
    for (const ep of episodes.value) {
      if (typeof ep.season === 'number') set.add(ep.season)
    }
    return Array.from(set).sort((a, b) => a - b)
  })

  return {
    characters,
    episodes,
    songs,
    allKinds,
    seasons,
    isLoading,
    error,
    loadCodex,
  }
}
