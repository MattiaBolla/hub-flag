<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { BellIcon, BellSlashIcon } from '@heroicons/vue/24/outline'
import { useNotifications } from '../assets/js/notifications.js'
import TeamLogo from './TeamLogo.vue'
import { timeOf } from '../assets/js/format.js'

const { history, unread, settings, saveSettings, markRead, requestDesktop } = useNotifications()
const open = ref(false)
const root = ref(null)

const toggle = () => {
  open.value = !open.value
  if (open.value) markRead()
}
const onDoc = (e) => {
  if (open.value && root.value && !root.value.contains(e.target)) open.value = false
}
onMounted(() => document.addEventListener('click', onDoc))
onUnmounted(() => document.removeEventListener('click', onDoc))

const options = [
  { key: 'enabled', label: 'Mostra notifiche a schermo' },
  { key: 'onlyFollowed', label: 'Solo partite e squadre seguite' },
  { key: 'sound', label: 'Suono' },
]
const desktopSupported = 'Notification' in window
</script>

<template>
  <div ref="root" class="relative">
    <button class="icon-btn relative" title="Notifiche" @click="toggle">
      <BellIcon v-if="settings.enabled" class="h-5 w-5" />
      <BellSlashIcon v-else class="h-5 w-5" />
      <span
        v-if="unread"
        class="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white"
      >{{ unread > 9 ? '9+' : unread }}</span>
    </button>

    <Transition name="pop">
      <div v-if="open" class="card dropdown fixed inset-x-4 top-16 z-40 mx-auto w-auto max-w-[22rem] overflow-hidden sm:absolute sm:inset-x-auto sm:right-0 sm:top-10 sm:mx-0 sm:w-[22rem]">
        <div class="border-b border-line p-4">
          <p class="font-bold">Notifiche</p>
          <label v-for="o in options" :key="o.key" class="mt-3 flex cursor-pointer items-center justify-between text-sm">
            <span class="text-muted">{{ o.label }}</span>
            <input type="checkbox" v-model="settings[o.key]" @change="saveSettings" class="peer sr-only" />
            <span class="switch" :class="{ on: settings[o.key] }"></span>
          </label>
          <button v-if="desktopSupported" class="label mt-4 text-accent hover:underline" @click="requestDesktop">
            Attiva anche le notifiche di sistema
          </button>
        </div>
        <ul class="max-h-[60vh] overflow-y-auto sm:max-h-80">
          <li v-if="!history.length" class="p-6 text-center text-sm text-muted">Nessun aggiornamento per ora.</li>
          <li v-for="n in history" :key="n.id">
            <router-link :to="`/partita/${n.matchId}`" class="flex gap-3 px-4 py-3 hover:bg-surface-2" @click="open = false">
              <TeamLogo :team="n.team?.id || n.home" :size="24" />
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-bold">{{ n.title }}</span>
                  <span class="text-[11px] text-muted">{{ timeOf(n.time) }}</span>
                </div>
                <p class="tabular text-xs font-semibold">{{ n.scoreline }}</p>
                <p class="truncate text-xs text-muted">{{ n.text }}</p>
              </div>
            </router-link>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.switch {
  position: relative;
  width: 2.25rem;
  height: 1.25rem;
  border-radius: 999px;
  background: var(--line);
  transition: background 0.2s;
  flex-shrink: 0;
}
.switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 1rem;
  height: 1rem;
  border-radius: 999px;
  background: #000;
  transition: transform 0.2s;
  box-shadow: 0 1px 2px #0003;
}
.switch.on {
  background: var(--accent);
}
.switch.on::after {
  transform: translateX(1rem);
}
.pop-enter-active,
.pop-leave-active {
  transition: all 0.18s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
