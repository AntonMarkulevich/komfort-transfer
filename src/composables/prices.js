import { reactive, ref, watch } from 'vue'
import { fetchPrices, fetchQuote } from '../services/api'

const rates = ref([])
const ratesLoading = ref(false)
const quotes = reactive({})
let ratesPromise = null

export function loadRates() {
  if (!ratesPromise) {
    ratesLoading.value = true
    ratesPromise = fetchPrices()
      .then((data) => { rates.value = data })
      .catch((error) => {
        ratesPromise = null
        console.error(error)
      })
      .finally(() => { ratesLoading.value = false })
  }
  return ratesPromise
}

export function ratesPending() {
  return ratesLoading.value && !rates.value.length
}

export function rateOf(id) {
  return rates.value.find((t) => t.id === id) ?? null
}

function quoteKey(from, to, tariff) {
  return `${from}|${to}|${tariff}`
}

export function ensureQuote(from, to, tariff) {
  if (!from || !to || !tariff || from === to) return
  const key = quoteKey(from, to, tariff)
  if (quotes[key]) return
  quotes[key] = { loading: true, price: null, km: null }
  fetchQuote(from, to, tariff)
    .then((data) => { quotes[key] = { loading: false, price: data?.price ?? null, km: data?.km ?? null } })
    .catch(() => { quotes[key] = { loading: false, price: null, km: null } })
}

export function trackQuotes(source) {
  watch(source, (pairs) => {
    for (const [from, to, tariff] of pairs) ensureQuote(from, to, tariff)
  }, { immediate: true })
}

export function quoteLoading(from, to, tariff) {
  if (!from || !to || !tariff || from === to) return false
  const quote = quotes[quoteKey(from, to, tariff)]
  return !quote || quote.loading
}

export function priceText(from, to, tariff) {
  if (!from || !to || !tariff || from === to) return '—'
  const quote = quotes[quoteKey(from, to, tariff)]
  if (!quote || quote.loading) return '…'
  return quote.price == null ? '—' : String(quote.price)
}

export function quotePrice(from, to, tariff) {
  if (!from || !to || !tariff || from === to) return null
  const quote = quotes[quoteKey(from, to, tariff)]
  return quote && !quote.loading ? quote.price : null
}
