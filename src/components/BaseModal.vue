<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    title?: string
    maxWidth?: string
    labelledBy?: string
    zIndex?: number
  }>(),
  {
    title: '',
    maxWidth: '540px',
    labelledBy: 'modal-title',
    zIndex: 50,
  },
)

const emit = defineEmits<{
  close: []
}>()

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div class="modal-backdrop" :style="{ zIndex: props.zIndex }" @click.self="emit('close')">
    <div
      class="modal-card"
      :style="{ maxWidth: props.maxWidth }"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="props.labelledBy"
    >
      <div class="modal-header">
        <slot name="header">
          <h2 :id="props.labelledBy" class="modal-title">{{ props.title }}</h2>
        </slot>
        <button type="button" class="close-btn" aria-label="Закрити" @click="emit('close')">
          ✕
        </button>
      </div>

      <slot />
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(12, 10, 24, 0.62);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--surface-card);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  padding: 1.4rem;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 800;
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
  flex-shrink: 0;
}
</style>
