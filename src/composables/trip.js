// Общее состояние заказа: карта, тарифы и форма работают с одними и теми же полями.
import { reactive, ref, watch } from 'vue'
import { geoPlace, places, tariffs } from '../data'

const empty = () => ({
  from: 'msq', to: 'minsk', date: '', time: '', flight: '', tariff: 'comfort',
  passengers: 1, bags: 1, childSeat: false, name: '', phone: '', comment: '', agree: false,
})

export const form = reactive(empty())
// Какое поле заполнит следующий клик по карте.
export const picking = ref('to')

export function pickPlace(id) {
  const field = picking.value
  const other = field === 'from' ? 'to' : 'from'
  if (form[other] === id) form[other] = form[field]
  form[field] = id
  if (field === 'from') picking.value = 'to'
}

export function swap() {
  ;[form.from, form.to] = [form.to, form.from]
}

export function resetTrip() {
  Object.assign(form, empty())
  picking.value = 'to'
}

export function applyQuery({ from, to, tariff }) {
  const has = (list, id) => list.some((x) => x.id === id)
  if (has(places, from) || geoPlace(from)) form.from = from
  if (has(places, to) || geoPlace(to)) form.to = to
  if (has(tariffs, tariff)) form.tariff = tariff
}
