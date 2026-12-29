// Города, контакты и описание классов. Цены поездок приходят с API сервера.

export const company = {
  phone: '+375 (44) 554 6465',
  email: 'MolniyaMakvin1306@yandex.by',
  legalName: 'ООО "МОЛНИЯ МАКВИН"',
  address: 'Беларусь, г. Минск, ул. Смоленская, дом 52, оф. 14, 220037',
  unp: '193879317',
  bank: 'Текущий (расчетный): BY58ALFA30122H09820010270000 в BYN в ЗАО «Альфа-Банк», БИК: ALFABY2X',
}

// x, y: положение точки на карте (пиксели присланной картинки).
export const places = [
  { id: 'msq', name: 'Аэропорт Минск (MSQ)', code: 'MSQ', lat: 53.882, lon: 28.031, x: 441, y: 372, side: 'r', major: true },
  { id: 'minsk', name: 'Минск', code: 'МНС', lat: 53.902, lon: 27.561, x: 401, y: 367, side: 'b', major: true },
  { id: 'brest', name: 'Брест', code: 'БРТ', lat: 52.097, lon: 23.688, x: 80, y: 661, side: 'b', major: true },
  { id: 'grodno', name: 'Гродно', code: 'ГРД', lat: 53.678, lon: 23.829, x: 83, y: 429, side: 'r', major: true },
  { id: 'gomel', name: 'Гомель', code: 'ГМЛ', lat: 52.441, lon: 30.987, x: 732, y: 538, side: 't', major: true },
  { id: 'mogilev', name: 'Могилёв', code: 'МГЛ', lat: 53.900, lon: 30.331, x: 645, y: 339, side: 'r', major: true },
  { id: 'vitebsk', name: 'Витебск', code: 'ВТБ', lat: 55.190, lon: 30.205, x: 598, y: 148, side: 'b', major: true },
  { id: 'bobruisk', name: 'Бобруйск', code: 'ББР', lat: 53.145, lon: 29.225, x: 558, y: 450, side: 'r', major: true },
  { id: 'baranovichi', name: 'Барановичи', code: 'БРН', lat: 53.132, lon: 26.014, x: 279, y: 490, side: 't', major: true },
  { id: 'borisov', name: 'Борисов', code: 'БРС', lat: 54.228, lon: 28.505, x: 475, y: 310, side: 'r', major: true },
  { id: 'pinsk', name: 'Пинск', code: 'ПНС', lat: 52.122, lon: 26.095, x: 296, y: 636, side: 't', major: true },
  { id: 'orsha', name: 'Орша', code: 'ОРШ', lat: 54.508, lon: 30.417, x: 636, y: 248, side: 'l', major: true },
  { id: 'mozyr', name: 'Мозырь', code: 'МЗР', lat: 52.049, lon: 29.246, x: 585, y: 622, side: 't', major: true },
  { id: 'polotsk', name: 'Полоцк', code: 'ПЛЦ', lat: 55.485, lon: 28.768, x: 478, y: 123, side: 'r', major: true },
  { id: 'lida', name: 'Лида', code: 'ЛДА', lat: 53.888, lon: 25.300, x: 207, y: 387, side: 't', major: true },
  { id: 'soligorsk', name: 'Солигорск', code: 'СЛГ', lat: 52.788, lon: 27.542, x: 419, y: 527, side: 'b', major: true },
  { id: 'molodechno', name: 'Молодечно', code: 'МЛД', lat: 54.317, lon: 26.854, x: 335, y: 312, side: 'b', major: true },
  { id: 'novopolotsk', name: 'Новополоцк', code: 'НПЛ', lat: 55.532, lon: 28.657, x: 451, y: 121, side: 'b', major: false },
  { id: 'braslav', name: 'Браслав', code: 'БРЛ', lat: 55.641, lon: 27.042, x: 335, y: 118, side: 't', major: false },
  { id: 'gorodok', name: 'Городок', code: 'ГДК', lat: 55.462, lon: 29.992, x: 585, y: 118, side: 't', major: false },
  { id: 'glubokoe', name: 'Глубокое', code: 'ГЛБ', lat: 55.139, lon: 27.690, x: 397, y: 182, side: 'r', major: false },
  { id: 'lepel', name: 'Лепель', code: 'ЛПЛ', lat: 54.881, lon: 28.699, x: 485, y: 220, side: 'r', major: false },
  { id: 'shklov', name: 'Шклов', code: 'ШКЛ', lat: 54.213, lon: 30.291, x: 622, y: 289, side: 'b', major: false },
  { id: 'smorgon', name: 'Сморгонь', code: 'СМГ', lat: 54.484, lon: 26.400, x: 280, y: 272, side: 'b', major: false },
  { id: 'zhodino', name: 'Жодино', code: 'ЖДН', lat: 54.098, lon: 28.333, x: 464, y: 328, side: 'b', major: false },
  { id: 'stolbtsy', name: 'Столбцы', code: 'СТЛ', lat: 53.479, lon: 26.743, x: 335, y: 432, side: 'l', major: false },
  { id: 'slonim', name: 'Слоним', code: 'СЛН', lat: 53.093, lon: 25.319, x: 220, y: 494, side: 'b', major: false },
  { id: 'slutsk', name: 'Слуцк', code: 'СЛЦ', lat: 53.027, lon: 27.560, x: 414, y: 490, side: 'r', major: false },
  { id: 'zhlobin', name: 'Жлобин', code: 'ЖЛБ', lat: 52.893, lon: 30.024, x: 639, y: 483, side: 'b', major: false },
  { id: 'svetlogorsk', name: 'Светлогорск', code: 'СВГ', lat: 52.633, lon: 29.734, x: 614, y: 524, side: 'b', major: false },
  { id: 'rechitsa', name: 'Речица', code: 'РЧЦ', lat: 52.364, lon: 30.395, x: 681, y: 561, side: 'l', major: false },
  { id: 'kostyukovichi', name: 'Костюковичи', code: 'КСТ', lat: 53.352, lon: 32.051, x: 799, y: 380, side: 'b', major: false },
  { id: 'dobrush', name: 'Добруш', code: 'ДБР', lat: 52.420, lon: 31.316, x: 767, y: 534, side: 'b', major: false },
  { id: 'yelsk', name: 'Ельск', code: 'ЕЛС', lat: 51.814, lon: 29.152, x: 579, y: 657, side: 'l', major: false },
  { id: 'kobrin', name: 'Кобрин', code: 'КБР', lat: 52.214, lon: 24.364, x: 145, y: 637, side: 't', major: false },
]

