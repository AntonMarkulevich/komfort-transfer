<script setup>
import { computed, reactive, ref } from 'vue'
import { distanceKm, placeById, tariffs } from '../data'
import { sendRequest } from '../services/api'
import { quotePrice, trackQuotes } from '../composables/prices'
import PlaceField from './PlaceField.vue'
import PriceValue from './PriceValue.vue'
import Spinner from './Spinner.vue'
import DateField from './DateField.vue'
import TimeField from './TimeField.vue'

import { form, resetTrip, swap } from '../composables/trip'
const errors = reactive({})
const state = ref('idle')
const root = ref(null)
const result = ref(null)
const submitError = ref('')

const tariff = computed(() => tariffs.find((t) => t.id === form.tariff))
trackQuotes(() => [[form.from, form.to, form.tariff]])
const price = computed(() => quotePrice(form.from, form.to, form.tariff))
const airport = computed(() => form.from === 'msq' || form.to === 'msq')
const today = () => new Date().toLocaleDateString('sv-SE')

function validate() {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (form.from === form.to) errors.to = 'Пункт назначения должен отличаться'
  if (!form.date || form.date < today()) errors.date = 'Выберите сегодняшнюю или будущую дату'
  if (!form.time) errors.time = 'Укажите время'
  else if (form.date === today() && new Date(`${form.date}T${form.time}`) < new Date()) errors.time = 'Это время уже прошло'
  if (!(form.passengers >= 1 && form.passengers <= tariff.value.seats)) errors.passengers = `В этом классе от 1 до ${tariff.value.seats}`
  if (!(form.bags >= 0 && form.bags <= tariff.value.bags)) errors.bags = `В этом классе не более ${tariff.value.bags}`
  if (!form.name.trim()) errors.name = 'Напишите, как к вам обращаться'
  if (form.phone.replace(/\D/g, '').length < 9) errors.phone = 'Нужно не менее 9 цифр'
  if (!form.agree) errors.agree = 'Нужно согласие на обработку данных'
  return !Object.keys(errors).length
}

