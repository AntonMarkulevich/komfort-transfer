<script setup>
import { useRoute } from 'vue-router'
import OrderForm from '../components/OrderForm.vue'
import { applyQuery } from '../composables/trip'

applyQuery(useRoute().query)
</script>

<template>
  <div class="wrap section">
    <h1>Онлайн-заказ трансфера</h1>
    <p class="lead">Укажите маршрут, дату и класс автомобиля. Стоимость видна до отправки заявки.</p>
    <OrderForm />
  </div>
</template>
