<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import CharacterDetailModal from '@/components/CharacterDetailModal.vue'
import { useCodex } from '@/composables/useCodex'
import type { NormalizedCharacter } from '@/types/ponyApi'
import { formatKind, formatRegion } from '@/utils/ukLabels'

type CodexTab = 'characters' | 'episodes' | 'songs'

const { characters, episodes, songs, allKinds, seasons, isLoading, error, loadCodex } = useCodex()

const activeTab = ref<CodexTab>('characters')
const selectedCharacter = ref<NormalizedCharacter | null>(null)

// Characters filters
const charQuery = ref('')
const kindFilter = ref('ALL')
const genderFilter = ref('ALL')
const charPage = ref(1)
const PAGE_SIZE = 24

// Episodes filters
const seasonFilter = ref<number | 'ALL'>('ALL')
const episodeQuery = ref('')

// Songs filters
const songQuery = ref('')

onMounted(() => {
  loadCodex()
})

const filteredCharacters = computed(() => {
  const q = charQuery.value.trim().toLowerCase()
  return characters.value.filter((char) => {
    if (kindFilter.value !== 'ALL' && !char.kinds.includes(kindFilter.value)) return false
    if (genderFilter.value !== 'ALL' && char.gender !== genderFilter.value) return false
    if (!q) return true
    return (
      char.name.toLowerCase().includes(q) ||
      (char.alias && char.alias.toLowerCase().includes(q)) ||
      char.rawResidence.toLowerCase().includes(q) ||
      char.rawOccupation.toLowerCase().includes(q)
    )
  })
})

const totalCharPages = computed(() =>
  Math.max(1, Math.ceil(filteredCharacters.value.length / PAGE_SIZE)),
)

const pagedCharacters = computed(() => {
  const start = (charPage.value - 1) * PAGE_SIZE
  return filteredCharacters.value.slice(start, start + PAGE_SIZE)
})

watch([charQuery, kindFilter, genderFilter], () => {
  charPage.value = 1
})

const filteredEpisodes = computed(() => {
  const q = episodeQuery.value.trim().toLowerCase()
  return episodes.value.filter((ep) => {
    if (seasonFilter.value !== 'ALL' && ep.season !== seasonFilter.value) return false
    if (!q) return true
    return (
      ep.name.toLowerCase().includes(q) ||
      (ep.writtenby && ep.writtenby.toLowerCase().includes(q)) ||
      (ep.song && ep.song.some((s) => s.toLowerCase().includes(q)))
    )
  })
})

