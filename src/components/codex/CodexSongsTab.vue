<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RawSong } from '@/types/ponyApi'

const props = defineProps<{
  songs: RawSong[]
}>()

const songQuery = ref('')

const filteredSongs = computed(() => {
  const q = songQuery.value.trim().toLowerCase()
  return props.songs.filter((song) => {
    if (!q) return true
    return (
      song.name.toLowerCase().includes(q) ||
      (song.episode && song.episode.toLowerCase().includes(q)) ||
      (song.musicby && song.musicby.toLowerCase().includes(q)) ||
      (song.keysignature && song.keysignature.toLowerCase().includes(q))
    )
  })
})
</script>

<template>
  <div>
    <div class="filters-row">
      <input
        v-model="songQuery"
        type="text"
        class="filter-input"
        placeholder="Пошук за назвою пісні, епізодом, композитором або тональністю..."
      />
    </div>

    <div class="song-grid">
      <article v-for="song in filteredSongs" :key="song.id" class="song-card">
        <div class="song-top">
          <h3>{{ song.name }}</h3>
          <span v-if="song.length" class="pill">{{ song.length }}</span>
        </div>
        <p v-if="song.episode" class="song-ep">Епізод: {{ song.episode }}</p>
        <div class="pill-row">
          <span v-if="song.keysignature" class="pill accent">🎼 {{ song.keysignature }}</span>
          <span v-if="song.musicby" class="pill">Музика: {{ song.musicby.split('\n')[0] }}</span>
        </div>
        <div class="song-links">
          <a
            v-if="song.video"
            :href="song.video"
            target="_blank"
            rel="noopener noreferrer"
            class="yt-btn"
          >
            ▶ Дивитись на YouTube
          </a>
          <a :href="song.url" target="_blank" rel="noopener noreferrer" class="ext-link">
            Wiki ↗
          </a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.song-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 0.9rem;
}

.song-card {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  padding: 1rem;
  gap: 0.55rem;
  display: flex;
  flex-direction: column;
}

.song-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.song-top h3 {
  font-size: 1rem;
  font-weight: 800;
}

.song-ep {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.song-links {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.35rem;
}

.yt-btn {
  text-decoration: none;
  background: #e11d48;
  color: #fff;
  font-weight: 700;
  font-size: 0.8rem;
  padding: 0.38rem 0.7rem;
  border-radius: 9px;
}

.ext-link {
  text-decoration: none;
  color: var(--accent-primary);
  font-weight: 700;
  font-size: 0.82rem;
}
</style>
