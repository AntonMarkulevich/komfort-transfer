<script setup>
import { computed } from 'vue'
import { priceText, quoteLoading } from '../composables/prices'
import Spinner from './Spinner.vue'

const props = defineProps({
  from: { type: String, required: true },
  to: { type: String, required: true },
  tariff: { type: String, required: true },
  suffix: { type: String, default: '' },
})

const loading = computed(() => quoteLoading(props.from, props.to, props.tariff))
const text = computed(() => priceText(props.from, props.to, props.tariff))
</script>

<template>
  <span class="price-value" :aria-busy="loading">
    <Spinner v-if="loading" size="sm" label="Считаем цену" />
    <template v-else>{{ text }}{{ suffix }}</template>
  </span>
</template>

<style scoped>
.price-value { display: inline-flex; align-items: center; gap: 6px; min-height: 1.2em; }
</style>
