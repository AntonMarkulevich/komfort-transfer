<script setup>
import { company } from '../data'
import { phoneHref } from '../seo'
import Logo from './Logo.vue'

const links = [
  ['/', 'Главная'], ['/directions', 'Направления'], ['/tariffs', 'Тарифы'], ['/order', 'Онлайн-заказ'],
  ['/services', 'Услуги'], ['/about', 'О нас'], ['/contacts', 'Контакты'],
]
</script>

<template>
  <footer>
    <div class="wrap">
      <div class="row">
        <Logo />
        <nav aria-label="Меню в подвале">
          <RouterLink v-for="[to, label] in links" :key="to" :to="to">{{ label }}</RouterLink>
        </nav>
        <p>
          <a :href="phoneHref()">{{ company.phone }}</a>
          ·
          <a :href="`mailto:${company.email}`">{{ company.email }}</a>
        </p>
        <p class="muted">© {{ new Date().getFullYear() }} Комфортный трансфер</p>
      </div>
      <address class="legal muted">
        <p><b>{{ company.legalName }}</b></p>
        <p>Адрес: {{ company.address }}</p>
        <p>УНП: {{ company.unp }}</p>
        <p>{{ company.bank }}</p>
      </address>
    </div>
  </footer>
</template>

<style scoped>
footer { border-top: 1px solid var(--line); margin-top: 80px; padding-block: 28px; }
.row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between; }
nav { display: flex; flex-wrap: wrap; gap: 8px 14px; font-weight: 600; }
nav a:hover { color: var(--accent); }
.legal { display: grid; gap: 4px; margin-top: 20px; font-size: 14px; font-style: normal; }
.legal b { color: var(--fg); }
p { margin: 0; }
</style>
