// v-reveal: блок плавно появляется при прокрутке.
// Прячем только то, что ниже первого экрана.
export const reveal = {
  mounted(el, { value = 0 }) {
    if (!('IntersectionObserver' in window) || el.getBoundingClientRect().top < window.innerHeight) return
    el.style.transitionDelay = `${value}ms`
    el.classList.add('reveal')
    el._io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      el.classList.add('is-visible')
      el._io.disconnect()
      setTimeout(() => {
        el.classList.remove('reveal', 'is-visible')
        el.style.transitionDelay = ''
      }, 800 + value)
    }, { threshold: 0.1 })
    el._io.observe(el)
  },
  unmounted(el) {
    el._io?.disconnect()
  },
}
