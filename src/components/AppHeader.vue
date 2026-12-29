<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Logo from './Logo.vue'
import { callbackOpen } from '../composables/callback'

const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))

const links = [
  ['/', 'Главная'], ['/directions', 'Направления'], ['/tariffs', 'Тарифы'], ['/order', 'Онлайн-заказ'],
  ['/services', 'Дополнительные услуги'], ['/about', 'О нас'], ['/contacts', 'Контакты'],
]
function call() {
  open.value = false
  callbackOpen.value = true
}
</script>

<template>
  <header class="header">
    <div class="bar">
      <RouterLink to="/" aria-label="Комфортный трансфер, на главную"><Logo /></RouterLink>
      <button class="burger" :class="{ open }" :aria-expanded="open" aria-label="Меню" @click="open = !open">
        <i></i><i></i><i></i>
      </button>
      <nav :class="{ open }" aria-label="Основное меню">
        <RouterLink v-for="[to, label] in links" :key="to" :to="to">{{ label }}</RouterLink>
        <button class="btn small call" type="button" @click="call">Заказать звонок</button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; padding-top: 10px; }
.bar { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px; width: min(1440px, 100%); margin-inline: auto; padding: 8px 20px; }
.bar::before { content: ''; position: absolute; inset: 0 8px; z-index: -1; border-radius: 99px; background: color-mix(in srgb, var(--card) 82%, transparent); backdrop-filter: blur(16px); border: 1px solid var(--line); box-shadow: var(--shadow); }
nav { display: flex; align-items: center; gap: 22px; font-weight: 600; }
nav a { position: relative; padding-block: 6px; }
nav { gap: 4px !important; }
nav a { padding: 8px 12px; border-radius: 99px; transition: background .25s, color .25s; white-space: nowrap; }
nav a:hover { background: var(--soft); }
nav a.router-link-exact-active { background: var(--fg); color: var(--bg); }
.call { white-space: nowrap; }
.burger { display: none; background: none; border: 0; padding: 10px; cursor: pointer; color: var(--fg); }
.burger i { display: block; width: 24px; height: 2px; margin: 5px 0; background: currentColor; transition: .3s; }
.burger.open i:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.burger.open i:nth-child(2) { opacity: 0; }
.burger.open i:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
@media (max-width: 1280px) {
  .burger { display: block; }
  nav { position: absolute; top: calc(100% + 8px); left: 8px; right: 8px; border-radius: 24px; border: 1px solid var(--line); flex-direction: column; align-items: stretch; gap: 8px; padding: 16px; background: var(--card); border-bottom: 1px solid var(--line); opacity: 0; visibility: hidden; transform: translateY(-10px); transition: .3s; }
  nav.open { opacity: 1; visibility: visible; transform: none; }
}
</style>
