<script setup>
import { computed, reactive, ref } from 'vue'
import { callbackOpen } from '../composables/callback'
import { sendRequest } from '../services/api'
import DateField from '../components/DateField.vue'
import Spinner from '../components/Spinner.vue'

const services = [
  ['Трезвый водитель', 'Если вы не можете сесть за руль, водитель приедет и отвезёт вас вместе с вашим автомобилем.'],
  ['Подкурить авто', 'Приедем на место и поможем завести машину, если сел аккумулятор.'],
  ['Буксировка авто', 'Отбуксируем неисправный автомобиль до сервиса, дома или другого указанного места.'],
]

const excursions = [
  ['Мирский замок', 'Замок XVI века и парк в Мире.'],
  ['Несвижский дворец', 'Дворцово-парковый ансамбль Радзивиллов.'],
  ['Беловежская пуща', 'Древний лес и резиденция Деда Мороза.'],
  ['Брестская крепость', 'Мемориал и прогулка по крепости.'],
  ['Дудутки', 'Музей старинных ремёсел под Минском.'],
  ['Хатынь', 'Мемориальный комплекс.'],
  ['Браславские озёра', 'Озёрный край на севере страны.'],
  ['Полоцк', 'Софийский собор и древний город.'],
]

const openExcursions = ref(false)
const chosen = ref([])
const custom = ref('')
const form = reactive({ name: '', phone: '', date: '' })
const error = ref('')
const state = ref('idle')
const canSend = computed(() => chosen.value.length || custom.value.trim())
const today = () => new Date().toLocaleDateString('sv-SE')
const prettyDate = (iso) => iso.split('-').reverse().join('.')

function toggle(title) {
  chosen.value = chosen.value.includes(title)
    ? chosen.value.filter((item) => item !== title)
    : [...chosen.value, title]
}

async function submit() {
  if (!canSend.value) {
    error.value = 'Выберите хотя бы одно направление или опишите свой маршрут.'
    return
  }
  if (!form.date || form.date < today()) {
    error.value = 'Выберите сегодняшнюю или будущую дату.'
    return
  }
  if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 9) {
    error.value = 'Укажите имя и телефон (не менее 9 цифр).'
    return
  }
  error.value = ''
  state.value = 'sending'
  const parts = [...chosen.value]
  if (custom.value.trim()) parts.push(`Свой маршрут: ${custom.value.trim()}`)
  try {
    await sendRequest('callback', {
      name: form.name,
      phone: form.phone,
      time: `Экскурсия ${prettyDate(form.date)}`,
      comment: `Экскурсия на ${prettyDate(form.date)}: ${parts.join('; ')}. Время согласуем по телефону.`,
    })
    state.value = 'done'
  } catch (e) {
    state.value = 'idle'
    error.value = e.message || 'Не удалось отправить заявку'
  }
}
</script>

<template>
  <div class="wrap section">
    <h1>Дополнительные услуги</h1>
    <p class="lead">Кроме трансфера можно вызвать помощь на дороге или заказать экскурсию. Оставьте номер, и мы уточним время и стоимость.</p>
    <div class="grid">
      <article v-for="([title, text], i) in services" :key="title" v-reveal="i * 100" class="card lift">
        <h2>{{ title }}</h2>
        <p class="muted">{{ text }}</p>
        <button class="btn" type="button" @click="callbackOpen = true">Заказать</button>
      </article>
      <article v-reveal="300" class="card lift">
        <h2>Экскурсии</h2>
        <p class="muted">Популярные маршруты по Беларуси или своя программа на день.</p>
        <button class="btn" type="button" @click="openExcursions = !openExcursions">{{ openExcursions ? 'Скрыть' : 'Выбрать' }}</button>
      </article>
    </div>

    <section v-if="openExcursions" class="excursions">
      <h2>Экскурсии по Беларуси</h2>
      <p class="lead">Можно отметить несколько направлений или описать свой маршрут. Дату выберите здесь, время согласуем по телефону.</p>
      <div v-if="state === 'done'" class="card">
        <h3>Заявка на экскурсию принята</h3>
        <p class="muted">Мы перезвоним и согласуем время и стоимость. Дата: {{ prettyDate(form.date) }}.</p>
      </div>
      <form v-else class="card form" novalidate @submit.prevent="submit">
        <label v-for="[title, text] in excursions" :key="title" class="pick" :class="{ on: chosen.includes(title) }">
          <input type="checkbox" :checked="chosen.includes(title)" @change="toggle(title)" />
          <span><b>{{ title }}</b><small class="muted">{{ text }}</small></span>
        </label>
        <label class="full">Своя экскурсия
          <textarea v-model="custom" rows="3" placeholder="Например: Минск — Заславль — Раков, с остановкой на обед"></textarea>
        </label>
        <div class="full">
          <DateField v-model="form.date" label="Дата экскурсии" input-id="excursion-date" />
          <p class="muted hint">Время согласуем отдельно по телефону.</p>
        </div>
        <label>Имя<input v-model="form.name" autocomplete="name" /></label>
        <label>Телефон<input v-model="form.phone" type="tel" autocomplete="tel" placeholder="+375 29 123-45-67" /></label>
        <p v-if="error" class="error full" role="alert">{{ error }}</p>
        <button class="btn" :disabled="state === 'sending'">
          <Spinner v-if="state === 'sending'" size="sm" label="Отправляем заявку" />
          {{ state === 'sending' ? 'Отправляем…' : 'Отправить заявку' }}
        </button>
      </form>
    </section>
  </div>
</template>

<style scoped>
h2 { font-size: 22px; }
.card { display: flex; flex-direction: column; }
.card p { flex: 1; }
.btn { align-self: start; }
.excursions { margin-top: 36px; }
.form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pick { display: flex; gap: 10px; align-items: start; border: 1px solid var(--line); border-radius: 16px; padding: 12px; cursor: pointer; }
.pick.on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.pick input { width: 18px; height: 18px; margin-top: 3px; flex: none; }
.pick span { display: grid; gap: 2px; }
.full { grid-column: 1 / -1; }
.hint { margin: 8px 0 0; font-weight: 400; }
@media (max-width: 640px) { .form { grid-template-columns: minmax(0, 1fr); } }
</style>
