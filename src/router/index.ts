import { createRouter, createWebHashHistory } from 'vue-router'
import GameView from '@/views/GameView.vue'
import CodexView from '@/views/CodexView.vue'

export const router = createRouter({
  // Hash history works cleanly both locally and on GitHub Pages without 404 fallbacks
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'game',
      component: GameView,
    },
    {
      path: '/codex',
      name: 'codex',
      component: CodexView,
    },
  ],
})
