<script setup>
import { computed, ref, watch } from 'vue'
import { placeById, places, rememberPlace } from '../data'
import { fetchPlaceSuggest, resolvePlace } from '../services/api'
import Spinner from './Spinner.vue'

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
const searchError = ref('')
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

async function choose(place) {
  if (place.lat != null && place.lon != null && place.id) {
    rememberPlace(place)
    query.value = place.name
    open.value = false
    remote.value = []
    searchError.value = ''
    emit('update:modelValue', place.id)
    return
  }

  const id = ++request
  loading.value = true
  searchError.value = ''
  try {
    const resolved = await resolvePlace({ uri: place.uri, text: place.name })
    if (id !== request) return
    rememberPlace(resolved)
    query.value = resolved.name
    open.value = false
    remote.value = []
    emit('update:modelValue', resolved.id)
  } catch (error) {
    if (id === request) searchError.value = error.message || 'Не удалось выбрать место'
  } finally {
    if (id === request) loading.value = false
  }
}

async function search(text) {
  const q = text.trim()
  if (q.length < 2) {
    remote.value = []
    searchError.value = ''
    return
  }
  const id = ++request
  loading.value = true
  searchError.value = ''
  try {
    const items = await fetchPlaceSuggest(q)
    if (id !== request) return
    remote.value = items
  } catch (error) {
    if (id === request) {
      remote.value = []
      searchError.value = error.message || 'Не удалось найти адрес'
    }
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
    <span class="field">
      <input
        :id="inputId"
        v-model="query"
        type="text"
        autocomplete="off"
        placeholder="Город, улица или место"
        :aria-busy="loading"
        :aria-expanded="open"
        aria-autocomplete="list"
        @input="onInput"
        @focus="onFocus"
        @keydown.esc="open = false"
        @blur="onBlur"
      />
      <span v-if="loading" class="spin"><Spinner size="sm" label="Ищем место" /></span>
    </span>
    <ul v-if="open" class="suggest" role="listbox">
      <li v-for="p in local" :key="p.id">
        <button type="button" @mousedown.prevent="choose(p)">{{ p.name }}</button>
      </li>
      <li v-for="p in remote" :key="p.uri || p.name">
        <button type="button" @mousedown.prevent="choose(p)">
          {{ p.name }}
          <small v-if="p.subtitle && !p.name.includes(p.subtitle)" class="muted">{{ p.subtitle }}</small>
        </button>
      </li>
      <li v-if="loading" class="muted hint load"><Spinner size="sm" label="Ищем место" /> Ищем…</li>
      <li v-else-if="searchError" class="muted hint">{{ searchError }}</li>
      <li v-else-if="query.trim().length >= 2 && !local.length && !remote.length" class="muted hint">Ничего не найдено</li>
      <li v-if="remote.length" class="muted hint credit">
        Адреса:
        <a href="https://yandex.ru/maps/" target="_blank" rel="noopener noreferrer" @mousedown.prevent>Яндекс</a>
      </li>
    </ul>
  </label>
</template>

<style scoped>
.place { position: relative; }
.field { position: relative; display: block; }
.field input { padding-right: 40px; }
.spin { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); color: var(--accent); }
.suggest { position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 6px; list-style: none; background: var(--card); border: 1px solid var(--line); border-radius: 16px; box-shadow: var(--shadow); max-height: 240px; overflow: auto; }
.suggest button { width: 100%; text-align: left; border: 0; background: none; color: inherit; font: inherit; padding: 8px 10px; border-radius: 10px; cursor: pointer; display: grid; gap: 2px; }
.suggest button:hover, .suggest button:focus-visible { background: var(--soft); }
.hint { padding: 8px 10px; font-size: 14px; }
.load { display: flex; align-items: center; gap: 8px; }
.credit { font-size: 12px; }
.credit a { text-decoration: underline; }
</style>
