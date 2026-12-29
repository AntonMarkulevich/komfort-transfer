<script setup>
defineProps({
  label: { type: String, default: 'Загрузка' },
  size: { type: String, default: 'md' },
})
</script>

<template>
  <span class="spinner" :class="size" role="status" :aria-label="label">
    <span class="visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped>
.spinner {
  display: inline-block;
  width: 1.1em;
  height: 1.1em;
  border: 2px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin .7s linear infinite;
  vertical-align: -0.15em;
  flex: none;
}
.spinner.sm { width: .9em; height: .9em; border-width: 2px; }
.spinner.lg { width: 28px; height: 28px; border-width: 3px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
