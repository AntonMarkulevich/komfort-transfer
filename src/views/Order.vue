<script setup>
import { useRoute } from 'vue-router'
import OrderForm from '../components/OrderForm.vue'
import { applyQuery } from '../composables/trip'

applyQuery(useRoute().query)
</script>

<template>
  <div class="wrap section">
    <h1>Онлайн-заказ</h1>
    <OrderForm />
  </div>
</template>
