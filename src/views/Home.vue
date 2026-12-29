<script setup>
import { distanceKm, placeById, tariffs } from '../data'
import { loadRates, rateOf, ratesPending, trackQuotes } from '../composables/prices'
import { callbackOpen } from '../composables/callback'
import { form } from '../composables/trip'
import BelarusMap from '../components/BelarusMap.vue'
import AirportCard from '../components/AirportCard.vue'
import PriceValue from '../components/PriceValue.vue'
import Spinner from '../components/Spinner.vue'

const popular = ['brest', 'grodno', 'gomel', 'mogilev', 'vitebsk', 'bobruisk', 'pinsk', 'orsha']
trackQuotes(() => [
  [form.from, form.to, form.tariff],
  ...popular.map((id) => ['minsk', id, 'economy']),
])
loadRates()

const features = [
  ['✈', 'Встреча в аэропорту', 'Водитель следит за номером рейса и ждёт с табличкой, даже если самолёт задержался.'],
  ['⏱', 'Подача вовремя', 'В аэропорт выезжаем с запасом: вы успеваете на регистрацию без спешки.'],
  ['⇄', 'Между городами', 'Поездки от двери до двери по всей стране без пересадок.'],
  ['₽', 'Цена заранее', 'Расчёт стоимости виден в форме ещё до отправки заявки.'],
  ['☺', 'Детские кресла', 'Подготовим кресло по возрасту ребёнка, если указать это в заказе.'],
  ['▣', 'Багаж и группы', 'Микроавтобус для семьи или команды до 7 человек.'],
]
const steps = [
  ['Выберите маршрут', 'Откуда, куда, дата и время.'],
  ['Выберите класс авто', 'Комфорт, комфорт +, бизнес или микроавтобус.'],
  ['Дождитесь подтверждения', 'Оператор перезвонит и назовёт машину и водителя.'],
  ['Поезжайте', 'Оплата после поездки картой или наличными.'],
]
</script>

<template>
  <div>
    <section class="wrap hero" aria-labelledby="hero-title">
      <div class="intro">
        <h1 id="hero-title">Трансфер из аэропорта Минск и&nbsp;по Беларуси <em>без суеты</em></h1>
        <p class="lead">Встретим после прилёта, отвезём к рейсу и довезём между городами. Выберите пункты на карте — цена появится сразу.</p>
        <Transition name="page" mode="out-in">
          <div :key="form.from + form.to" class="quote card">
            <span>{{ placeById(form.from)?.name }} → {{ placeById(form.to)?.name }}</span>
            <b>≈ <PriceValue :from="form.from" :to="form.to" :tariff="form.tariff" suffix=" BYN" /></b>
            <small class="muted">{{ distanceKm(form.from, form.to) }} км</small>
          </div>
        </Transition>
        <div class="actions">
          <RouterLink class="btn" to="/order">Оформить эту поездку</RouterLink>
          <RouterLink class="btn ghost" to="/tariffs">Тарифы</RouterLink>
        </div>
      </div>
      <div class="card mapcard"><BelarusMap /></div>
    </section>

    <section class="wrap section bento">
      <AirportCard v-reveal />
      <article v-reveal="120" class="card between">
        <h2>Между городами</h2>
        <p class="muted">Популярные маршруты. Нажмите, и мы перенесём их в форму.</p>
        <div class="chips">
          <RouterLink v-for="id in popular" :key="id" :to="{ path: '/order', query: { from: 'minsk', to: id } }">
            Минск → {{ placeById(id).name }} <b><PriceValue from="minsk" :to="id" tariff="economy" suffix=" BYN" /></b>
          </RouterLink>
        </div>
      </article>
    </section>

    <section class="wrap section">
      <h2 v-reveal>Что мы умеем</h2>
      <div class="grid three">
        <article v-for="([icon, title, text], i) in features" :key="title" v-reveal="(i % 3) * 120" class="card lift feature">
          <span class="icon">{{ icon }}</span><h3>{{ title }}</h3><p class="muted">{{ text }}</p>
        </article>
      </div>
    </section>

    <section class="wrap section">
      <h2 v-reveal>Как это работает</h2>
      <ol class="grid steps">
        <li v-for="([title, text], i) in steps" :key="title" v-reveal="i * 140"><h3>{{ title }}</h3><p class="muted">{{ text }}</p></li>
      </ol>
    </section>

    <section class="wrap section">
      <h2 v-reveal>Четыре класса поездки</h2>
      <div class="grid">
        <RouterLink v-for="(t, i) in tariffs" :key="t.id" v-reveal="i * 100" class="card lift" :to="{ path: '/order', query: { tariff: t.id } }">
          <h3>{{ t.name }}</h3><p class="muted">{{ t.car }}</p>
          <b v-if="ratesPending()"><Spinner size="sm" label="Загружаем тариф" /></b>
          <b v-else>{{ rateOf(t.id)?.perKm ?? '—' }} BYN/км</b>
        </RouterLink>
      </div>
    </section>

    <section class="wrap section">
      <div v-reveal class="cta">
        <div><h2>Не хотите заполнять форму?</h2><p>Оставьте номер, и мы оформим заказ по телефону.</p></div>
        <button class="btn" type="button" @click="callbackOpen = true">Заказать звонок</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px; align-items: center; padding-top: 40px; }
.intro { animation: rise .8s both; min-width: 0; }
h1 { font-size: clamp(34px, 4.3vw, 54px); }
h1 em { font-style: normal; background: linear-gradient(90deg, var(--accent), var(--air), var(--accent)); background-size: 200%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: shine 6s linear infinite; }
@keyframes shine { to { background-position: 200%; } }
@keyframes rise { from { opacity: 0; transform: translateY(30px); } }
.mapcard { animation: rise .8s .15s both; padding: 16px; }
.quote { display: grid; margin-block: 20px; }
.quote b { font-size: 34px; letter-spacing: -.03em; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
.bento { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 20px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chips a { background: var(--soft); border-radius: 99px; padding: 9px 16px; transition: .25s; }
.chips a:hover { background: var(--accent); color: var(--on-accent); transform: translateY(-3px); }
.three { grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); }
.icon { display: inline-grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--soft); color: var(--accent); font-size: 22px; margin-bottom: 14px; transition: transform .4s, background .4s; }
.feature:hover .icon { transform: rotate(-10deg) scale(1.12); background: var(--accent); color: var(--on-accent); }
.steps { list-style: none; padding: 0; counter-reset: step; }
.steps li { counter-increment: step; border-top: 3px solid var(--line); padding-top: 16px; }
.steps li::before { content: counter(step); display: block; font-size: 44px; font-weight: 800; color: var(--accent); }
.cta { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; justify-content: space-between; background: linear-gradient(120deg, #2b4bff, #6a2fe0); color: #fff; border-radius: 32px; padding: 36px; }
.cta h2, .cta p { margin: 0 0 6px; }
.cta .btn { background: #fff; border-color: #fff; color: #1b2a9c; }
@media (max-width: 900px) { .hero, .bento { grid-template-columns: minmax(0, 1fr); } }
</style>
