<script setup lang="ts">
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import AppNavbar from '@/components/AppNavbar.vue'
import HowToPlayModal from '@/components/HowToPlayModal.vue'
import StatsModal from '@/components/StatsModal.vue'
import { usePonyGame } from '@/composables/usePonyGame'

const { stats, activeStreak, activeModeLabel, resetStats } = usePonyGame()

const showHelp = ref(false)
const showStats = ref(false)
</script>

<template>
  <div class="app-shell">
    <AppNavbar
      :streak="activeStreak.current"
      :streak-label="activeModeLabel"
      @open-help="showHelp = true"
      @open-stats="showStats = true"
    />

    <main class="main-container">
      <RouterView />
    </main>

    <HowToPlayModal v-if="showHelp" @close="showHelp = false" />
    <StatsModal
      v-if="showStats"
      :stats="stats"
      @close="showStats = false"
      @reset="resetStats"
    />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-container {
  width: 100%;
  max-width: 1160px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem 3rem;
  flex: 1;
}
</style>
