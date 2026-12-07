<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import CharacterDetailModal from '@/components/CharacterDetailModal.vue'
import GuessBoard from '@/components/GuessBoard.vue'
import GuessSearch from '@/components/GuessSearch.vue'
import { usePonyGame } from '@/composables/usePonyGame'
import type { NormalizedCharacter } from '@/types/ponyApi'
import { maskCharacterName } from '@/utils/guessEngine'
import { pluralizeWordsUk } from '@/utils/ukLabels'

const {
  isLoading,
  loadError,
  gameMode,
  poolMode,
  target,
  guesses,
  won,
  lost,
  isRoundOver,
  attemptsCount,
  attemptsLeft,
  maxAttempts,
  availableOptions,
  playableMainCount,
  playableAllCount,
  activeStreak,
  activeModeLabel,
  showRoleHint,
  showNameHint,
  canUnlockRoleHint,
  canUnlockNameHint,
  initGame,
  startRound,
  submitGuess,
  submitRandomGuess,
  giveUp,
  setGameMode,
  setPoolMode,
  getShareText,
} = usePonyGame()

const inspectedCharacter = ref<NormalizedCharacter | null>(null)
const copiedShare = ref(false)

onMounted(() => {
  initGame()
})

const roleHintText = computed(() => {
  if (!target.value) return ''
  const firstLine = target.value.rawOccupation.split('\n')[0] ?? target.value.roles.join(', ')
  const aliasPart = target.value.alias ? ` · Псевдонім: ${target.value.alias}` : ''
  return `Рід занять: ${firstLine}${aliasPart}`
})

const nameHintText = computed(() => {
  if (!target.value) return null
  const firstRes = target.value.rawResidence.split('\n')[0] ?? target.value.regions.join(', ')
  const pattern = maskCharacterName(target.value.name)
  const wordCount = target.value.name.trim().split(/\s+/).length
  return {
    residence: firstRes,
    pattern,
    wordCount,
  }
})

const resultTitle = computed(() => {
  if (won.value) return 'Перемога!'
  if (lost.value) return 'Спроби вичерпано'
  return 'Відповідь відкрито'
})

async function copyShare() {
  try {
    await navigator.clipboard.writeText(getShareText())
    copiedShare.value = true
    window.setTimeout(() => {
      copiedShare.value = false
    }, 2000)
  } catch {
    copiedShare.value = false
  }
}
</script>

