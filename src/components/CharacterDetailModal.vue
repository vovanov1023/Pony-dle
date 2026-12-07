<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { NormalizedCharacter } from '@/types/ponyApi'
import { formatGender, formatKind } from '@/utils/ukLabels'

const props = defineProps<{
  character: NormalizedCharacter | null
}>()

const emit = defineEmits<{
  close: []
}>()

const activeImageIndex = ref(0)

watch(
  () => props.character?.id,
  () => {
    activeImageIndex.value = 0
  },
)

const activeImage = computed(() => {
  if (!props.character) return null
  return props.character.images[activeImageIndex.value] ?? props.character.primaryImage
})
</script>

<template>
  <div v-if="character" class="modal-backdrop" @click.self="emit('close')">
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="char-detail-title">
      <div class="modal-header">
        <div>
          <h2 id="char-detail-title">{{ character.name }}</h2>
          <p v-if="character.alias" class="alias">{{ character.alias }}</p>
        </div>
        <button type="button" class="close-btn" aria-label="Закрити" @click="emit('close')">✕</button>
      </div>

      <div class="detail-grid">
        <div class="gallery-col">
          <div class="main-img-box">
            <img v-if="activeImage" :src="activeImage" :alt="character.name" class="main-img" />
            <div v-else class="no-img">Немає зображення</div>
          </div>

          <div v-if="character.images.length > 1" class="thumb-strip">
            <button
              v-for="(img, idx) in character.images"
              :key="img"
              type="button"
              class="thumb-btn"
              :class="{ 'is-active': idx === activeImageIndex }"
              @click="activeImageIndex = idx"
            >
              <img :src="img" :alt="`${character.name} образ ${idx + 1}`" />
            </button>
          </div>
        </div>

        <div class="info-col">
          <div class="tag-group">
            <span class="pill">{{ formatGender(character.gender) }}</span>
            <span v-for="k in character.kinds" :key="k" class="pill accent">{{ formatKind(k) }}</span>
          </div>

          <div class="info-block">
            <h4>Місце проживання</h4>
            <p class="multiline">{{ character.rawResidence || 'Невідомо' }}</p>
          </div>

          <div class="info-block">
            <h4>Рід занять</h4>
            <p class="multiline">{{ character.rawOccupation || 'Невідомо' }}</p>
          </div>

          <a :href="character.url" target="_blank" rel="noopener noreferrer" class="wiki-link">
            Відкрити на MLP Fandom Wiki ↗
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(12, 10, 24, 0.65);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 1rem;
  z-index: 60;
}

.modal-card {
  width: 100%;
  max-width: 720px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--surface-card);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  border-radius: 22px;
  padding: 1.5rem;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.1rem;
}

.modal-header h2 {
  font-size: 1.4rem;
  font-weight: 800;
}

.alias {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.close-btn {
  border: none;
  background: var(--surface-muted);
  color: var(--text-primary);
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
}

.detail-grid {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 1.25rem;
}

.main-img-box {
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  height: 250px;
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: 0.5rem;
}

.main-img {
  max-width: 100%;
  max-height: 230px;
  object-fit: contain;
}

.no-img {
  color: var(--text-muted);
}

.thumb-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.6rem;
}

.thumb-btn {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 2px solid var(--border-subtle);
  background: var(--surface-muted);
  padding: 2px;
  cursor: pointer;
  overflow: hidden;
}

.thumb-btn.is-active {
  border-color: var(--accent-primary);
}

.thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  border-radius: 6px;
}

.info-col {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pill {
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  font-size: 0.8rem;
  font-weight: 700;
}

.pill.accent {
  background: var(--accent-soft);
  color: var(--accent-primary);
  border-color: transparent;
}

.info-block h4 {
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin-bottom: 0.2rem;
}

.multiline {
  white-space: pre-line;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.wiki-link {
  margin-top: auto;
  align-self: flex-start;
  text-decoration: none;
  font-weight: 700;
  color: var(--accent-primary);
}

@media (max-width: 640px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
