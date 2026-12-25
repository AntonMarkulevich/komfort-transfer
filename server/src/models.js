import mongoose from 'mongoose'

const { Schema, model } = mongoose

export const Tariff = model('Tariff', new Schema({
  _id: String, // economy, comfort, business, minivan
  name: String,
  seats: Number,
  bags: Number,
  perKm: Number, // цена за километр
  airportPrice: Number, // фиксированная цена Аэропорт ↔ Минск
  base: Number, // посадка
  min: Number, // минимальная стоимость поездки
}, { timestamps: true }))

export const Order = model('Order', new Schema({
  from: String, to: String, fromName: String, toName: String, date: String, time: String, flight: String,
  tariff: String, passengers: Number, bags: Number, childSeat: Boolean,
  name: String, phone: String, comment: String,
  km: Number, price: Number,
  status: { type: String, enum: ['new', 'confirmed', 'cancelled'], default: 'new' },
}, { timestamps: true }))

export const Callback = model('Callback', new Schema({
  name: String, phone: String, time: String, comment: String,
  status: { type: String, enum: ['new', 'confirmed', 'cancelled'], default: 'new' },
}, { timestamps: true }))

// Начальные значения. Записываются только если тарифа ещё нет в базе,
// поэтому цены, изменённые через бота, при перезапуске не сбрасываются.
const defaults = [
  { _id: 'economy', name: 'Комфорт', seats: 3, bags: 2, perKm: 1, airportPrice: 50, base: 10, min: 35 },
  { _id: 'comfort', name: 'Комфорт +', seats: 3, bags: 3, perKm: 1.25, airportPrice: 65, base: 15, min: 45 },
  { _id: 'business', name: 'Бизнес', seats: 3, bags: 3, perKm: 2, airportPrice: 110, base: 30, min: 85 },
  { _id: 'minivan', name: 'Микроавтобус', seats: 7, bags: 10, perKm: 1.7, airportPrice: 95, base: 25, min: 65 },
]

export async function seedTariffs() {
  await Tariff.bulkWrite(defaults.map((t) => ({
    updateOne: { filter: { _id: t._id }, update: { $setOnInsert: t }, upsert: true },
  })))
}

export const getTariffs = async () => {
  const list = await Tariff.find().lean()
  return defaults.map((d) => list.find((t) => t._id === d._id)).filter(Boolean)
}
