<script setup>
import { nextTick, reactive, ref, watch } from 'vue'
import { callbackOpen } from '../composables/callback'
import { sendRequest } from '../services/api'
import Spinner from './Spinner.vue'

const form = reactive({ name: '', phone: '', time: 'Как можно скорее' })
const error = ref('')
const state = ref('idle')
const nameInput = ref(null)
let opener = null

watch(callbackOpen, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    opener = document.activeElement
    state.value = 'idle'
    error.value = ''
    await nextTick()
    nameInput.value?.focus()
  } else opener?.focus?.()
})

async function submit() {
  if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 9) {
    error.value = 'Укажите имя и телефон (не менее 9 цифр).'
    return
  }
  error.value = ''
  state.value = 'sending'
  try {
    await sendRequest('callback', { ...form })
    state.value = 'done'
  } catch (e) {
    state.value = 'idle'
    error.value = e.message || 'Не удалось отправить заявку'
  }
}
const close = () => (callbackOpen.value = false)
</script>

<template>
  <Transition name="modal">
    <div v-if="callbackOpen" class="overlay" @click.self="close" @keydown.esc="close">
      <div class="dialog card" role="dialog" aria-modal="true" aria-labelledby="cb-title">
        <button class="x" aria-label="Закрыть" @click="close">×</button>
        <h2 id="cb-title">Заказать звонок</h2>
        <form v-if="state !== 'done'" novalidate @submit.prevent="submit">
          <label>Имя<input id="cb-name" ref="nameInput" v-model="form.name" autocomplete="name" /></label>
          <label>Телефон<input id="cb-phone" v-model="form.phone" type="tel" autocomplete="tel" placeholder="+375 29 123-45-67" /></label>
          <label>Когда позвонить
            <select id="cb-time" v-model="form.time">
              <option>Как можно скорее</option><option>Утром (9–12)</option><option>Днём (12–18)</option><option>Вечером (18–21)</option>
            </select>
          </label>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button class="btn" :disabled="state === 'sending'">
            <Spinner v-if="state === 'sending'" size="sm" label="Отправляем заявку" />
            {{ state === 'sending' ? 'Отправляем…' : 'Жду звонка' }}
          </button>
        </form>
        <div v-else class="done">
          <p><b>{{ form.name }}, заявка принята.</b></p>
          <p>Мы перезвоним в выбранное время.</p>
          <button class="btn" @click="close">Закрыть</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; padding: 16px; background: rgb(6 14 26 / .65); overflow: auto; }
.dialog { position: relative; width: min(420px, 100%); }
.x { position: absolute; top: 10px; right: 14px; border: 0; background: none; font-size: 28px; cursor: pointer; color: var(--muted); }
form, .done { display: grid; gap: 14px; }
.modal-enter-active, .modal-leave-active { transition: opacity .3s; }
.modal-enter-active .dialog, .modal-leave-active .dialog { transition: transform .35s cubic-bezier(.2, 1.4, .4, 1); }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .dialog, .modal-leave-to .dialog { transform: translateY(40px) scale(.92); }
</style>
