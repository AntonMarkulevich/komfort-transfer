<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  inputId: { type: String, default: undefined },
  error: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const startOfToday = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function parse(iso) {
  if (!iso) return null
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

function format(value) {
  const date = Array.isArray(value) ? value[0] : value
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const value = computed({
  get: () => parse(props.modelValue),
  set: (next) => emit('update:modelValue', format(next)),
})
</script>

<template>
  <v-date-input
    :id="inputId"
    v-model="value"
    class="picker"
    :label="label"
    :min="startOfToday()"
    :error="Boolean(error)"
    :error-messages="error || undefined"
    first-day-of-week="1"
    prepend-icon=""
    prepend-inner-icon="$calendar"
    cancel-text="Отмена"
    ok-text="Выбрать"
  />
</template>

<style scoped>
.picker { min-width: 0; }
</style>
