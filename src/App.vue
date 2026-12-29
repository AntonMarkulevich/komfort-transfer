<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import CallbackModal from './components/CallbackModal.vue'
import { loadRates } from './composables/prices'

loadRates()
</script>

<template>
  <v-app>
    <a class="skip" href="#content">Перейти к содержимому</a>
    <AppHeader />
    <main id="content">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
    <CallbackModal />
  </v-app>
</template>
