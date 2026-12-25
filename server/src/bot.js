import { Bot, InlineKeyboard } from 'grammy'
import { Callback, Order, Tariff, getTariffs } from './models.js'
import { placeById } from './pricing.js'

const FIELDS = {
  perKm: { label: 'Цена за км', command: 'setkm', min: 0.01, max: 100 },
  airportPrice: { label: 'Аэропорт ↔ Минск', command: 'setairport', min: 1, max: 10000 },
  base: { label: 'Посадка', command: 'setbase', min: 0, max: 10000 },
  min: { label: 'Минимум за поездку', command: 'setmin', min: 0, max: 10000 },
}
const STATUS = { new: 'новый', confirmed: 'подтверждён ✅', cancelled: 'отменён ❌' }
const TARIFF_NAMES = { economy: 'Комфорт', comfort: 'Комфорт +', business: 'Бизнес', minivan: 'Микроавтобус' }
const PAGE = 8
const LIST_TITLE = { all: 'Заказы', new: 'Новые заказы', confirmed: 'Принятые заказы', cancelled: 'Отменённые заказы' }
const LIST_EMPTY = { all: 'Заказов пока нет.', new: 'Новых заказов пока нет.', confirmed: 'Принятых заказов пока нет.', cancelled: 'Отменённых заказов пока нет.' }

function parseValue(raw, field) {
  if (!/^\d+([.,]\d{1,2})?$/.test(raw?.trim() ?? '')) return null
  const value = Number(raw.trim().replace(',', '.'))
  return value >= FIELDS[field].min && value <= FIELDS[field].max ? value : null
}

const card = (t) =>
  `${t.name} (${t._id})\n` +
  Object.entries(FIELDS).map(([key, f]) => `  ${f.label}: ${t[key]} BYN`).join('\n')

const orderId = (o) => String(o._id ?? o.id)

export const orderText = (o) => [
  `🚕 Заказ №${orderId(o).slice(-6)}: ${STATUS[o.status] ?? o.status}`,
  `${o.fromName || placeById(o.from)?.name} → ${o.toName || placeById(o.to)?.name} (${o.km} км)`,
  `Когда: ${o.date.split('-').reverse().join('.')} в ${o.time}`,
  `Тариф: ${TARIFF_NAMES[o.tariff] ?? o.tariff}, ${o.price} BYN`,
  `Пассажиров: ${o.passengers}, багаж: ${o.bags}${o.childSeat ? ', нужно детское кресло' : ''}`,
  o.flight && `Рейс: ${o.flight}`,
  `Клиент: ${o.name}, ${o.phone}`,
  o.comment && `Комментарий: ${o.comment}`,
].filter(Boolean).join('\n')

const orderButtons = (o) =>
  new InlineKeyboard().text('Подтвердить', `order:${orderId(o)}:confirmed`).text('Отменить', `order:${orderId(o)}:cancelled`)

const requestStatus = (item) => item.status || 'new'

export const callbackText = (c) => [
  `📞 Заказ звонка №${orderId(c).slice(-6)}: ${STATUS[requestStatus(c)] ?? requestStatus(c)}`,
  `Клиент: ${c.name}, ${c.phone}`,
  `Когда: ${c.time || 'как можно скорее'}`,
  c.comment && `Комментарий: ${c.comment}`,
].filter(Boolean).join('\n')

const callbackButtons = (c) =>
  new InlineKeyboard().text('Принят', `call:${orderId(c)}:confirmed`).text('Отменен', `call:${orderId(c)}:cancelled`)

const statusFilter = (kind) => {
  if (kind === 'all') return {}
  if (kind === 'new') return { $or: [{ status: 'new' }, { status: { $exists: false } }] }
  return { status: kind }
}

const ordersMenu = () => new InlineKeyboard()
  .text('Новые', 'orders:new:0').text('Принятые', 'orders:confirmed:0').row()
  .text('Все заказы', 'orders:all:0')

