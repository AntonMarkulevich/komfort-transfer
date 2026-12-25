<script setup>
import { computed, ref } from 'vue'
import { distanceKm, tariffs } from '../data'
import { loadRates, priceText, rateOf, trackQuotes } from '../composables/prices'
import PlaceField from '../components/PlaceField.vue'

const from = ref('msq')
const to = ref('minsk')
const km = computed(() => distanceKm(from.value, to.value))
const airport = computed(() =>
  (from.value === 'msq' && to.value === 'minsk') || (from.value === 'minsk' && to.value === 'msq'))

trackQuotes(() => tariffs.map((t) => [from.value, to.value, t.id]))
loadRates()
</script>

<template>
  <div class="wrap section">
    <h1>Тарифы</h1>
    <p class="lead">Выберите маршрут, и цены в карточках пересчитаются. Точную стоимость подтверждает оператор.</p>
    <div class="card route">
      <PlaceField v-model="from" label="Откуда" input-id="t-from" />
      <PlaceField v-model="to" label="Куда" input-id="t-to" />
      <p class="muted">{{ km ? `Примерно ${km} км` : 'Выберите разные пункты' }}</p>
    </div>
    <div class="grid cards">
      <article v-for="t in tariffs" :key="t.id" class="card lift tariff" :class="{ popular: t.popular }">
        <span v-if="t.popular" class="badge">Чаще выбирают</span>
        <h2>{{ t.name }}</h2>
        <p class="muted car">{{ t.car }}</p>
        <Transition name="price" mode="out-in">
          <p :key="priceText(from, to, t.id)" class="price">{{ priceText(from, to, t.id) }} <small>BYN</small></p>
        </Transition>
        <p v-if="airport && rateOf(t.id)" class="muted">Фиксированная цена аэропорт ↔ Минск</p>
        <p v-else-if="rateOf(t.id)" class="muted">{{ km || '—' }} км × {{ rateOf(t.id).perKm }} BYN/км</p>
        <p>Пассажиров: до <b>{{ t.seats }}</b> · Багаж: до <b>{{ t.bags }}</b></p>
        <ul><li v-for="f in t.features" :key="f">{{ f }}</li></ul>
        <RouterLink class="btn" :to="{ path: '/order', query: { tariff: t.id, from, to } }">Заказать {{ t.name.toLowerCase() }}</RouterLink>
      </article>
    </div>
  </div>
</template>

<style scoped>
.route { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 16px; align-items: end; margin-block: 24px 36px; }
.route p { margin: 0 0 12px; }
.cards { grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); }
.tariff { position: relative; display: flex; flex-direction: column; }
.tariff h2 { font-size: 22px; margin-bottom: 0; overflow-wrap: anywhere; }
.popular { border: 2px solid var(--accent); background: linear-gradient(170deg, color-mix(in srgb, var(--accent) 14%, var(--card)), var(--card) 60%); }
.badge { position: absolute; top: -13px; left: 20px; background: var(--accent); color: var(--on-accent); border-radius: 99px; padding: 2px 12px; font-size: 12px; font-weight: 700; }
.price { font: 700 40px var(--display); margin: 0; }
.price small { font-size: 16px; }
.car { min-height: 3.2em; }
ul { padding-left: 18px; flex: 1; }
.price-enter-active, .price-leave-active { transition: .2s; }
.price-enter-from { opacity: 0; transform: translateY(12px); }
.price-leave-to { opacity: 0; transform: translateY(-12px); }
</style>
