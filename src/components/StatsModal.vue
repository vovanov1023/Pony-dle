<script setup lang="ts">
import { computed } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import { STREAK_META } from '@/composables/usePonyGame'
import type { GameStats } from '@/types/game'

const props = defineProps<{
  stats: GameStats
}>()

const emit = defineEmits<{
  close: []
  reset: []
}>()

const winRate = computed(() => {
  if (props.stats.gamesPlayed === 0) return 0
  return Math.round((props.stats.gamesWon / props.stats.gamesPlayed) * 100)
})

const distributionRows = computed(() => {
  const entries = Object.entries(props.stats.guessDistribution)
    .map(([tries, count]) => ({ tries: Number(tries), count }))
    .sort((a, b) => a.tries - b.tries)
  const maxCount = Math.max(1, ...entries.map((e) => e.count))
  return entries.map((entry) => ({
    ...entry,
    widthPercent: Math.max(12, Math.round((entry.count / maxCount) * 100)),
  }))
})
</script>

<template>
  <BaseModal title="Статистика гравця" max-width="500px" labelled-by="stats-title" @close="emit('close')">
    <div class="kpi-grid">
      <div class="kpi-box">
        <span class="kpi-val">{{ stats.gamesPlayed }}</span>
        <span class="kpi-label">Зіграно</span>
      </div>
      <div class="kpi-box">
        <span class="kpi-val">{{ stats.gamesWon }}</span>
        <span class="kpi-label">Перемог</span>
      </div>
      <div class="kpi-box">
        <span class="kpi-val">{{ winRate }}%</span>
        <span class="kpi-label">Успішність</span>
      </div>
    </div>

    <div class="section">
      <h3>Серії перемог за режимами</h3>
      <div class="streaks-grid">
        <div v-for="item in STREAK_META" :key="item.key" class="streak-card">
          <span class="streak-mode">{{ item.label }}</span>
          <div class="streak-nums">
            <span>🔥 {{ stats.streaks[item.key].current }}</span>
            <span class="streak-best">Рекорд: {{ stats.streaks[item.key].best }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <h3>Розподіл спроб</h3>
      <p v-if="distributionRows.length === 0" class="empty-msg">
        Виграйте раунд, щоб побачити статистику спроб.
      </p>
      <div v-else class="dist-list">
        <div v-for="row in distributionRows" :key="row.tries" class="dist-row">
          <span class="dist-tries">{{ row.tries }}</span>
          <div class="dist-bar-bg">
            <div class="dist-bar" :style="{ width: `${row.widthPercent}%` }">
              {{ row.count }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-footer">
      <button type="button" class="reset-btn" @click="emit('reset')">Скинути статистику</button>
    </div>
  </BaseModal>
</template>

<style scoped>
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.65rem;
  margin-bottom: 1.15rem;
}

.kpi-box {
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  padding: 0.7rem 0.4rem;
  text-align: center;
  display: flex;
  flex-direction: column;
}

.kpi-val {
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--accent-primary);
}

.kpi-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.section {
  margin-bottom: 1.15rem;
}

.section h3 {
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 0.55rem;
}

.streaks-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.55rem;
}

.streak-card {
  background: var(--surface-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.6rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.streak-mode {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-muted);
}

.streak-nums {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 800;
  font-size: 0.92rem;
}

.streak-best {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.empty-msg {
  font-size: 0.88rem;
  color: var(--text-muted);
}

.dist-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.dist-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.dist-tries {
  width: 1.5rem;
  text-align: right;
  font-weight: 700;
  font-size: 0.85rem;
}

.dist-bar-bg {
  flex: 1;
}

.dist-bar {
  background: var(--accent-gradient);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  text-align: right;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
}

.reset-btn {
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--text-muted);
  border-radius: 10px;
  padding: 0.4rem 0.8rem;
  font-size: 0.82rem;
  cursor: pointer;
}

.reset-btn:hover {
  color: #e5484d;
  border-color: #e5484d;
}
</style>
