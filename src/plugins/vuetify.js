import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { ru } from 'vuetify/locale'

const dark = window.matchMedia('(prefers-color-scheme: dark)').matches

export const vuetify = createVuetify({
  locale: { locale: 'ru', messages: { ru } },
  theme: {
    defaultTheme: dark ? 'dark' : 'light',
    themes: {
      light: {
        colors: {
          primary: '#2b4bff',
          surface: '#ffffff',
          background: '#eef1f8',
          error: '#c22f3b',
        },
      },
      dark: {
        colors: {
          primary: '#5b74ff',
          surface: '#121732',
          background: '#090c1c',
          error: '#ff8a90',
        },
      },
    },
  },
  defaults: {
    VDateInput: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VTimeInput: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary', format: '24hr' },
  },
})

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  vuetify.theme.global.name.value = event.matches ? 'dark' : 'light'
})
