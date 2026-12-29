<script setup>
import { places, tariffs } from '../data'
const facts = [[places.length - 1, 'городов на карте'], [tariffs.length, 'класса автомобилей'], ['24/7', 'приём заявок']]
const values = [
  ['Пунктуальность', 'Подача с запасом по времени и контроль прилётов по номеру рейса.'],
  ['Чистые машины', 'Салон убирается перед поездкой, в машине не курят.'],
  ['Вежливые водители', 'Помогут с чемоданами и не будут навязывать разговор.'],
  ['Понятная цена', 'Стоимость согласуется до поездки.'],
]
</script>

<template>
  <div class="wrap section">
    <h1>О компании</h1>
    <p class="lead">«Комфортный трансфер» отвозит людей в аэропорт Минск, встречает после перелёта и возит между городами Беларуси. Мы хотим, чтобы дорога была самой спокойной частью путешествия.</p>
    <div class="grid facts">
      <div v-for="([n, label], i) in facts" :key="label" class="card pop" :style="{ animationDelay: i * 150 + 'ms' }">
        <b>{{ n }}</b><span class="muted">{{ label }}</span>
      </div>
    </div>
    <h2 class="section">Наши правила</h2>
    <div class="grid">
      <article v-for="([title, text], i) in values" :key="title" v-reveal="i * 100" class="card lift"><h3>{{ title }}</h3><p class="muted">{{ text }}</p></article>
    </div>
  </div>
</template>

<style scoped>
.facts { margin-top: 28px; }
.facts b { display: block; font: 700 46px var(--display); }
.pop { animation: pop .6s cubic-bezier(.2, 1.4, .4, 1) both; }
@keyframes pop { from { opacity: 0; transform: scale(.8); } }
</style>
