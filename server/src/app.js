import express from 'express'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { Callback, Order, getTariffs } from './models.js'
import { calcPrice, distanceKm, placeById } from './pricing.js'
import { validateCallback, validateOrder } from './validate.js'
import { resolvePlace, suggestPlaces, yandexConfigured } from './yandex.js'

export function createApp({ notifyOrder, notifyCallback, corsOrigin, trustProxy = false }) {
  const app = express()
  if (trustProxy) app.set('trust proxy', 1)
  app.use(cors({ origin: corsOrigin }))
  app.use(express.json({ limit: '10kb' }))

  const limit = rateLimit({
    windowMs: 10 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
    message: { ok: false, message: 'Слишком много заявок, попробуйте позже' },
  })
  const placesLimit = rateLimit({
    windowMs: 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false,
    message: { ok: false, message: 'Слишком много запросов адреса, подождите немного' },
  })
  // Заявка уже сохранена в базе: сбой Telegram не должен отменять ответ клиенту.
  const safely = (promise) => Promise.resolve(promise).catch((e) => console.error('Telegram:', e.message))

  app.get('/api/health', (req, res) => res.json({ ok: true }))

  app.get('/api/places/suggest', placesLimit, async (req, res, next) => {
    try {
      if (!yandexConfigured()) return res.status(503).json({ ok: false, message: 'Поиск адресов Яндекса не настроен' })
      const items = await suggestPlaces(req.query.q)
      res.json({ ok: true, items })
    } catch (error) {
      next(error)
    }
  })

  app.get('/api/places/resolve', placesLimit, async (req, res, next) => {
    try {
      if (!yandexConfigured()) return res.status(503).json({ ok: false, message: 'Поиск адресов Яндекса не настроен' })
      const place = await resolvePlace({ uri: req.query.uri, text: req.query.text })
      res.json({ ok: true, place })
    } catch (error) {
      next(error)
    }
  })

  app.get('/api/prices', async (req, res) => {
    const tariffs = await getTariffs()
    res.json(tariffs.map((t) => ({ id: t._id, perKm: t.perKm, airportPrice: t.airportPrice, base: t.base, min: t.min })))
  })

  app.get('/api/quote', async (req, res) => {
    const { from, to, tariff } = req.query
    const t = (await getTariffs()).find((x) => x._id === tariff)
    if (!t || !placeById(from) || !placeById(to) || from === to) return res.status(400).json({ ok: false, message: 'Неверный маршрут или тариф' })
    res.json({ ok: true, km: distanceKm(from, to), price: calcPrice(t, from, to) })
  })

  app.post('/api/orders', limit, async (req, res) => {
    const { data, errors, tariff } = validateOrder(req.body, await getTariffs())
    if (Object.keys(errors).length) return res.status(400).json({ ok: false, message: Object.values(errors).join('. '), errors })
    // Цену всегда считает сервер, присланная клиентом игнорируется.
    const order = await Order.create({ ...data, km: distanceKm(data.from, data.to), price: calcPrice(tariff, data.from, data.to) })
    safely(notifyOrder?.(order))
    res.status(201).json({ ok: true, id: order.id, price: order.price })
  })

  app.post('/api/callbacks', limit, async (req, res) => {
    const { data, errors } = validateCallback(req.body)
    if (Object.keys(errors).length) return res.status(400).json({ ok: false, message: Object.values(errors).join('. '), errors })
    const callback = await Callback.create(data)
    safely(notifyCallback?.(callback))
    res.status(201).json({ ok: true, id: callback.id })
  })

  app.use((err, req, res, next) => {
    const status = err.status ?? 500
    if (status === 500) console.error(err)
    res.status(status).json({ ok: false, message: status === 500 ? 'Ошибка сервера' : 'Неверный запрос' })
  })
  return app
}
