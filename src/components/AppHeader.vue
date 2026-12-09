<script setup>
import { useMatchCenter } from '../assets/js/matchcenter.js'
import NotificationBell from './NotificationBell.vue'
import LogoMark from './LogoMark.vue'

const { liveMatches } = useMatchCenter()
const menuItems = [
  { name: 'Partite', path: '/' },
  { name: 'Campionati', path: '/campionati' },
  { name: 'Squadre', path: '/squadre' },
  { name: 'Giocatori', path: '/giocatori' },
]

</script>

<template>
  <!-- barra fissa color carta con bordo spesso: logo, menu a blocchi, live e notifiche -->
  <header class="sticky top-0 z-30 border-b border-glass bg-bar shadow-[0_8px_30px_-20px_rgb(18_20_42/0.4)] backdrop-blur-2xl backdrop-saturate-150">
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
      </div>
    </div>
    <!-- menu mobile -->
    <nav class="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-glass px-5 py-2 md:hidden">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="nav-link shrink-0"
        exact-active-class="is-active"
      >
        {{ item.name }}
      </router-link>
    </nav>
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
</style>
