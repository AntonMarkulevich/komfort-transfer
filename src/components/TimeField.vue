<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  inputId: { type: String, default: undefined },
  error: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <v-time-input
    :id="inputId"
    class="picker"
    :model-value="modelValue || null"
    :label="label"
    :error="Boolean(error)"
    :error-messages="error || undefined"
    format="24hr"
    prepend-icon=""
    prepend-inner-icon="$clock"
    cancel-text="Отмена"
    ok-text="Выбрать"
    @update:model-value="emit('update:modelValue', $event || '')"
  />
</template>

<style scoped>
.picker { min-width: 0; }
</style>
