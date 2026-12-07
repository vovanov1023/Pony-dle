<script setup lang="ts">
import type { GuessEvaluation } from '@/types/game'
import type { NormalizedCharacter, NormalizedGender } from '@/types/ponyApi'
import { formatGender, formatKind, formatRegion, formatRole } from '@/utils/ukLabels'

defineProps<{
  guesses: GuessEvaluation[]
}>()

const emit = defineEmits<{
  inspectCharacter: [character: NormalizedCharacter]
}>()
</script>

<template>
  <div v-if="guesses.length > 0" class="board-wrap">
    <div class="board-scroll">
      <div class="board-grid header-row">
        <div class="col-head">Персонаж</div>
        <div class="col-head">Стать</div>
        <div class="col-head">Вид / Раса</div>
        <div class="col-head">Регіони</div>
        <div class="col-head">Ролі</div>
        <div class="col-head" title="Кількість окремих образів персонажа на MLP Wiki">Образи (Wiki)</div>
        <div class="col-head" title="Перша літера та позиція імені за алфавітом (A–Z)">Алфавіт</div>
      </div>

      <div
        v-for="row in guesses"
        :key="row.character.id"
        class="board-grid guess-row"
        :class="{ 'is-winner': row.isCorrect }"
      >
        <button
          type="button"
          class="cell char-cell"
          :class="row.isCorrect ? 'status-exact' : 'status-neutral'"
          title="Натисніть, щоб відкрити картку персонажа"
          @click="emit('inspectCharacter', row.character)"
        >
          <img
            v-if="row.character.primaryImage"
            :src="row.character.primaryImage"
            :alt="row.character.name"
            class="char-thumb"
          />
          <span class="char-name">{{ row.character.name }}</span>
        </button>

        <div class="cell flip-cell" :class="`status-${row.gender.status}`" style="--delay: 0.06s">
          <span class="cell-value">{{ formatGender(row.gender.value as NormalizedGender) }}</span>
        </div>

        <div class="cell flip-cell" :class="`status-${row.kinds.status}`" style="--delay: 0.14s">
          <div class="pill-list">
            <span v-for="kind in row.kinds.values" :key="kind" class="mini-pill">
              {{ formatKind(kind) }}
            </span>
          </div>
        </div>

        <div class="cell flip-cell" :class="`status-${row.regions.status}`" style="--delay: 0.22s">
          <div class="pill-list">
            <span v-for="region in row.regions.values" :key="region" class="mini-pill">
              {{ formatRegion(region) }}
            </span>
          </div>
        </div>

        <div class="cell flip-cell" :class="`status-${row.roles.status}`" style="--delay: 0.30s">
          <div class="pill-list">
            <span v-for="role in row.roles.values" :key="role" class="mini-pill">
              {{ formatRole(role) }}
            </span>
          </div>
        </div>

        <div class="cell flip-cell number-cell" :class="`status-${row.forms.status}`" style="--delay: 0.38s">
          <span class="big-num">{{ row.forms.value }}</span>
          <span v-if="row.forms.direction === 'higher'" class="dir-arrow" title="У загаданого більше образів">
            ↑ Більше
          </span>
          <span v-else-if="row.forms.direction === 'lower'" class="dir-arrow" title="У загаданого менше образів">
            ↓ Менше
          </span>
          <span v-else class="dir-arrow">✓</span>
        </div>

        <div class="cell flip-cell number-cell" :class="`status-${row.alphabet.status}`" style="--delay: 0.46s">
          <span class="big-num">{{ row.alphabet.letter }}</span>
          <span v-if="row.alphabet.direction === 'after'" class="dir-arrow" title="Загадане ім'я далі за алфавітом (A→Z)">
            ↑ Далі
          </span>
          <span v-else-if="row.alphabet.direction === 'before'" class="dir-arrow" title="Загадане ім'я раніше за алфавітом (Z→A)">
            ↓ Раніше
          </span>
          <span v-else class="dir-arrow">✓</span>
        </div>
      </div>
    </div>

    <div class="legend">
      <span class="legend-item"><i class="swatch exact" /> Точний збіг</span>
      <span class="legend-item"><i class="swatch partial" /> Частковий збіг (або та сама 1-ша літера)</span>
      <span class="legend-item"><i class="swatch none" /> Немає збігу</span>
      <span class="legend-item">↑ / ↓ Більше або менше (форми / алфавіт A–Z)</span>
    </div>
  </div>
</template>

<style scoped>
.board-wrap {
  width: 100%;
  margin-top: 1.5rem;
}

.board-scroll {
  overflow-x: auto;
  padding-bottom: 0.5rem;
}

.board-grid {
  display: grid;
  grid-template-columns: minmax(140px, 1.25fr) minmax(82px, 0.72fr) repeat(3, minmax(125px, 1.1fr)) minmax(85px, 0.78fr) minmax(85px, 0.78fr);
  gap: 0.55rem;
  min-width: 820px;
}

.header-row {
  margin-bottom: 0.5rem;
}

.col-head {
  text-align: center;
  font-size: 0.78rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  padding: 0.35rem;
  border-bottom: 2px solid var(--border-subtle);
}

.guess-row {
  margin-bottom: 0.55rem;
}

.cell {
  min-height: 82px;
  border-radius: 14px;
  padding: 0.55rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 0.85rem;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.char-cell {
  cursor: pointer;
  color: var(--text-primary);
  gap: 0.35rem;
  transition: transform 0.15s ease;
}

.char-cell:hover {
  transform: translateY(-2px);
}

.char-cell.status-exact {
  color: #ffffff;
}

.char-thumb {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  object-fit: cover;
  object-position: top center;
  background: rgba(255, 255, 255, 0.25);
}

.char-name {
  font-size: 0.8rem;
  line-height: 1.15;
}

.flip-cell {
  color: #ffffff;
  animation: cardFlipIn 0.42s ease backwards;
  animation-delay: var(--delay, 0s);
}

.status-neutral {
  background: var(--surface-card);
  border-color: var(--border-subtle);
}

.status-exact {
  background: linear-gradient(145deg, #22a06b, #1a7f54);
}

.status-partial {
  background: linear-gradient(145deg, #d99b26, #b7791f);
}

.status-none {
  background: linear-gradient(145deg, #5d6475, #474d5b);
}

.pill-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.28rem;
}

.mini-pill {
  background: rgba(0, 0, 0, 0.2);
  padding: 0.18rem 0.45rem;
  border-radius: 999px;
  font-size: 0.74rem;
  line-height: 1.2;
}

.number-cell {
  gap: 0.15rem;
}

.big-num {
  font-size: 1.3rem;
  font-weight: 800;
  line-height: 1;
}

.dir-arrow {
  font-size: 0.75rem;
  opacity: 0.92;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.1rem;
  margin-top: 0.85rem;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.swatch {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  display: inline-block;
}

.swatch.exact {
  background: #22a06b;
}

.swatch.partial {
  background: #d99b26;
}

.swatch.none {
  background: #5d6475;
}

@keyframes cardFlipIn {
  from {
    opacity: 0;
    transform: rotateX(75deg) scale(0.95);
  }
  to {
    opacity: 1;
    transform: rotateX(0deg) scale(1);
  }
}
</style>
