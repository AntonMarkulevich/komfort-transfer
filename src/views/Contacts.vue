<script setup>
import { ref } from 'vue'
import { company } from '../data'
import { callbackOpen } from '../composables/callback'

const items = [['Телефон', company.phone], ['Электронная почта', company.email], ['Офис', company.address], ['Приём заявок', 'Круглосуточно']]
const copied = ref('')
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    copied.value = value
    setTimeout(() => (copied.value = ''), 1500)
  } catch { /* текст можно выделить вручную */ }
}
</script>

<template>
  <div class="wrap section">
    <h1>Контакты</h1>
    <p class="lead">Звоните, пишите или оставьте номер, и мы свяжемся с вами.</p>
    <div class="grid">
      <article v-for="[label, value] in items" :key="label" class="card lift">
        <p class="muted">{{ label }}</p><h3>{{ value }}</h3>
        <button v-if="label !== 'Приём заявок'" class="btn ghost small" @click="copy(value)">{{ copied === value ? 'Скопировано' : 'Копировать' }}</button>
      </article>
    </div>
    <p class="section"><button class="btn" @click="callbackOpen = true">Заказать звонок</button></p>
  </div>
</template>

<style scoped>
h3 { overflow-wrap: anywhere; }
</style>
