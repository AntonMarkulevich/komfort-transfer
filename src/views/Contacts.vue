<script setup>
import { ref } from 'vue'
import { company } from '../data'
import { callbackOpen } from '../composables/callback'
import { phoneHref } from '../seo'

const items = [
  ['Телефон', company.phone, phoneHref()],
  ['Электронная почта', company.email, `mailto:${company.email}`],
  ['Офис', company.address, ''],
  ['Приём заявок', 'Круглосуточно', ''],
]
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
    <address class="grid">
      <article v-for="[label, value, href] in items" :key="label" class="card lift">
        <p class="muted">{{ label }}</p>
        <h2><a v-if="href" :href="href">{{ value }}</a><template v-else>{{ value }}</template></h2>
        <button v-if="label !== 'Приём заявок'" class="btn ghost small" type="button" @click="copy(value)">{{ copied === value ? 'Скопировано' : 'Копировать' }}</button>
      </article>
    </address>
    <p class="section"><button class="btn" type="button" @click="callbackOpen = true">Заказать звонок</button></p>
  </div>
</template>

<style scoped>
address { font-style: normal; }
h2 { font-size: 22px; overflow-wrap: anywhere; }
h2 a { color: inherit; }
</style>