export function createBot({ token, adminIds, botInfo }) {
  const bot = new Bot(token, botInfo ? { botInfo } : undefined)
  const waiting = new Map() // id администратора -> какое значение он сейчас вводит

  // /id доступна всем: так администратор узнаёт свой идентификатор.
  bot.command('id', (ctx) => ctx.reply(`Ваш Telegram ID: ${ctx.from.id}`))

  // Всё остальное только для администраторов и только в личном чате.
  bot.use(async (ctx, next) => {
    if (adminIds.includes(ctx.from?.id) && ctx.chat?.type === 'private') return next()
    if (ctx.callbackQuery) return ctx.answerCallbackQuery('Нет доступа')
    if (ctx.message && ctx.chat.type === 'private') await ctx.reply('Нет доступа. Отправьте /id и передайте номер владельцу сервиса.')
  })

  const menu = async () => {
    const kb = new InlineKeyboard()
    for (const t of await getTariffs()) kb.text(t.name, `tariff:${t._id}`).row()
    return kb
  }
  const tariffMenu = (id) => {
    const kb = new InlineKeyboard()
    for (const [key, f] of Object.entries(FIELDS)) kb.text(f.label, `edit:${id}:${key}`).row()
    return kb.text('« Все тарифы', 'menu')
  }

  async function save(ctx, id, field, raw) {
    const value = parseValue(raw, field)
    const { label, min, max } = FIELDS[field]
    if (value === null) {
      await ctx.reply(`Нужно число от ${min} до ${max}, например 1.5`)
      return false
    }
    const t = await Tariff.findByIdAndUpdate(id, { [field]: value }, { returnDocument: 'after' }).lean()
    if (!t) {
      await ctx.reply('Такого тарифа нет. Доступны: economy, comfort, business, minivan')
      return false
    }
    await ctx.reply(`Сохранено. ${t.name}, ${label.toLowerCase()}: ${value} BYN`, { reply_markup: tariffMenu(id) })
    return true
  }

  bot.on('message:text', async (ctx, next) => {
    if (ctx.message.text.startsWith('/')) {
      waiting.delete(ctx.from.id) // любая команда отменяет ввод
      return next()
    }
    const state = waiting.get(ctx.from.id)
    if (!state) return ctx.reply('Выберите тариф:', { reply_markup: await menu() })
    if (await save(ctx, state.tariff, state.field, ctx.message.text)) waiting.delete(ctx.from.id)
  })

  bot.command(['start', 'menu'], async (ctx) => {
    await ctx.reply(
      'Настройка цен «Комфортный трансфер».\n\n' +
      '/prices все цены\n/orders все заказы\n/confirmed принятые заказы\n' +
      '/setkm comfort 1.4 цена за км\n/setairport comfort 70 фикс до аэропорта\n' +
      '/setbase comfort 15 посадка\n/setmin comfort 45 минимум\n/cancel отменить ввод\n\n' +
      'Или выберите тариф кнопкой:', { reply_markup: await menu() })
    await ctx.reply('Заказы:', { reply_markup: ordersMenu() })
  })
  bot.command('cancel', (ctx) => ctx.reply('Ввод отменён.'))
  bot.command('prices', async (ctx) => ctx.reply((await getTariffs()).map(card).join('\n\n'), { reply_markup: await menu() }))

  for (const [field, f] of Object.entries(FIELDS)) {
    bot.command(f.command, async (ctx) => {
      const [id, raw] = ctx.match.trim().split(/\s+/)
      if (!id || !raw) return ctx.reply(`Формат: /${f.command} comfort 10`)
      await save(ctx, id.toLowerCase(), field, raw)
    })
  }

  async function sendOrderList(ctx, kind, page = 0) {
    const filter = statusFilter(kind)
    const [orders, calls] = await Promise.all([
      Order.find(filter).lean(),
      Callback.find(filter).lean(),
    ])
    const items = [
      ...orders.map((doc) => ({ type: 'order', doc })),
      ...calls.map((doc) => ({ type: 'call', doc })),
    ].sort((a, b) => new Date(b.doc.createdAt) - new Date(a.doc.createdAt))
    if (!items.length) return ctx.reply(LIST_EMPTY[kind], { reply_markup: ordersMenu() })
    const slice = items.slice(page * PAGE, page * PAGE + PAGE)
    await ctx.reply(`${LIST_TITLE[kind]}: ${items.length}`)
    for (const item of slice) {
      if (item.type === 'order') {
        await ctx.reply(orderText(item.doc), requestStatus(item.doc) === 'new' ? { reply_markup: orderButtons(item.doc) } : {})
      } else {
        await ctx.reply(callbackText(item.doc), requestStatus(item.doc) === 'new' ? { reply_markup: callbackButtons(item.doc) } : {})
      }
    }
    const nav = ordersMenu()
    if ((page + 1) * PAGE < items.length) nav.row().text('Показать ещё', `orders:${kind}:${page + 1}`)
    await ctx.reply('Другой список:', { reply_markup: nav })
  }

  bot.command('orders', (ctx) => sendOrderList(ctx, 'all'))
  bot.command('confirmed', (ctx) => sendOrderList(ctx, 'confirmed'))

  bot.callbackQuery('menu', async (ctx) => {
    waiting.delete(ctx.from.id)
    await ctx.answerCallbackQuery()
    await ctx.reply('Выберите тариф:', { reply_markup: await menu() })
  })
  bot.callbackQuery(/^tariff:(\w+)$/, async (ctx) => {
    waiting.delete(ctx.from.id)
    await ctx.answerCallbackQuery()
    const t = await Tariff.findById(ctx.match[1]).lean()
    if (t) await ctx.reply(`${card(t)}\n\nЧто изменить?`, { reply_markup: tariffMenu(t._id) })
  })
  bot.callbackQuery(/^edit:(\w+):(\w+)$/, async (ctx) => {
    const [, tariff, field] = ctx.match
    await ctx.answerCallbackQuery()
    if (!FIELDS[field]) return
    waiting.set(ctx.from.id, { tariff, field })
    await ctx.reply(`${FIELDS[field].label}: отправьте новое значение в BYN (или /cancel).`)
  })
  bot.callbackQuery(/^orders:(all|new|confirmed|cancelled):(\d+)$/, async (ctx) => {
    await ctx.answerCallbackQuery()
    await sendOrderList(ctx, ctx.match[1], Number(ctx.match[2]))
  })
  async function decide(ctx, Model, textOf, missing, accepted, rejected) {
    const [, id, status] = ctx.match
    // Меняем только новую заявку, чтобы два администратора не перетёрли решения друг друга.
    const updated = await Model.findOneAndUpdate(
      { _id: id, $or: [{ status: 'new' }, { status: { $exists: false } }] },
      { status },
      { returnDocument: 'after' },
    )
    const item = await Model.findById(id)
    if (!item) {
      await ctx.answerCallbackQuery(missing)
      return
    }
    const done = updated && item.status === status
    await ctx.answerCallbackQuery(done ? (status === 'confirmed' ? accepted : rejected) : 'Заявка уже обработана')
    const text = textOf(item)
    try {
      await ctx.editMessageText(text, { reply_markup: { inline_keyboard: [] } })
    } catch {
      await ctx.reply(text)
    }
  }

  bot.callbackQuery(/^order:([a-f\d]{24}):(confirmed|cancelled)$/, (ctx) =>
    decide(ctx, Order, orderText, 'Заказ не найден', 'Заказ подтверждён', 'Заказ отменён'))
  bot.callbackQuery(/^call:([a-f\d]{24}):(confirmed|cancelled)$/, (ctx) =>
    decide(ctx, Callback, callbackText, 'Заявка не найдена', 'Заявка принята', 'Заявка отменена'))

  bot.catch((e) => console.error('Ошибка бота:', e.error))

  const broadcast = async (text, extra) => {
    const results = await Promise.allSettled(adminIds.map((id) => bot.api.sendMessage(id, text, extra)))
    for (const r of results) if (r.status === 'rejected') console.error('Не доставлено:', r.reason.message)
  }
  return {
    bot,
    notifyOrder: (o) => broadcast(orderText(o), { reply_markup: orderButtons(o) }),
    notifyCallback: (c) => broadcast(callbackText(c), { reply_markup: callbackButtons(c) }),
  }
}
