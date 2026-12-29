const SUGGEST_URL = 'https://suggest-maps.yandex.ru/v1/suggest'
const GEOCODE_URL = 'https://geocode-maps.yandex.ru/v1/'
const BY_BBOX = '23.1,51.2~32.8,56.2'

const suggestKey = () => process.env.YANDEX_SUGGEST_KEY || process.env.YANDEX_API_KEY || ''
const geocoderKey = () => process.env.YANDEX_GEOCODER_KEY || process.env.YANDEX_API_KEY || ''

function yandexHeaders() {
  const referer = process.env.YANDEX_REFERER || (process.env.CORS_ORIGIN || '').split(',')[0].trim()
  return referer ? { Referer: referer } : {}
}

export function yandexConfigured() {
  return Boolean(suggestKey() && geocoderKey())
}

export function inBelarus(lat, lon) {
  return Number.isFinite(lat) && Number.isFinite(lon) && lat >= 51.1 && lat <= 56.3 && lon >= 23 && lon <= 32.9
}

export function safeUri(uri) {
  const value = String(uri || '').trim()
  if (!value || value.length > 500) return ''
  return value.startsWith('ymapsbm1://') ? value : ''
}

export function suggestLabel(item = {}) {
  const title = item.title?.text?.trim() || ''
  const subtitle = item.subtitle?.text?.trim() || ''
  const address = item.address?.formatted_address?.trim() || ''
  if (address) return address
  if (title && subtitle && !title.includes(subtitle)) return `${title}, ${subtitle}`
  return title || subtitle
}

async function readJson(res) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw Object.assign(new Error('Яндекс вернул ответ, который не удалось прочитать'), { status: 502 })
  }
}

function yandexError(res, data, fallback) {
  const detail = data?.message || data?.error || ''
  const status = res.status === 403 || res.status === 429 ? res.status : 502
  const message = detail ? `${fallback}: ${detail}` : fallback
  return Object.assign(new Error(message), { status })
}

export async function suggestPlaces(text) {
  const q = String(text || '').trim().slice(0, 80)
  if (q.length < 2) return []
  if (!suggestKey()) throw Object.assign(new Error('Не задан ключ API Геосаджеста'), { status: 503 })

  const url = new URL(SUGGEST_URL)
  url.searchParams.set('apikey', suggestKey())
  url.searchParams.set('text', q)
  url.searchParams.set('lang', 'ru')
  url.searchParams.set('results', '6')
  url.searchParams.set('countries', 'by')
  url.searchParams.set('print_address', '1')
  url.searchParams.set('attrs', 'uri')
  url.searchParams.set('highlight', '0')
  url.searchParams.set('bbox', BY_BBOX)

  const res = await fetch(url, { headers: yandexHeaders() })
  const data = await readJson(res)
  if (!res.ok) throw yandexError(res, data, 'Не удалось получить подсказки Яндекса')

  return (data.results || [])
    .map((item) => ({
      uri: safeUri(item.uri),
      name: suggestLabel(item),
      subtitle: item.subtitle?.text?.trim() || '',
    }))
    .filter((item) => item.name)
}

function geoObjectOf(data) {
  return data?.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject || null
}

export async function resolvePlace({ uri, text } = {}) {
  if (!geocoderKey()) throw Object.assign(new Error('Не задан ключ API Геокодера'), { status: 503 })

  const safe = safeUri(uri)
  const query = String(text || '').trim().slice(0, 120)
  if (!safe && query.length < 2) throw Object.assign(new Error('Нужен адрес или идентификатор места'), { status: 400 })

  const url = new URL(GEOCODE_URL)
  url.searchParams.set('apikey', geocoderKey())
  url.searchParams.set('format', 'json')
  url.searchParams.set('lang', 'ru_RU')
  url.searchParams.set('results', '1')
  url.searchParams.set('bbox', BY_BBOX)
  url.searchParams.set('rspn', '1')
  if (safe) url.searchParams.set('uri', safe)
  url.searchParams.set('geocode', query || safe)

  const res = await fetch(url, { headers: yandexHeaders() })
  const data = await readJson(res)
  if (!res.ok) throw yandexError(res, data, 'Не удалось определить координаты')

  const geo = geoObjectOf(data)
  const pos = String(geo?.Point?.pos || '').split(/\s+/)
  const lon = Number(pos[0])
  const lat = Number(pos[1])
  const country = geo?.metaDataProperty?.GeocoderMetaData?.Address?.country_code
  if (!geo || !inBelarus(lat, lon) || (country && country !== 'BY')) {
    throw Object.assign(new Error('Место должно быть в Беларуси'), { status: 400 })
  }

  const name = geo.metaDataProperty?.GeocoderMetaData?.text || geo.name || query
  return {
    id: `geo:${lat.toFixed(5)}:${lon.toFixed(5)}`,
    name,
    lat,
    lon,
  }
}
