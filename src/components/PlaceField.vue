<script setup>
import { computed, ref, watch } from 'vue'
import { placeById, places, rememberPlace } from '../data'

const props = defineProps({
  modelValue: { type: String, required: true },
  label: { type: String, required: true },
  inputId: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])

const query = ref(placeById(props.modelValue)?.name || '')
const open = ref(false)
const loading = ref(false)
const remote = ref([])
let timer = 0
let request = 0

const local = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return places.slice(0, 8)
  return places.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 6)
})

watch(() => props.modelValue, (id) => {
  const place = placeById(id)
  if (place && place.name !== query.value) query.value = place.name
})

function choose(place) {
  rememberPlace(place)
  query.value = place.name
  open.value = false
  remote.value = []
  emit('update:modelValue', place.id)
}

function labelOf(feature) {
  const p = feature.properties || {}
  return [p.name, p.street && p.housenumber ? `${p.street}, ${p.housenumber}` : p.street, p.city, p.state]
    .filter((part, i, all) => part && all.indexOf(part) === i)
    .join(', ')
}

async function search(text) {
  const q = text.trim()
  if (q.length < 2) {
    remote.value = []
    return
  }
  const id = ++request
  loading.value = true
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&bbox=23.1,51.2,32.8,56.2`
    const res = await fetch(url)
    const data = await res.json()
    if (id !== request) return
    remote.value = (data.features || [])
      .filter((f) => f.properties?.countrycode === 'BY' && f.geometry?.coordinates)
      .map((f) => {
        const [lon, lat] = f.geometry.coordinates
        return {
          id: `geo:${lat.toFixed(5)}:${lon.toFixed(5)}`,
          name: labelOf(f),
          lat,
          lon,
        }
      })
      .filter((p) => p.name)
  } catch {
    if (id === request) remote.value = []
  } finally {
    if (id === request) loading.value = false
  }
}

function onInput() {
  open.value = true
  clearTimeout(timer)
  timer = setTimeout(() => search(query.value), 300)
}

function onFocus() {
  open.value = true
  if (query.value.trim().length >= 2) search(query.value)
}

function onBlur() {
  setTimeout(() => { open.value = false }, 150)
}
</script>

<template>
  <label class="place">
    {{ label }}
    <input
      :id="inputId"
      v-model="query"
      type="text"
      autocomplete="off"
      placeholder="Город, улица или место"
      @input="onInput"
      @focus="onFocus"
      @keydown.esc="open = false"
      @blur="onBlur"
    />
    <ul v-if="open" class="suggest" role="listbox">
      <li v-for="p in local" :key="p.id">
        <button type="button" @mousedown.prevent="choose(p)">{{ p.name }}</button>
      </li>
      <li v-for="p in remote" :key="p.id">
        <button type="button" @mousedown.prevent="choose(p)">{{ p.name }}</button>
      </li>
      <li v-if="loading" class="muted hint">Ищем…</li>
      <li v-else-if="query.trim().length >= 2 && !local.length && !remote.length" class="muted hint">Ничего не найдено</li>
    </ul>
  </label>
</template>

<style scoped>
.place { position: relative; }
.suggest { position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 6px; list-style: none; background: var(--card); border: 1px solid var(--line); border-radius: 16px; box-shadow: var(--shadow); max-height: 240px; overflow: auto; }
.suggest button { width: 100%; text-align: left; border: 0; background: none; color: inherit; font: inherit; padding: 8px 10px; border-radius: 10px; cursor: pointer; }
.suggest button:hover, .suggest button:focus-visible { background: var(--soft); }
.hint { padding: 8px 10px; font-size: 14px; }
</style>
