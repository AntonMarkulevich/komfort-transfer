import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { reveal } from './composables/reveal'
import { vuetify } from './plugins/vuetify'
import './style.css'

createApp(App).use(router).use(vuetify).directive('reveal', reveal).mount('#app')
