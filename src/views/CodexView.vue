<script setup lang="ts">
import { onMounted, ref } from 'vue'
import CharacterDetailModal from '@/components/CharacterDetailModal.vue'
import CodexCharactersTab from '@/components/codex/CodexCharactersTab.vue'
import CodexEpisodesTab from '@/components/codex/CodexEpisodesTab.vue'
import CodexSongsTab from '@/components/codex/CodexSongsTab.vue'
import { useCodex } from '@/composables/useCodex'
import type { NormalizedCharacter } from '@/types/ponyApi'

type CodexTab = 'characters' | 'episodes' | 'songs'

const { characters, episodes, songs, allKinds, seasons, isLoading, error, loadCodex } = useCodex()

const activeTab = ref<CodexTab>('characters')
const selectedCharacter = ref<NormalizedCharacter | null>(null)

onMounted(() => {
  loadCodex()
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

      <div class="segmented" role="tablist">
        <button
          type="button"
          class="seg-btn"
          :class="{ 'is-active': activeTab === 'characters' }"
          @click="activeTab = 'characters'"
        >
          Персонажі ({{ characters.length }})
        </button>
        <button
          type="button"
          class="seg-btn"
          :class="{ 'is-active': activeTab === 'episodes' }"
          @click="activeTab = 'episodes'"
        >
          Епізоди ({{ episodes.length }})
        </button>
        <button
          type="button"
          class="seg-btn"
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
      <CodexCharactersTab
        v-if="activeTab === 'characters'"
        :characters="characters"
        :all-kinds="allKinds"
        @select-character="selectedCharacter = $event"
      />
      <CodexEpisodesTab
        v-else-if="activeTab === 'episodes'"
        :episodes="episodes"
        :seasons="seasons"
      />
      <CodexSongsTab v-else :songs="songs" />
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

.state-card {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
}
</style>
