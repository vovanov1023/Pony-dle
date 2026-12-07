<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RawEpisode } from '@/types/ponyApi'

const props = defineProps<{
  episodes: RawEpisode[]
  seasons: number[]
}>()

const seasonFilter = ref<number | 'ALL'>('ALL')
const episodeQuery = ref('')

const filteredEpisodes = computed(() => {
  const q = episodeQuery.value.trim().toLowerCase()
  return props.episodes.filter((ep) => {
    if (seasonFilter.value !== 'ALL' && ep.season !== seasonFilter.value) return false
    if (!q) return true
    return (
      ep.name.toLowerCase().includes(q) ||
      (ep.writtenby && ep.writtenby.toLowerCase().includes(q)) ||
      (ep.song && ep.song.some((s) => s.toLowerCase().includes(q)))
    )
  })
})
</script>

<template>
  <div>
    <div class="filters-row">
      <input
        v-model="episodeQuery"
        type="text"
        class="filter-input"
        placeholder="Пошук за назвою епізоду, сценаристом або піснею..."
      />
    </div>

    <div class="season-pills">
      <button
        type="button"
        class="season-pill"
        :class="{ 'is-active': seasonFilter === 'ALL' }"
        @click="seasonFilter = 'ALL'"
      >
        Усі сезони
      </button>
      <button
        v-for="s in seasons"
        :key="s"
        type="button"
        class="season-pill"
        :class="{ 'is-active': seasonFilter === s }"
        @click="seasonFilter = s"
      >
        С{{ s }}
      </button>
    </div>

    <div class="episode-grid">
      <article v-for="ep in filteredEpisodes" :key="ep.id" class="episode-card">
        <img v-if="ep.image" :src="ep.image" :alt="ep.name" class="ep-thumb" loading="lazy" />
        <div class="ep-body">
          <div class="ep-meta">
            <span class="ep-code">S{{ String(ep.season).padStart(2, '0') }}E{{ String(ep.episode).padStart(2, '0') }}</span>
            <span v-if="ep.airdate" class="ep-date">{{ ep.airdate }}</span>
          </div>
          <h3>{{ ep.name }}</h3>
          <p v-if="ep.writtenby" class="ep-writer">Сценарист: {{ ep.writtenby }}</p>
          <div v-if="ep.song && ep.song.length > 0" class="pill-row">
            <span v-for="song in ep.song" :key="song" class="pill accent">♪ {{ song }}</span>
          </div>
          <a :href="ep.url" target="_blank" rel="noopener noreferrer" class="ext-link">
            Wiki ↗
          </a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.season-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1rem;
}

.season-pill {
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-secondary);
  border-radius: 999px;
  padding: 0.32rem 0.75rem;
  font-weight: 700;
  font-size: 0.82rem;
  cursor: pointer;
}

.season-pill.is-active {
  background: var(--accent-gradient);
  color: #fff;
  border-color: transparent;
}

.episode-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 0.9rem;
}

.episode-card {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ep-thumb {
  width: 100%;
  height: 155px;
  object-fit: cover;
  background: var(--surface-muted);
}

.ep-body {
  padding: 1rem;
  gap: 0.55rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.ep-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.ep-code {
  font-weight: 800;
  font-size: 0.8rem;
  color: var(--accent-primary);
}

.ep-date,
.ep-writer {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.ep-body h3 {
  font-size: 1rem;
  font-weight: 800;
}

.pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.ext-link {
  text-decoration: none;
  color: var(--accent-primary);
  font-weight: 700;
  font-size: 0.82rem;
  margin-top: auto;
}
</style>
