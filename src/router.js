import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue'
import Tariffs from './views/Tariffs.vue'
import Order from './views/Order.vue'
import Directions from './views/Directions.vue'
import About from './views/About.vue'
import Contacts from './views/Contacts.vue'
import Services from './views/Services.vue'
import { applySeo, pages } from './seo'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home, meta: { title: pages['/'].title } },
    { path: '/tariffs', component: Tariffs, meta: { title: pages['/tariffs'].title } },
    { path: '/directions', component: Directions, meta: { title: pages['/directions'].title } },
    { path: '/order', component: Order, meta: { title: pages['/order'].title } },
    { path: '/services', component: Services, meta: { title: pages['/services'].title } },
    { path: '/about', component: About, meta: { title: pages['/about'].title } },
    { path: '/contacts', component: Contacts, meta: { title: pages['/contacts'].title } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  applySeo(to)
})

export default router
