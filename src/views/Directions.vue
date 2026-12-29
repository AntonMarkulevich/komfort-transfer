<script setup>
import { useRoute } from 'vue-router'
import BelarusMap from '../components/BelarusMap.vue'
import AirportCard from '../components/AirportCard.vue'
import OrderForm from '../components/OrderForm.vue'
import { distanceKm, tariffs } from '../data'
import { applyQuery, form } from '../composables/trip'
import { trackQuotes } from '../composables/prices'
import PlaceField from '../components/PlaceField.vue'
import PriceValue from '../components/PriceValue.vue'

applyQuery(useRoute().query)
trackQuotes(() => tariffs.map((t) => [form.from, form.to, t.id]))
</script>

<template>
  <div class="wrap section">
    <h1>Направления трансфера по Беларуси</h1>
    <p class="lead">Начните вводить город, улицу или место — появятся подсказки. Точку можно выбрать и на карте.</p>
    <div class="card route">
      <PlaceField v-model="form.from" label="Откуда" input-id="dir-from" />
      <PlaceField v-model="form.to" label="Куда" input-id="dir-to" />
    </div>
    <div class="layout">
      <div class="card"><BelarusMap /></div>
      <aside>
        <AirportCard />
        <div class="card">
          <h3>{{ distanceKm(form.from, form.to) }} км по маршруту</h3>
          <label v-for="t in tariffs" :key="t.id" class="price">
            <span><input v-model="form.tariff" type="radio" name="dir-tariff" :value="t.id" /> {{ t.name }}</span>
            <b>≈ <PriceValue :from="form.from" :to="form.to" :tariff="t.id" suffix=" BYN" /></b>
          </label>
        </div>
      </aside>
    </div>
    <h2 class="section">Оформить поездку</h2>
    <OrderForm />
  </div>
</template>

<style scoped>
.route { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 16px; margin-top: 24px; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 20px; align-items: start; margin-top: 24px; }
aside { display: grid; gap: 20px; min-width: 0; }
.price { display: flex; justify-content: space-between; gap: 8px; padding-block: 8px; border-top: 1px solid var(--line); cursor: pointer; }
.price input { width: auto; }
@media (max-width: 900px) { .layout { grid-template-columns: minmax(0, 1fr); } }
</style>
