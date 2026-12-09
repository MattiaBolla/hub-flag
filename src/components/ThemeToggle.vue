<script setup>
import { ref } from 'vue'
import { SunIcon, MoonIcon } from '@heroicons/vue/24/outline'

// bottone fisso in basso a destra: passa dal tema chiaro ("positivo")
// a quello scuro ("negativo"). La scelta resta salvata nel browser;
// la prima volta segue il tema del sistema (vedi script in index.html).
const isDark = ref(document.documentElement.classList.contains('dark'))

function toggleTheme() {
  const root = document.documentElement
  isDark.value = !isDark.value
  root.classList.add('theme-anim')
  root.classList.toggle('dark', isDark.value)
  localStorage.setItem('hubflag-theme', isDark.value ? 'dark' : 'light')
  setTimeout(() => root.classList.remove('theme-anim'), 400)
}
</script>

<template>
  <button
    class="theme-toggle"
    :title="isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro'"
    :aria-label="isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro'"
    :aria-pressed="isDark"
    @click="toggleTheme"
  >
    <Transition name="spin" mode="out-in">
      <SunIcon v-if="isDark" key="sun" class="h-6 w-6" />
      <MoonIcon v-else key="moon" class="h-6 w-6" />
    </Transition>
  </button>
</template>

<style scoped>
.theme-toggle {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 45;
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 9999px;
  color: var(--ink);
  background: var(--bar);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(18px) saturate(1.6);
  -webkit-backdrop-filter: blur(18px) saturate(1.6);
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease);
}
.theme-toggle:hover {
  transform: translateY(-3px) scale(1.05);
}
.theme-toggle:active {
  transform: scale(0.95);
}
.spin-enter-active,
.spin-leave-active {
  transition: transform 0.3s var(--ease), opacity 0.2s;
}
.spin-enter-from {
  transform: rotate(-90deg) scale(0.5);
  opacity: 0;
}
.spin-leave-to {
  transform: rotate(90deg) scale(0.5);
  opacity: 0;
}
</style>