export const tariffs = [
  { id: 'economy', name: 'Комфорт', car: 'Skoda Octavia, VW Polo', seats: 3, bags: 2, base: 10, perKm: 1, min: 35,
    features: ['Кондиционер', 'Помощь с багажом', '30 минут ожидания в аэропорту'] },
  { id: 'comfort', name: 'Комфорт +', car: 'Toyota Camry, Kia K5, Hongqi E-QM5', seats: 3, bags: 3, base: 15, perKm: 1.25, min: 45, popular: true,
    features: ['Просторный салон', 'Вода и зарядка', '45 минут ожидания в аэропорту', 'Встреча с табличкой'] },
  { id: 'business', name: 'Бизнес', car: 'Mercedes E-класса, BMW 5', seats: 3, bags: 3, base: 30, perKm: 2, min: 85,
    features: ['Кожаный салон', 'Водитель в деловой одежде', '60 минут ожидания в аэропорту', 'Wi-Fi и вода'] },
  { id: 'minivan', name: 'Микроавтобус', car: 'Mercedes V-класса, VW Multivan', seats: 7, bags: 10, base: 25, perKm: 1.7, min: 65,
    features: ['До 7 пассажиров', 'Большой багажник', '45 минут ожидания в аэропорту', 'Детские кресла по запросу'] },
]

const customPlaces = new Map()

export function rememberPlace(place) {
  if (!place?.id) return
  customPlaces.set(place.id, place)
  try { sessionStorage.setItem('komfort-places', JSON.stringify([...customPlaces.values()])) } catch { /* хранилище может быть недоступно */ }
}

try {
  for (const place of JSON.parse(sessionStorage.getItem('komfort-places') || '[]')) customPlaces.set(place.id, place)
} catch { /* пустой или повреждённый список не мешает выбору городов */ }

export function geoPlace(id) {
  const match = /^geo:(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?)$/.exec(String(id || ''))
  if (!match) return null
  const lat = Number(match[1])
  const lon = Number(match[2])
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  return { id, name: customPlaces.get(id)?.name || 'Выбранная точка', lat, lon }
}

export const placeById = (id) => places.find((p) => p.id === id) || customPlaces.get(id) || geoPlace(id)

// Оценка расстояния по прямой с поправкой на дороги (+25%).
export function distanceKm(fromId, toId) {
  const a = placeById(fromId)
  const b = placeById(toId)
  if (!a || !b || a === b) return 0
  const rad = (d) => (d * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 1.25)
}

