<script setup>
import { company } from '../data'
import Logo from './Logo.vue'
</script>

<template>
  <footer>
    <div class="wrap">
      <div class="row">
        <Logo />
        <p>{{ company.phone }} · {{ company.email }}</p>
        <p class="muted">© {{ new Date().getFullYear() }} Комфортный трансфер</p>
      </div>
      <div class="legal muted">
        <p><b>{{ company.legalName }}</b></p>
        <p>Адрес: {{ company.address }}</p>
        <p>УНП: {{ company.unp }}</p>
        <p>{{ company.bank }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
footer { border-top: 1px solid var(--line); margin-top: 80px; padding-block: 28px; }
.row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between; }
.legal { display: grid; gap: 4px; margin-top: 20px; font-size: 14px; }
.legal b { color: var(--fg); }
p { margin: 0; }
</style>
