<script setup lang="ts">
import { MAX_ATTEMPTS } from '@/types/game'

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div class="modal-header">
        <h2 id="help-title">Як грати в Pony-dle</h2>
        <button type="button" class="close-btn" aria-label="Закрити" @click="emit('close')">✕</button>
      </div>

      <div class="modal-body">
        <p>
          Вгадайте загаданого персонажа <strong>My Little Pony</strong> максимум за
          <strong>{{ MAX_ATTEMPTS }} спроб</strong>, використовуючи живі дані з
          <code>ponyapi.net</code>. Після кожної здогадки кольори підкажуть, наскільки ви близько:
        </p>

        <ul class="rules-list">
          <li><span class="badge exact">Зелений</span> Точний збіг за цією характеристикою.</li>
          <li>
            <span class="badge partial">Жовтий</span> Частковий збіг (наприклад, у вашого персонажа
            та цілі є хоча б один спільний вид, регіон або роль).
          </li>
          <li><span class="badge none">Сірий</span> Збігів немає.</li>
          <li>
            <span class="badge neutral">↑ / ↓</span> У колонці <strong>Образи (Wiki)</strong>
            показує, більше чи менше образів/зображень має загаданий персонаж на Wiki.
          </li>
        </ul>

        <h3>Режими, серії та підказки</h3>
        <ul class="rules-list">
          <li><strong>Щоденний</strong>: один спільний персонаж дня для всіх гравців (за локальною датою).</li>
          <li><strong>Нескінченний</strong>: грайте скільки завгодно випадкових раундів поспіль.</li>
          <li><strong>Головні vs Усі</strong>: вибирайте між основними впізнаваними героями або всіма персонажами з повними даними Wiki.</li>
          <li><strong>4 окремі серії перемог</strong>: кожна комбінація режиму та списку веде власну поточну й найкращу серію.</li>
          <li><strong>Підказки</strong>: підказка ролі відкривається після 3-ї спроби, а місце проживання й шаблон імені — після 5-ї.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(12, 10, 24, 0.6);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 1rem;
  z-index: 50;
}

.modal-card {
  width: 100%;
  max-width: 540px;
  background: var(--surface-card);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  padding: 1.4rem;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.modal-header h2 {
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
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  color: var(--text-secondary);
  font-size: 0.93rem;
}

.modal-body h3 {
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 700;
  margin-top: 0.25rem;
}

.rules-list {
  padding-left: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.badge {
  display: inline-block;
  padding: 0.1rem 0.45rem;
  border-radius: 6px;
  color: #fff;
  font-weight: 700;
  font-size: 0.8rem;
  margin-right: 0.3rem;
}

.badge.exact {
  background: #22a06b;
}

.badge.partial {
  background: #d99b26;
}

.badge.none {
  background: #5d6475;
}

.badge.neutral {
  background: var(--accent-primary);
}
</style>