<template>
  <section class="game-page">
    <div class="hero-card">
      <div class="hero-top">
        <div>
          <h1 class="hero-title">Вгадай сьогоднішнього поні</h1>
          <p class="hero-sub">
            У вас є <strong>{{ maxAttempts }} спроб</strong>, щоб порівняти стать, вид, регіони,
            ролі та кількість образів з <code>ponyapi.net</code>.
          </p>
        </div>

        <div class="controls-col">
          <div class="controls-bar">
            <div class="segmented" role="group" aria-label="Режим гри">
              <button
                type="button"
                class="seg-btn"
                :class="{ 'is-active': gameMode === 'daily' }"
                @click="setGameMode('daily')"
              >
                📅 Щоденний
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="{ 'is-active': gameMode === 'endless' }"
                @click="setGameMode('endless')"
              >
                ♾️ Нескінченний
              </button>
            </div>

            <div class="segmented" role="group" aria-label="Набір персонажів">
              <button
                type="button"
                class="seg-btn"
                :class="{ 'is-active': poolMode === 'main' }"
                @click="setPoolMode('main')"
              >
                Головні ({{ playableMainCount }})
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="{ 'is-active': poolMode === 'all' }"
                @click="setPoolMode('all')"
              >
                Усі ({{ playableAllCount }})
              </button>
            </div>
          </div>

          <div class="mode-streak-bar">
            <span class="mode-streak-item">
              🔥 Серія (<strong>{{ activeModeLabel }}</strong>):
              <strong class="streak-num">{{ activeStreak.current }}</strong>
            </span>
            <span class="streak-divider">·</span>
            <span class="mode-streak-item">
              🏆 Рекорд: <strong>{{ activeStreak.best }}</strong>
            </span>
          </div>
        </div>
      </div>

      <div v-if="isLoading" class="state-box">
        <div class="spinner" />
        <p>Завантажуємо персонажів з Еквестрії...</p>
      </div>

      <div v-else-if="loadError" class="state-box error">
        <p>{{ loadError }}</p>
        <button type="button" class="primary-btn" @click="initGame">Спробувати ще раз</button>
      </div>

      <template v-else>
        <GuessSearch
          :options="availableOptions"
          :disabled="isRoundOver"
          @select="submitGuess"
          @random="submitRandomGuess"
        />

        <div class="hints-bar">
          <button
            type="button"
            class="hint-btn"
            :disabled="!canUnlockRoleHint"
            @click="showRoleHint = !showRoleHint"
          >
            💡 Підказка ролі
            <span v-if="!canUnlockRoleHint" class="lock-note">(ще {{ 3 - attemptsCount }})</span>
          </button>

          <button
            type="button"
            class="hint-btn"
            :disabled="!canUnlockNameHint"
            @click="showNameHint = !showNameHint"
          >
            🏡 Проживання та ім'я
            <span v-if="!canUnlockNameHint" class="lock-note">(ще {{ 5 - attemptsCount }})</span>
          </button>

          <button
            v-if="attemptsCount > 0 && !isRoundOver"
            type="button"
            class="hint-btn giveup-btn"
            @click="giveUp"
          >
            🏳️ Показати відповідь
          </button>

          <span
            class="attempt-counter"
            :class="{ 'is-low': !isRoundOver && attemptsLeft <= 2 }"
          >
            Спроби: {{ attemptsCount }} / {{ maxAttempts }}
          </span>
        </div>

        <div v-if="(showRoleHint || showNameHint) && target" class="clues-panel">
          <p v-if="showRoleHint && canUnlockRoleHint" class="clue-text">
            {{ roleHintText }}
          </p>
          <div v-if="showNameHint && canUnlockNameHint && nameHintText" class="name-clue">
            <p class="clue-text">
              <strong>Проживання:</strong> {{ nameHintText.residence }}
            </p>
            <p class="pattern-box">
              <span class="pattern-label">
                Ім'я ({{ nameHintText.wordCount }} {{ pluralizeWordsUk(nameHintText.wordCount) }}):
              </span>
              <code class="pattern-code">{{ nameHintText.pattern }}</code>
            </p>
          </div>
        </div>
      </template>
    </div>

    <div
      v-if="isRoundOver && target"
      class="result-banner"
      :class="{ 'is-win': won, 'is-loss': !won }"
    >
      <img
        v-if="target.primaryImage"
        :src="target.primaryImage"
        :alt="target.name"
        class="result-avatar"
        referrerpolicy="no-referrer"
      />
      <div class="result-info">
        <span class="result-badge">{{ resultTitle }}</span>
        <h2>{{ target.name }}</h2>
        <p v-if="won">
          Вгадано з <strong>{{ attemptsCount }} / {{ maxAttempts }}</strong> спроб!
        </p>
        <p v-else-if="lost">
          Усі спроби використано ({{ maxAttempts }} / {{ maxAttempts }}). Серію для режиму «{{ activeModeLabel }}» скинуто.
        </p>
        <p v-else>Пощастить наступного разу — перегляньте профіль персонажа у Кодексі!</p>
      </div>
      <div class="result-actions">
        <button type="button" class="secondary-btn" @click="inspectedCharacter = target">
          Картка персонажа
        </button>
        <button type="button" class="secondary-btn" @click="copyShare">
          {{ copiedShare ? '✓ Скопійовано!' : '📋 Поділитися' }}
        </button>
        <button
          v-if="gameMode === 'endless'"
          type="button"
          class="primary-btn"
          @click="startRound({ avoidTargetId: target.id })"
        >
          Наступний поні →
        </button>
        <button
          v-else
          type="button"
          class="primary-btn"
          @click="setGameMode('endless')"
        >
          Нескінченний режим →
        </button>
      </div>
    </div>

    <GuessBoard :guesses="guesses" @inspect-character="inspectedCharacter = $event" />

    <CharacterDetailModal :character="inspectedCharacter" @close="inspectedCharacter = null" />
  </section>
