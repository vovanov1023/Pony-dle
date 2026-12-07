<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { NormalizedCharacter } from '@/types/ponyApi'
import { formatKind, formatRegion } from '@/utils/ukLabels'

const props = defineProps<{
  options: NormalizedCharacter[]
  disabled: boolean
}>()

const emit = defineEmits<{
  select: [character: NormalizedCharacter]
  random: []
}>()

const query = ref('')
const isOpen = ref(false)
const highlightedIndex = ref(0)

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = q
    ? props.options.filter(
        (char) =>
          char.name.toLowerCase().includes(q) ||
          (char.alias && char.alias.toLowerCase().includes(q)),
      )
    : props.options
  return list.slice(0, 8)
})

watch(filteredOptions, () => {
  highlightedIndex.value = 0
})

function choose(char: NormalizedCharacter) {
  emit('select', char)
  query.value = ''
  isOpen.value = false
  highlightedIndex.value = 0
}

function onKeyDown(event: KeyboardEvent) {
  const list = filteredOptions.value
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    isOpen.value = true
    if (list.length > 0) {
      highlightedIndex.value = (highlightedIndex.value + 1) % list.length
    }
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    isOpen.value = true
    if (list.length > 0) {
      highlightedIndex.value = (highlightedIndex.value - 1 + list.length) % list.length
    }
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    const picked = list[highlightedIndex.value] ?? list[0]
    if (picked) choose(picked)
    return
  }
  if (event.key === 'Escape') {
    isOpen.value = false
  }
}

function handleBlur() {
  // Slight delay lets mousedown/click on dropdown item fire before closing
  window.setTimeout(() => {
    isOpen.value = false
  }, 150)
}
</script>

<template>
  <div class="search-shell">
    <div class="search-row">
      <div class="input-wrap">
        <span class="search-icon" aria-hidden="true">🔍</span>
        <input
          v-model="query"
          type="text"
          class="search-input"
          :disabled="disabled"
          placeholder="Введіть ім'я поні або істоти (напр., Twilight Sparkle, Spike...)"
          autocomplete="off"
          @focus="isOpen = true"
          @input="isOpen = true"
          @keydown="onKeyDown"
          @blur="handleBlur"
        />
        <button
          v-if="query"
          type="button"
          class="clear-btn"
          aria-label="Очистити пошук"
          @click="query = ''"
        >
          ✕
        </button>
      </div>

      <button
        type="button"
        class="random-btn"
        :disabled="disabled || options.length === 0"
        title="Зробити випадкову здогадку"
        @click="emit('random')"
      >
        🎲 Випадковий
      </button>
    </div>

    <div v-if="isOpen && !disabled && filteredOptions.length > 0" class="dropdown" role="listbox">
      <button
        v-for="(char, index) in filteredOptions"
        :key="char.id"
        type="button"
        class="dropdown-item"
        :class="{ 'is-highlighted': index === highlightedIndex }"
        role="option"
        :aria-selected="index === highlightedIndex"
        @mousedown.prevent="choose(char)"
      >
        <img
          v-if="char.primaryImage"
          :src="char.primaryImage"
          :alt="char.name"
          class="avatar"
          loading="lazy"
        />
        <div class="item-meta">
          <div class="item-name">
            {{ char.name }}
            <span v-if="char.alias" class="item-alias">({{ char.alias }})</span>
          </div>
          <div class="item-tags">
            {{ char.kinds.map(formatKind).join(', ') }} · {{ char.regions.map(formatRegion).join(', ') }}
          </div>
        </div>
      </button>
    </div>

    <div
      v-else-if="isOpen && !disabled && query.trim() && filteredOptions.length === 0"
      class="dropdown empty-dropdown"
    >
      Не знайдено неперевірених персонажів за цим запитом.
    </div>
  </div>
</template>

<style scoped>
.search-shell {
  position: relative;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
}

.search-row {
  display: flex;
  gap: 0.65rem;
}

.input-wrap {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.95rem;
  font-size: 0.95rem;
  pointer-events: none;
  opacity: 0.7;
}

.search-input {
  width: 100%;
  padding: 0.85rem 2.4rem 0.85rem 2.6rem;
  border-radius: 14px;
  border: 2px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-primary);
  font-size: 0.98rem;
  font-family: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.search-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.clear-btn {
  position: absolute;
  right: 0.75rem;
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.95rem;
  padding: 0.2rem;
}

.random-btn {
  padding: 0 1.05rem;
  border-radius: 14px;
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
  color: var(--text-primary);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
}

.random-btn:hover:not(:disabled) {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  transform: translateY(-1px);
}

.random-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dropdown {
  position: absolute;
  top: calc(100% + 0.45rem);
  left: 0;
  right: 0;
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.16);
  overflow: hidden;
  z-index: 25;
  max-height: 380px;
  overflow-y: auto;
}

.empty-dropdown {
  padding: 1rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.dropdown-item {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.9rem;
  text-align: left;
  cursor: pointer;
  border-bottom: 1px solid var(--border-subtle);
  transition: background 0.12s ease;
}

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-item:hover,
.dropdown-item.is-highlighted {
  background: var(--accent-soft);
}

.avatar {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  object-fit: cover;
  object-position: top center;
  background: var(--surface-muted);
  flex-shrink: 0;
}

.item-meta {
  min-width: 0;
}

.item-name {
  font-weight: 700;
  font-size: 0.95rem;
}

.item-alias {
  font-weight: 500;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.item-tags {
  font-size: 0.78rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
