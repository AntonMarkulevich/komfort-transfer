// Запросы к API. В разработке Vite проксирует /api на порт 3000.
// VITE_API_URL нужен, если сайт и сервер стоят на разных адресах.

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const paths = { order: '/api/orders', callback: '/api/callbacks' }

async function readJson(res) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Сервер вернул ответ, который не удалось прочитать')
  }
}

export async function fetchPrices() {
  const res = await fetch(`${API}/api/prices`)
  const data = await readJson(res)
  if (!res.ok || !Array.isArray(data)) throw new Error('Не удалось загрузить тарифы')
  return data
}

export async function fetchPlaceSuggest(query) {
  const params = new URLSearchParams({ q: query })
  const res = await fetch(`${API}/api/places/suggest?${params}`)
  const data = await readJson(res)
  if (!res.ok || !Array.isArray(data.items)) {
    throw new Error(data?.message || 'Не удалось получить подсказки адреса')
  }
  return data.items
}

export async function resolvePlace({ uri, text }) {
  const params = new URLSearchParams()
  if (uri) params.set('uri', uri)
  if (text) params.set('text', text)
  const res = await fetch(`${API}/api/places/resolve?${params}`)
  const data = await readJson(res)
  if (!res.ok || !data.place?.id) {
    throw new Error(data?.message || 'Не удалось определить выбранное место')
  }
  return data.place
}

export async function fetchQuote(from, to, tariff) {
  const query = new URLSearchParams({ from, to, tariff })
  const res = await fetch(`${API}/api/quote?${query}`)
  const data = await readJson(res)
  if (!res.ok || data == null || typeof data !== 'object' || data.price == null) {
    throw new Error(data?.message || 'Не удалось рассчитать цену')
  }
  return data
}

export async function sendRequest(type, payload) {
  const path = paths[type]
  if (!path) throw new Error('Неизвестный тип заявки')
  let res
  try {
    res = await fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error('Нет связи с сервером. Попробуйте ещё раз или позвоните нам.')
  }
  const data = await readJson(res)
  if (!res.ok) throw new Error(data?.message || 'Не удалось отправить заявку')
  return data
}