</template>

<style scoped>
.game-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.hero-card {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 22px;
  padding: 1.5rem;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.06);
}

.hero-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}

.hero-title {
  font-size: 1.65rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.hero-sub {
  color: var(--text-secondary);
  font-size: 0.92rem;
  margin-top: 0.2rem;
}

.controls-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.controls-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.mode-streak-bar {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.streak-num {
  color: var(--accent-primary);
}

.streak-divider {
  opacity: 0.5;
}

.segmented {
  display: inline-flex;
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.22rem;
  gap: 0.2rem;
}

.seg-btn {
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-weight: 700;
  font-size: 0.82rem;
  padding: 0.4rem 0.75rem;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.seg-btn.is-active {
  background: var(--surface-card);
  color: var(--accent-primary);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.state-box {
  padding: 2rem 1rem;
  text-align: center;
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.spinner {
  width: 34px;
  height: 34px;
  border: 3px solid var(--border-subtle);
  border-top-color: var(--accent-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.hints-bar {
  max-width: 720px;
  margin: 0.95rem auto 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.hint-btn {
  border: 1px solid var(--border-subtle);
  background: var(--surface-muted);
  color: var(--text-primary);
  border-radius: 10px;
  padding: 0.42rem 0.75rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.hint-btn:hover:not(:disabled) {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.hint-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.lock-note {
  font-weight: 500;
  color: var(--text-muted);
}

.giveup-btn:hover:not(:disabled) {
  border-color: #e5484d;
  color: #e5484d;
}

.attempt-counter {
  margin-left: auto;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-muted);
}

.attempt-counter.is-low {
  color: #e5484d;
}

.clues-panel {
  max-width: 720px;
  margin: 0.85rem auto 0;
  padding: 0.95rem 1.1rem;
  border-radius: 14px;
  background: var(--surface-muted);
  border: 1px dashed var(--border-subtle);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.clue-text {
  font-size: 0.9rem;
  color: var(--text-primary);
  text-align: center;
}

.name-clue {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
}

.pattern-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-size: 0.88rem;
}

.pattern-label {
  color: var(--text-secondary);
  font-weight: 600;
}

.pattern-code {
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  padding: 0.25rem 0.65rem;
}

.result-banner {
  background: var(--surface-card);
  border: 2px solid var(--border-subtle);
  border-radius: 20px;
  padding: 1.2rem 1.4rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.result-banner.is-win {
  border-color: #22a06b;
  box-shadow: 0 10px 28px rgba(34, 160, 107, 0.16);
}

.result-banner.is-loss {
  border-color: #e5484d;
  box-shadow: 0 10px 28px rgba(229, 72, 77, 0.14);
}

.result-avatar {
  width: 72px;
  height: 72px;
  border-radius: 16px;
  object-fit: cover;
  object-position: top center;
  background: var(--surface-muted);
}

.result-info {
  flex: 1;
  min-width: 180px;
}

.result-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--accent-primary);
}

.result-banner.is-loss .result-badge {
  color: #e5484d;
}

.result-info h2 {
  font-size: 1.3rem;
  font-weight: 800;
}

.result-info p {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.result-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.primary-btn,
.secondary-btn {
  border-radius: 12px;
  padding: 0.6rem 1rem;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  border: none;
}

.primary-btn {
  background: var(--accent-gradient);
  color: #fff;
}

.secondary-btn {
  background: var(--surface-muted);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
}

@media (max-width: 760px) {
  .controls-col {
    align-items: flex-start;
  }
}
</style>
