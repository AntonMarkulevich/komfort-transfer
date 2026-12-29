<script setup>
import { form, picking } from '../composables/trip'
import { trackQuotes } from '../composables/prices'
import PriceValue from './PriceValue.vue'

trackQuotes(() => [['msq', 'minsk', 'economy']])

function fromAirport() {
  form.from = 'msq'
  if (form.to === 'msq') form.to = 'minsk'
  picking.value = 'to'
}
function toAirport() {
  if (form.from === 'msq') form.from = form.to === 'msq' ? 'minsk' : form.to
  form.to = 'msq'
  picking.value = 'from'
}
</script>

<template>
  <article class="airport card">
    <span class="code">MSQ</span>
    <h3>Национальный аэропорт Минск</h3>
    <p>Встретим с табличкой после прилёта или привезём к вылету. До центра Минска от <PriceValue from="msq" to="minsk" tariff="economy" suffix=" BYN" />.</p>
    <div class="row">
      <button type="button" class="btn" @click="fromAirport">Из аэропорта</button>
      <button type="button" class="btn ghost" @click="toAirport">В аэропорт</button>
    </div>
  </article>
</template>

<style scoped>
.airport { background: linear-gradient(140deg, #ff5a2c, #c92a63); color: #fff; border: 0; overflow: hidden; }
.code { display: block; font-size: clamp(56px, 8vw, 84px); font-weight: 800; letter-spacing: -.04em; line-height: 1; margin-bottom: 8px; animation: glide 5s ease-in-out infinite alternate; }
@keyframes glide { to { transform: translateX(10px); } }
.row { display: flex; flex-wrap: wrap; gap: 8px; }
.btn { background: #fff; border-color: #fff; color: #a3164a; }
.btn.ghost { background: transparent; color: #fff; }
</style>