const filteredSongs = computed(() => {
  const q = songQuery.value.trim().toLowerCase()
  return songs.value.filter((song) => {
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
  <section class="codex-page">
    <div class="codex-header">
      <div>
        <h1>Кодекс Еквестрії</h1>
        <p class="sub">
          Переглядайте персонажів, епізоди та пісні серіалу напряму з бази <code>ponyapi.net</code>.
        </p>
      </div>

      <div class="tab-bar" role="tablist">
        <button
          type="button"
          class="tab-btn"
          :class="{ 'is-active': activeTab === 'characters' }"
          @click="activeTab = 'characters'"
        >
          Персонажі ({{ characters.length }})
        </button>
        <button
          type="button"
          class="tab-btn"
          :class="{ 'is-active': activeTab === 'episodes' }"
          @click="activeTab = 'episodes'"
        >
          Епізоди ({{ episodes.length }})
        </button>
        <button
          type="button"
          class="tab-btn"
          :class="{ 'is-active': activeTab === 'songs' }"
          @click="activeTab = 'songs'"
        >
          Пісні ({{ songs.length }})
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="state-card">Завантажуємо архіви Еквестрії...</div>
    <div v-else-if="error" class="state-card error">{{ error }}</div>

    <template v-else>
      <!-- Characters Tab -->
      <div v-if="activeTab === 'characters'" class="tab-content">
        <div class="filters-row">
          <input
            v-model="charQuery"
            type="text"
            class="filter-input"
            placeholder="Пошук за ім'ям, місцем проживання або заняттям..."
          />
          <select v-model="kindFilter" class="filter-select" aria-label="Фільтр за видом">
            <option value="ALL">Усі види</option>
            <option v-for="k in allKinds" :key="k" :value="k">{{ formatKind(k) }}</option>
          </select>
          <select v-model="genderFilter" class="filter-select" aria-label="Фільтр за статтю">
            <option value="ALL">Усі статі</option>
            <option value="Female">Жіноча</option>
            <option value="Male">Чоловіча</option>
            <option value="Other">Інша</option>
          </select>
        </div>

        <div class="char-grid">
          <button
            v-for="char in pagedCharacters"
            :key="char.id"
            type="button"
            class="char-card"
            @click="selectedCharacter = char"
          >
            <div class="char-img-wrap">
              <img
                v-if="char.primaryImage"
                :src="char.primaryImage"
                :alt="char.name"
                loading="lazy"
              />
              <span v-else class="no-img">?</span>
            </div>
            <div class="char-body">
              <h3>{{ char.name }}</h3>
              <div class="pill-row">
                <span v-for="k in char.kinds.slice(0, 3)" :key="k" class="pill">
                  {{ formatKind(k) }}
                </span>
              </div>
              <p v-if="char.regions.length > 0" class="region-line">
                📍 {{ char.regions.map(formatRegion).join(', ') }}
              </p>
            </div>
          </button>
        </div>

        <div class="pagination">
          <button
            type="button"
            class="page-btn"
            :disabled="charPage <= 1"
            @click="charPage--"
          >
            ← Назад
          </button>
          <span class="page-info">
            Сторінка {{ charPage }} / {{ totalCharPages }} ({{ filteredCharacters.length }} результатів)
          </span>
          <button
            type="button"
            class="page-btn"
            :disabled="charPage >= totalCharPages"
            @click="charPage++"
          >
            Далі →
          </button>
        </div>
      </div>

      <!-- Episodes Tab -->
      <div v-else-if="activeTab === 'episodes'" class="tab-content">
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

      <!-- Songs Tab -->
      <div v-else class="tab-content">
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

    <CharacterDetailModal :character="selectedCharacter" @close="selectedCharacter = null" />
  </section>
</template>

<style scoped>
.codex-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.codex-header {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 22px;
  padding: 1.4rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.codex-header h1 {
  font-size: 1.6rem;
  font-weight: 800;
}

.sub {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.tab-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  padding: 0.25rem;
  border-radius: 12px;
}

.tab-btn {
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-weight: 700;
  font-size: 0.85rem;
  padding: 0.45rem 0.85rem;
  border-radius: 9px;
  cursor: pointer;
}

.tab-btn.is-active {
  background: var(--surface-card);
  color: var(--accent-primary);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
}

.state-card {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
}

.filters-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 1rem;
}

.filter-input,
.filter-select {
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-primary);
  border-radius: 12px;
  padding: 0.7rem 0.95rem;
  font-size: 0.92rem;
  font-family: inherit;
}

.filter-input {
  flex: 1;
  min-width: 220px;
}

.char-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 0.85rem;
}

.char-card {
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-primary);
  border-radius: 18px;
  padding: 0.85rem;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  transition: transform 0.16s ease, border-color 0.16s ease;
}

.char-card:hover {
  transform: translateY(-3px);
  border-color: var(--accent-primary);
}

.char-img-wrap {
  height: 155px;
  border-radius: 12px;
  background: var(--surface-muted);
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: 0.4rem;
}

.char-img-wrap img {
  max-width: 100%;
  max-height: 145px;
  object-fit: contain;
}

.char-body h3 {
  font-size: 0.98rem;
  font-weight: 800;
  margin-bottom: 0.35rem;
}

.pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.pill {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
}

.pill.accent {
  background: var(--accent-soft);
  color: var(--accent-primary);
  border-color: transparent;
}

.region-line {
  margin-top: 0.45rem;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.pagination {
  margin-top: 1.25rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.85rem;
}

.page-btn {
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-primary);
  border-radius: 10px;
  padding: 0.45rem 0.9rem;
  font-weight: 700;
  cursor: pointer;
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.86rem;
  color: var(--text-secondary);
}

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

.episode-grid,
.song-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 0.9rem;
}

.episode-card,
.song-card {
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

.ep-body,
.song-card {
  padding: 1rem;
  gap: 0.55rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.ep-meta,
.song-top {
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
.ep-writer,
.song-ep {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.ep-body h3,
.song-top h3 {
  font-size: 1rem;
  font-weight: 800;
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
  margin-top: auto;
}
</style>
