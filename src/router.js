import { createRouter, createWebHashHistory } from 'vue-router'
import Home from './views/Home.vue'
import Tariffs from './views/Tariffs.vue'
import Order from './views/Order.vue'
import Directions from './views/Directions.vue'
import About from './views/About.vue'
import Contacts from './views/Contacts.vue'
import Services from './views/Services.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Home, meta: { title: 'Главная' } },
    { path: '/tariffs', component: Tariffs, meta: { title: 'Тарифы' } },
    { path: '/directions', component: Directions, meta: { title: 'Направления' } },
    { path: '/order', component: Order, meta: { title: 'Онлайн-заказ' } },
    { path: '/services', component: Services, meta: { title: 'Дополнительные услуги' } },
    { path: '/about', component: About, meta: { title: 'О нас' } },
    { path: '/contacts', component: Contacts, meta: { title: 'Контакты' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = `${to.meta.title} — Комфортный трансфер`
})

export default router
