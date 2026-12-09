<script setup>
import { useMatchCenter } from '../assets/js/matchcenter.js'
import NotificationBell from './NotificationBell.vue'
import LogoMark from './LogoMark.vue'
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'

const { liveMatches } = useMatchCenter()
const menuItems = [
  { name: 'Partite', path: '/' },
  { name: 'Campionati', path: '/campionati' },
  { name: 'Squadre', path: '/squadre' },
  { name: 'Statistiche', path: '/statistiche' },
]

// menù a tendina su telefono: si chiude cambiando pagina, con Esc o toccando fuori
const menuOpen = ref(false)
const header = ref(null)
const route = useRoute()
watch(() => route.fullPath, () => { menuOpen.value = false })
const onDocClick = (e) => { if (menuOpen.value && !e.composedPath().includes(header.value)) menuOpen.value = false }
const onKey = (e) => { if (e.key === 'Escape') menuOpen.value = false }
onMounted(() => { document.addEventListener('click', onDocClick); document.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { document.removeEventListener('click', onDocClick); document.removeEventListener('keydown', onKey) })
</script>

<template>
  <!-- barra fissa color carta con bordo spesso: logo, menu a blocchi, live e notifiche -->
  <header ref="header" class="sticky top-0 z-30 border-b border-glass bg-bar shadow-[0_8px_30px_-20px_rgb(18_20_42/0.4)] backdrop-blur-2xl backdrop-saturate-150">
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
      <router-link to="/" class="group flex items-center gap-2.5">
        <LogoMark :size="34" tile class="transition group-hover:-rotate-6" />
        <span class="text-lg font-extrabold tracking-tight leading-none">HUB FLAG</span>
      </router-link>

      <nav class="ml-4 hidden items-center gap-1.5 md:flex">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          exact-active-class="is-active"
        >
          {{ item.name }}
        </router-link>
      </nav>

      <div class="ml-auto flex items-center gap-3">
        <router-link
          to="/?filtro=live#partite"
          class="flex items-center gap-2 rounded-full border border-white/20 bg-night/85 px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgb(11_16_48/0.6)] backdrop-blur-md transition hover:-translate-y-0.5"
        >
          <span class="live-dot"></span><span class="mono tabular">{{ liveMatches.length }}</span> live
        </router-link>
        <NotificationBell />
        <button
          class="icon-btn md:hidden"
          :aria-label="menuOpen ? 'Chiudi menù' : 'Apri menù'"
          :aria-expanded="menuOpen"
          aria-controls="menu-mobile"
          @click="menuOpen = !menuOpen"
        >
          <XMarkIcon v-if="menuOpen" class="h-6 w-6" />
          <Bars3Icon v-else class="h-6 w-6" />
        </button>
      </div>
    </div>
    <!-- menu mobile: tendina sotto la barra -->
    <Transition name="drop">
      <nav
        v-if="menuOpen"
        id="menu-mobile"
        class="mobile-menu absolute inset-x-0 top-full border-b border-glass px-5 py-3 md:hidden"
      >
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="nav-link mobile-link"
          exact-active-class="is-active"
        >
          {{ item.name }}
        </router-link>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.nav-link {
  border: 1px solid transparent;
  border-radius: 9999px;
  padding: 0.4rem 0.95rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--muted);
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
}
.nav-link:hover {
  color: var(--ink);
  border-color: var(--glass-border);
  background: rgb(255 255 255 / 0.6);
}
.nav-link.is-active {
  color: #fff;
  background: var(--brand);
  border-color: rgb(255 255 255 / 0.4);
  box-shadow: 0 8px 20px -8px rgb(31 59 255 / 0.65);
}
.mobile-menu {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  background: var(--dropdown);
  box-shadow: 0 24px 40px -24px rgb(18 20 42 / 0.45);
}
.mobile-link {
  border-radius: 0.9rem;
  padding: 0.8rem 1rem;
  font-size: 1rem;
}
.drop-enter-active, .drop-leave-active { transition: opacity 0.2s, transform 0.2s var(--ease); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
