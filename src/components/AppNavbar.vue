<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useTheme } from '@/composables/useTheme'

defineProps<{
  streak: number
  streakLabel: string
}>()

const emit = defineEmits<{
  openHelp: []
  openStats: []
}>()

const { theme, toggleTheme } = useTheme()
</script>

<template>
  <header class="navbar">
    <div class="navbar-inner">
      <RouterLink to="/" class="brand">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <div class="brand-text">
          <span class="brand-title">Pony-dle</span>
          <span class="brand-sub">Вгадай поні та Кодекс Еквестрії</span>
        </div>
      </RouterLink>

      <nav class="nav-links" aria-label="Головна навігація">
        <RouterLink to="/" class="nav-link" active-class="is-active">
          Pony-dle
        </RouterLink>
        <RouterLink to="/codex" class="nav-link" active-class="is-active">
          Кодекс Еквестрії
        </RouterLink>
      </nav>

      <div class="nav-actions">
        <span
          v-if="streak > 0"
          class="streak-pill"
          :title="`Поточна серія (${streakLabel})`"
        >
          🔥 {{ streak }}
        </span>
        <button
          type="button"
          class="icon-btn"
          title="Статистика"
          aria-label="Статистика"
          @click="emit('openStats')"
        >
          📊
        </button>
        <button
          type="button"
          class="icon-btn"
          title="Як грати"
          aria-label="Як грати"
          @click="emit('openHelp')"
        >
          ?
        </button>
        <button
          type="button"
          class="theme-btn"
          :title="theme === 'celestia' ? 'Перемкнути на Луну (темна)' : 'Перемкнути на Селестію (світла)'"
          @click="toggleTheme"
        >
          <span>{{ theme === 'celestia' ? '☀️' : '🌙' }}</span>
          <span class="theme-label">{{ theme === 'celestia' ? 'Селестія' : 'Луна' }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--surface-glass);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
}

.navbar-inner {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  text-decoration: none;
  color: var(--text-primary);
}

.brand-mark {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 1.2rem;
  background: var(--accent-gradient);
  color: #fff;
  box-shadow: 0 4px 14px var(--accent-glow);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-title {
  font-weight: 800;
  font-size: 1.1rem;
  letter-spacing: -0.02em;
}

.brand-sub {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--surface-muted);
  padding: 0.25rem;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
}

.nav-link {
  text-decoration: none;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.9rem;
  padding: 0.4rem 0.9rem;
  border-radius: 9px;
  transition: all 0.2s ease;
}

.nav-link:hover {
  color: var(--text-primary);
}

.nav-link.is-active {
  background: var(--surface-card);
  color: var(--accent-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.streak-pill {
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-primary);
  font-weight: 700;
  font-size: 0.85rem;
}

.icon-btn,
.theme-btn {
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-primary);
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.icon-btn {
  width: 2.2rem;
  height: 2.2rem;
  display: grid;
  place-items: center;
  font-size: 0.95rem;
}

.theme-btn {
  height: 2.2rem;
  padding: 0 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
}

.icon-btn:hover,
.theme-btn:hover {
  border-color: var(--accent-primary);
  transform: translateY(-1px);
}

@media (max-width: 640px) {
  .brand-sub,
  .theme-label {
    display: none;
  }
}
</style>
