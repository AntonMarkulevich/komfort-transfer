<template>
  <span class="logo">
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect width="48" height="48" rx="24" fill="#2b4bff" />
      <path class="logo-road" d="M9 33C9 20 18 24 24 19s8-8 15-8" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 7" />
      <circle cx="10" cy="35" r="4.5" fill="#ff6a3d" />
      <path d="M41 9l-12 3 5 3 2 6z" fill="#ffffff" />
    </svg>
    <span class="logo-text"><b>Комфортный</b><span>трансфер</span></span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 10px; }
.logo-text { display: grid; font-family: var(--display); line-height: 1.15; font-size: 14px; }
.logo-text span { color: var(--muted); font-weight: 500; }
.logo:hover .logo-road { animation: dash 0.8s linear infinite; }
@keyframes dash { to { stroke-dashoffset: -16; } }
</style>
