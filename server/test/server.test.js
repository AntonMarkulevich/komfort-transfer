import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../src/app.js'
import { createBot } from '../src/bot.js'
import { Callback, Order, Tariff, seedTariffs } from '../src/models.js'

const ADMIN = 111
let mongo, server, url, bot
const sent = [] // всё, что бот «отправил» в Telegram

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await seedTariffs()
  const created = createBot({
    token: '1:test', adminIds: [ADMIN],
    botInfo: { id: 1, is_bot: true, first_name: 't', username: 'test_bot' },
  })
  bot = created.bot
  // Перехватываем запросы к Telegram, сеть не нужна.
  bot.api.config.use(async (prev, method, payload) => {
    sent.push({ method, ...payload })
    return { ok: true, result: true }
  })
  server = createApp({ ...created, corsOrigin: '*' }).listen(0)
  url = `http://localhost:${server.address().port}/api`
})
after(async () => {
  server.close()
  await mongoose.disconnect()
  await mongo.stop()
})

let n = 0
const from = (id) => ({ id, is_bot: false, first_name: 'u' })
const chat = (id) => ({ id, type: 'private', first_name: 'u' })
const say = (text, id = ADMIN) => bot.handleUpdate({
  update_id: ++n,
  message: {
    message_id: n, date: 0, chat: chat(id), from: from(id), text,
    entities: text.startsWith('/') ? [{ type: 'bot_command', offset: 0, length: text.split(' ')[0].length }] : undefined,
  },
})
const press = (data, id = ADMIN) => bot.handleUpdate({
  update_id: ++n,
  callback_query: { id: String(n), chat_instance: '1', from: from(id), data, message: { message_id: n, date: 0, chat: chat(id), text: 'x' } },
})
const quote = async (a, b) => (await (await fetch(`${url}/quote?from=${a}&to=${b}&tariff=comfort`)).json()).price
const post = (path, body) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

test('команда меняет цену за км, стоимость считается как км × цена за км', async () => {
  await say('/setkm comfort 2')
  const t = await Tariff.findById('comfort')
  const airport = await (await fetch(`${url}/quote?from=msq&to=minsk&tariff=comfort`)).json()
  assert.equal(airport.price, t.airportPrice)
  assert.equal((await (await fetch(`${url}/quote?from=minsk&to=msq&tariff=comfort`)).json()).price, t.airportPrice)
  const { km, price } = await (await fetch(`${url}/quote?from=minsk&to=brest&tariff=comfort`)).json()
  assert.equal(price, Math.round(km * 2))
})

test('ввод через кнопки, с проверкой числа', async () => {
  await press('edit:comfort:perKm')
  await say('abc')
  await say('1,5')
  const t = await Tariff.findById('comfort')
  assert.equal(t.perKm, 1.5)
  const { km, price } = await (await fetch(`${url}/quote?from=minsk&to=brest&tariff=comfort`)).json()
  assert.equal(price, Math.round(km * 1.5))
})

test('посторонний не может менять цены', async () => {
  await press('edit:comfort:perKm', 999)
  await say('1', 999)
  assert.equal((await Tariff.findById('comfort')).perKm, 1.5)
})

test('перезапуск не сбрасывает цены', async () => {
  await seedTariffs()
  assert.equal((await Tariff.findById('comfort')).perKm, 1.5)
})

test('заказ: цену считает сервер, админ получает уведомление и подтверждает', async () => {
  sent.length = 0
  const res = await post('/orders', {
    from: 'msq', to: 'minsk', date: '2099-01-01', time: '10:00', tariff: 'comfort',
    passengers: 2, bags: 1, name: 'Тест', phone: '+375291234567', agree: true, price: 1,
  })
  assert.equal(res.status, 201)
  const quoted = await (await fetch(`${url}/quote?from=msq&to=minsk&tariff=comfort`)).json()
  assert.equal((await res.json()).price, quoted.price)
  await new Promise((r) => setTimeout(r, 100))
  assert.ok(sent.some((m) => m.method === 'sendMessage' && m.chat_id === ADMIN && m.text.includes('Заказ')))
  const order = await Order.findOne()
  await press(`order:${order.id}:confirmed`)
  await press(`order:${order.id}:cancelled`)
  assert.equal((await Order.findById(order.id)).status, 'confirmed')
})

