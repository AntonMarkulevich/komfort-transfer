import mongoose from 'mongoose'
import { createApp } from './app.js'
import { createBot } from './bot.js'
import { seedTariffs } from './models.js'

const { BOT_TOKEN, ADMIN_IDS = '', MONGO_URL, PORT = 3000, CORS_ORIGIN = 'http://localhost:5173', TRUST_PROXY } = process.env
if (!BOT_TOKEN || !MONGO_URL) throw new Error('Заполните BOT_TOKEN и MONGO_URL в файле .env')

const adminIds = ADMIN_IDS.split(',').map((s) => Number(s.trim())).filter(Boolean)
if (!adminIds.length) console.warn('ADMIN_IDS пуст: отправьте боту /id, впишите номер в .env и перезапустите.')

await mongoose.connect(MONGO_URL)
await seedTariffs()

const { bot, notifyOrder, notifyCallback } = createBot({ token: BOT_TOKEN, adminIds })
const app = createApp({
  notifyOrder, notifyCallback,
  corsOrigin: CORS_ORIGIN.split(',').map((s) => s.trim()),
  trustProxy: TRUST_PROXY === 'true',
})
const server = app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`))

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    server.close()
    await bot.stop()
    await mongoose.disconnect()
    process.exit(0)
  })
}

// Long polling: домен и HTTPS для самого бота не нужны.
await bot.start({ onStart: (me) => console.log(`Бот @${me.username} запущен`) })
