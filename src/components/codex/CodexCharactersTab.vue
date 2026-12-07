<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { NormalizedCharacter } from '@/types/ponyApi'
import { formatKind, formatRegion } from '@/utils/ukLabels'

const props = defineProps<{
  characters: NormalizedCharacter[]
  allKinds: string[]
}>()

const emit = defineEmits<{
  selectCharacter: [character: NormalizedCharacter]
}>()

const charQuery = ref('')
const kindFilter = ref('ALL')
const genderFilter = ref('ALL')
const charPage = ref(1)
const PAGE_SIZE = 24

const filteredCharacters = computed(() => {
  const q = charQuery.value.trim().toLowerCase()
  return props.characters.filter((char) => {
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
</script>

<template>
  <div>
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
        @click="emit('selectCharacter', char)"
      >
        <div class="char-img-wrap">
          <img v-if="char.primaryImage" :src="char.primaryImage" :alt="char.name" loading="lazy" />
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
      <button type="button" class="page-btn" :disabled="charPage <= 1" @click="charPage--">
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
</template>

<style scoped>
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
</style>