test('бот показывает заказы, подтверждает, отменяет и отдельно отдаёт принятые', async () => {
  const make = (name) => Order.create({
    from: 'minsk', to: 'brest', date: '2099-01-02', time: '11:00', tariff: 'comfort',
    passengers: 1, bags: 1, name, phone: '+375291234567', km: 410, price: 500, status: 'new',
  })
  const first = await make('Первый')
  const second = await make('Второй')

  sent.length = 0
  await say('/orders')
  const ordersText = sent.map((m) => m.text || '').join('\n')
  assert.match(ordersText, /Заказы:/)
  assert.match(ordersText, /Первый/)
  assert.ok(sent.some((m) => m.reply_markup?.inline_keyboard?.flat().some((b) => b.callback_data === `order:${first.id}:confirmed`)))

  await press(`order:${first.id}:confirmed`)
  await press(`order:${first.id}:cancelled`)
  assert.equal((await Order.findById(first.id)).status, 'confirmed')

  await press(`order:${second.id}:cancelled`)
  assert.equal((await Order.findById(second.id)).status, 'cancelled')

  sent.length = 0
  await say('/confirmed')
  const confirmedText = sent.map((m) => m.text || '').join('\n')
  assert.match(confirmedText, /Принятые заказы/)
  assert.match(confirmedText, /Первый/)
  assert.doesNotMatch(confirmedText, /Второй/)
})

test('бот показывает заказы звонков и отмечает их принятыми или отменёнными', async () => {
  const first = await Callback.create({ name: 'Звонок', phone: '+375291234567', time: 'Как можно скорее' })
  const second = await Callback.create({ name: 'Экскурсия', phone: '+375291111111', time: 'Экскурсия 26.12.2026', comment: 'Мирский замок' })

  sent.length = 0
  await say('/orders')
  const ordersText = sent.map((m) => m.text || '').join('\n')
  assert.match(ordersText, /Заказ звонка/)
  assert.match(ordersText, /Звонок/)
  assert.ok(sent.some((m) => m.reply_markup?.inline_keyboard?.flat().some((b) => b.text === 'Принят' && b.callback_data === `call:${first.id}:confirmed`)))
  assert.ok(sent.some((m) => m.reply_markup?.inline_keyboard?.flat().some((b) => b.text === 'Отменен' && b.callback_data === `call:${second.id}:cancelled`)))

  await press(`call:${first.id}:confirmed`)
  await press(`call:${first.id}:cancelled`)
  assert.equal((await Callback.findById(first.id)).status, 'confirmed')

  await press(`call:${second.id}:cancelled`)
  assert.equal((await Callback.findById(second.id)).status, 'cancelled')

  sent.length = 0
  await say('/confirmed')
  const confirmedText = sent.map((m) => m.text || '').join('\n')
  assert.match(confirmedText, /Звонок/)
  assert.doesNotMatch(confirmedText, /Экскурсия/)
})

test('неверные данные отклоняются', async () => {
  assert.equal((await post('/orders', { from: 'msq', to: 'msq' })).status, 400)
  assert.equal((await post('/callbacks', { name: '', phone: '1' })).status, 400)
  assert.equal((await post('/callbacks', { name: 'А', phone: '+375291234567' })).status, 201)
})

test('поиск адреса без ключей Яндекса недоступен', async () => {
  const saved = {
    common: process.env.YANDEX_API_KEY,
    suggest: process.env.YANDEX_SUGGEST_KEY,
    geocoder: process.env.YANDEX_GEOCODER_KEY,
  }
  delete process.env.YANDEX_API_KEY
  delete process.env.YANDEX_SUGGEST_KEY
  delete process.env.YANDEX_GEOCODER_KEY
  try {
    const res = await fetch(`${url}/places/suggest?q=Немига`)
    assert.equal(res.status, 503)
  } finally {
    if (saved.common != null) process.env.YANDEX_API_KEY = saved.common
    if (saved.suggest != null) process.env.YANDEX_SUGGEST_KEY = saved.suggest
    if (saved.geocoder != null) process.env.YANDEX_GEOCODER_KEY = saved.geocoder
  }
})
