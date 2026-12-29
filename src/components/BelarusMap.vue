<script setup>
import { computed, ref } from 'vue'
import { places, placeById } from '../data'
import { outline } from '../data/outline'
import { form, pickPlace, picking } from '../composables/trip'

const svg = ref(null)
function project(place) {
  if (!place) return null
  if (place.x != null && place.y != null) return place
  const lons = places.map((p) => p.lon)
  const lats = places.map((p) => p.lat)
  const xs = places.map((p) => p.x)
  const ys = places.map((p) => p.y)
  const lonMin = Math.min(...lons)
  const lonMax = Math.max(...lons)
  const latMin = Math.min(...lats)
  const latMax = Math.max(...lats)
  return {
    ...place,
    x: Math.min(...xs) + ((place.lon - lonMin) / (lonMax - lonMin)) * (Math.max(...xs) - Math.min(...xs)),
    y: Math.max(...ys) - ((place.lat - latMin) / (latMax - latMin)) * (Math.max(...ys) - Math.min(...ys)),
  }
}

const from = computed(() => project(placeById(form.from)))
const to = computed(() => project(placeById(form.to)))
const route = computed(() => {
  const a = from.value
  const b = to.value
  if (!a || !b) return ''
  const bend = Math.min(60, Math.hypot(b.x - a.x, b.y - a.y) * 0.25)
  return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - bend} ${b.x} ${b.y}`
})

// Клик выбирает ближайшую точку: так удобно попадать пальцем на телефоне.
function onClick(e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.value.getScreenCTM().inverse())
  const near = places
    .map((c) => ({ id: c.id, d: Math.hypot(c.x - p.x, c.y - p.y) }))
    .sort((a, b) => a.d - b.d)[0]
  if (near.d < 36) pickPlace(near.id)
}

const label = {
  r: { dx: 11, dy: 5, anchor: 'start' },
  l: { dx: -11, dy: 5, anchor: 'end' },
  t: { dx: 0, dy: -12, anchor: 'middle' },
  b: { dx: 0, dy: 22, anchor: 'middle' },
}
</script>

<template>
  <figure class="map">
    <div class="modes" role="group" aria-label="Что выбирать на карте">
      <button type="button" :class="{ on: picking === 'from' }" :aria-pressed="picking === 'from'" @click="picking = 'from'">
        <small>Откуда</small><b>{{ from?.name }}</b>
      </button>
      <button type="button" :class="{ on: picking === 'to' }" :aria-pressed="picking === 'to'" @click="picking = 'to'">
        <small>Куда</small><b>{{ to?.name }}</b>
      </button>
    </div>
    <svg ref="svg" viewBox="30 22 852 732" aria-label="Карта Беларуси с городами" @click="onClick">
      <path class="land" :d="outline" />
      <path :key="route" class="route" :d="route" />
      <g
        v-for="c in places" :key="c.id" role="button" tabindex="0"
        class="city" :class="{ major: c.major, airport: c.id === 'msq', anchor: ['brest', 'grodno', 'gomel', 'vitebsk', 'mogilev', 'minsk'].includes(c.id), from: form.from === c.id, to: form.to === c.id }"
        :aria-label="c.name" :aria-pressed="form.from === c.id || form.to === c.id"
        @keydown.enter.prevent="pickPlace(c.id)" @keydown.space.prevent="pickPlace(c.id)"
      >
        <circle v-if="c.id === 'msq'" class="pulse" :cx="c.x" :cy="c.y" r="14" />
        <circle class="dot" :cx="c.x" :cy="c.y" :r="c.id === 'msq' ? 14 : c.major ? 7 : 5" />
        <path v-if="c.id === 'msq'" class="plane" :transform="`translate(${c.x} ${c.y})`" d="M10 0 3-1.500-2-9H-4.500L-2-1.500-7-1-9-4H-10.500L-9.500 0-10.500 4H-9L-7 1-2 1.500-4.500 9H-2L3 1.500Z" />
        <text :x="c.x + (c.id === 'msq' ? 18 : label[c.side].dx)" :y="c.y + label[c.side].dy" :text-anchor="label[c.side].anchor">{{ c.id === 'msq' ? 'Аэропорт' : c.name }}</text>
      </g>
    </svg>
    <figcaption class="muted hint">Нажмите на точку, чтобы выбрать пункт «{{ picking === 'from' ? 'Откуда' : 'Куда' }}».</figcaption>
  </figure>
</template>

<style scoped>
.map { min-width: 0; margin: 0; }
.modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
.modes button { display: grid; text-align: left; min-width: 0; font: inherit; color: inherit; cursor: pointer; padding: 8px 14px; border-radius: 16px; border: 2px solid transparent; background: var(--soft); transition: .25s; }
.modes button.on { border-color: var(--accent); background: var(--card); }
.modes small { color: var(--muted); line-height: 1.3; }
svg { display: block; width: 100%; height: auto; cursor: pointer; }
.land { fill: var(--map); stroke: var(--accent); stroke-width: 3; stroke-linejoin: round; }
.route { fill: none; stroke: var(--air); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 2 12; animation: march .7s linear infinite; pointer-events: none; }
@keyframes march { to { stroke-dashoffset: -14; } }
.dot { fill: var(--card); stroke: var(--fg); stroke-width: 2.5; transition: transform .2s, fill .2s; transform-box: fill-box; transform-origin: center; }
text { font: 600 15px var(--display); fill: var(--fg); paint-order: stroke; stroke: var(--map); stroke-width: 4; stroke-linejoin: round; }
.city:not(.major) text { font-weight: 400; font-size: 14px; }
.city:hover .dot, .city:focus-visible .dot { transform: scale(1.5); fill: var(--accent); }
.city:focus { outline: none; }
.city:focus-visible text { text-decoration: underline; }
.city.from .dot, .city.to .dot { fill: var(--accent); stroke: var(--card); stroke-width: 3; transform: scale(1.5); }
.city.to .dot { fill: var(--air); }
.city.airport .dot { fill: var(--air); stroke: var(--card); }
.airport .dot { transform: none !important; }
.airport text { fill: var(--air); font-weight: 800; font-size: 17px; }
.plane { fill: #fff; pointer-events: none; }
.pulse { fill: var(--air); transform-box: fill-box; transform-origin: center; animation: pulse 2s ease-out infinite; }
@keyframes pulse { from { opacity: .6; } to { opacity: 0; transform: scale(2.6); } }
.hint { margin: 8px 0 0; font-size: 14px; text-align: center; }
@media (max-width: 620px) {
  .dot { r: 10px; }
  .airport .dot { r: 18px; }
  .city text { display: none; font-size: 28px; stroke-width: 6; }
  .city.anchor text, .city.from text, .city.to text, .city.airport text { display: block; }
}
</style>
