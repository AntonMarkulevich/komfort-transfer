import { placeById } from './pricing.js'

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const phoneOk = (v) => {
  const digits = v.replace(/\D/g, '').length
  return digits >= 9 && digits <= 15
}

// Текущие дата и время в Минске в формате "2026-12-23 15:06".
export const minskNow = () => new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Minsk' }).slice(0, 16)

export function validateOrder(body = {}, tariffs) {
  const data = {
    from: text(body.from, 40), to: text(body.to, 40),
    fromName: text(body.fromName, 120), toName: text(body.toName, 120),
    date: text(body.date, 10), time: text(body.time, 5),
    flight: text(body.flight, 20), tariff: text(body.tariff, 20), passengers: Number(body.passengers),
    bags: Number(body.bags), childSeat: body.childSeat === true, name: text(body.name, 80),
    phone: text(body.phone, 30), comment: text(body.comment, 500),
  }
  const errors = {}
  const tariff = tariffs.find((t) => t._id === data.tariff)
  if (!placeById(data.from)) errors.from = 'Неизвестный пункт отправления'
  if (!placeById(data.to) || data.to === data.from) errors.to = 'Неверный пункт назначения'
  if (!tariff) errors.tariff = 'Неизвестный тариф'
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(data.date) && !Number.isNaN(Date.parse(data.date))
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)
  if (!validDate) errors.date = 'Неверная дата'
  if (!validTime) errors.time = 'Неверное время'
  if (validDate && validTime && `${data.date} ${data.time}` < minskNow()) errors.date = 'Это время уже прошло'
  if (tariff) {
    if (!Number.isInteger(data.passengers) || data.passengers < 1 || data.passengers > tariff.seats) errors.passengers = 'Неверное число пассажиров'
    if (!Number.isInteger(data.bags) || data.bags < 0 || data.bags > tariff.bags) errors.bags = 'Неверное число мест багажа'
  }
  if (!data.name) errors.name = 'Нужно имя'
  if (!phoneOk(data.phone)) errors.phone = 'Неверный телефон'
  if (body.agree !== true) errors.agree = 'Нужно согласие на обработку данных'
  return { data, errors, tariff }
}

export function validateCallback(body = {}) {
  const data = { name: text(body.name, 80), phone: text(body.phone, 30), time: text(body.time, 40), comment: text(body.comment, 500) }
  const errors = {}
  if (!data.name) errors.name = 'Нужно имя'
  if (!phoneOk(data.phone)) errors.phone = 'Неверный телефон'
  return { data, errors }
}