async function submit() {
  if (!validate()) return
  state.value = 'sending'
  submitError.value = ''
  try {
    result.value = await sendRequest('order', {
      ...form,
      price: price.value,
      fromName: placeById(form.from)?.name,
      toName: placeById(form.to)?.name,
    })
    state.value = 'done'
    root.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch (error) {
    state.value = 'idle'
    submitError.value = error.message || 'Не удалось отправить заказ'
  }
}
function reset() {
  resetTrip()
  result.value = null
  submitError.value = ''
  state.value = 'idle'
}
</script>

<template>
  <div ref="root" class="order">
    <Transition name="page" mode="out-in">
      <div v-if="state === 'done'" key="done" class="card done">
        <svg viewBox="0 0 60 60" width="72" height="72" aria-hidden="true"><circle cx="30" cy="30" r="28" /><path d="M17 31l9 9 18-19" /></svg>
        <h2>Заказ принят</h2>
        <p>{{ placeById(form.from)?.name }} → {{ placeById(form.to)?.name }}, {{ form.date.split('-').reverse().join('.') }} в {{ form.time }}. {{ tariff?.name }}, {{ result?.price ?? price ?? '—' }} BYN.</p>
        <p class="muted">Оператор перезвонит, чтобы подтвердить поездку.</p>
        <button class="btn" @click="reset">Новый заказ</button>
      </div>

      <form v-else key="form" class="layout" novalidate @submit.prevent="submit">
        <div class="fields">
          <fieldset class="card">
            <legend>Маршрут</legend>
            <PlaceField v-model="form.from" label="Откуда" input-id="from" />
            <div>
              <PlaceField v-model="form.to" label="Куда" input-id="to" />
              <span v-if="errors.to" class="error">{{ errors.to }}</span>
            </div>
            <button type="button" class="btn ghost small full" @click="swap">⇄ Поменять местами</button>
            <DateField v-model="form.date" label="Дата" input-id="date" :error="errors.date" />
            <TimeField v-model="form.time" label="Время подачи" input-id="time" :error="errors.time" />
            <label v-if="airport" class="full">Номер рейса (необязательно)<input id="flight" v-model="form.flight" placeholder="B2 954" /></label>
          </fieldset>

          <fieldset class="card">
            <legend>Автомобиль</legend>
            <div class="classes full">
              <label v-for="t in tariffs" :key="t.id" class="class" :class="{ on: form.tariff === t.id }">
                <input v-model="form.tariff" type="radio" name="tariff" :value="t.id" />
                <b>{{ t.name }}</b><span class="muted">до {{ t.seats }} чел.</span>
              </label>
            </div>
            <label>Пассажиры<input id="passengers" v-model.number="form.passengers" type="number" min="1" :max="tariff.seats" /><span v-if="errors.passengers" class="error">{{ errors.passengers }}</span></label>
            <label>Места багажа<input id="bags" v-model.number="form.bags" type="number" min="0" :max="tariff.bags" /><span v-if="errors.bags" class="error">{{ errors.bags }}</span></label>
            <label class="check full"><input id="child" v-model="form.childSeat" type="checkbox" /> Нужно детское кресло</label>
          </fieldset>

          <fieldset class="card">
            <legend>Контакты</legend>
            <label>Имя<input id="name" v-model="form.name" autocomplete="name" /><span v-if="errors.name" class="error">{{ errors.name }}</span></label>
            <label>Телефон<input id="phone" v-model="form.phone" type="tel" autocomplete="tel" placeholder="+375 29 123-45-67" /><span v-if="errors.phone" class="error">{{ errors.phone }}</span></label>
            <label class="full">Комментарий<textarea id="comment" v-model="form.comment" rows="3"></textarea></label>
            <label class="check full"><input id="agree" v-model="form.agree" type="checkbox" /> Согласен на обработку персональных данных</label>
            <span v-if="errors.agree" class="error full">{{ errors.agree }}</span>
          </fieldset>
        </div>

        <aside class="card summary">
          <h3>Ваша поездка</h3>
          <p>{{ placeById(form.from)?.name }}<br />↓<br />{{ placeById(form.to)?.name }}</p>
          <p class="muted">{{ distanceKm(form.from, form.to) }} км · {{ tariff.name }}</p>
          <p class="total">≈ <PriceValue :from="form.from" :to="form.to" :tariff="form.tariff" suffix=" BYN" /></p>
          <button class="btn" :disabled="state === 'sending'">
            <Spinner v-if="state === 'sending'" size="sm" label="Отправляем заказ" />
            {{ state === 'sending' ? 'Отправляем…' : 'Оформить заказ' }}
          </button>
          <p v-if="submitError" class="error" role="alert">{{ submitError }}</p>
          <p v-else-if="Object.keys(errors).length" class="error" role="alert">Проверьте отмеченные поля.</p>
        </aside>
      </form>
    </Transition>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 20px; align-items: start; }
.fields { display: grid; gap: 20px; min-width: 0; }
fieldset { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 0; align-items: start; }
legend { float: left; width: 100%; grid-column: 1 / -1; font: 700 18px var(--display); padding: 0; }
.full { grid-column: 1 / -1; }
.classes { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.class { border: 2px solid var(--line); border-radius: 12px; padding: 12px; cursor: pointer; gap: 0; transition: .2s; }
.class input { position: absolute; opacity: 0; width: 1px; }
.class.on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, transparent); transform: translateY(-2px); }
.class:focus-within { outline: 3px solid var(--accent); }
.check { display: flex; align-items: center; gap: 10px; }
.check input { width: 18px; height: 18px; flex: none; }
.summary { position: sticky; top: 90px; display: grid; }
.total { font: 700 30px var(--display); }
.done { text-align: center; display: grid; justify-items: center; }
.done circle, .done path { fill: none; stroke: #2f9e62; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 180; animation: draw 1s ease both; }
@keyframes draw { from { stroke-dashoffset: 180; } }
@media (max-width: 820px) { .layout { grid-template-columns: minmax(0, 1fr); } .summary { position: static; } }
@media (max-width: 520px) { fieldset { grid-template-columns: minmax(0, 1fr); } }
</style>
