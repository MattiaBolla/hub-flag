<script setup>
import { useRouter } from 'vue-router'
import { XMarkIcon } from '@heroicons/vue/20/solid'
import { useNotifications } from '../assets/js/notifications.js'
import TeamLogo from './TeamLogo.vue'

const { toasts, dismiss } = useNotifications()
const router = useRouter()

const open = (t) => {
  dismiss(t.id)
  router.push(`/partita/${t.matchId}`)
}

// colore della striscia laterale in base al tipo di evento
const tones = {
  score: 'bg-accent',
  alert: 'bg-white',
  info: 'bg-white/40',
  final: 'bg-white/40',
}
</script>

<template>
  <!-- notifiche in tempo reale: in alto a destra su desktop, in basso su mobile -->
  <div class="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex flex-col-reverse gap-2 sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-20 sm:w-[22rem] sm:flex-col">
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="toast glass on-dark pointer-events-auto relative cursor-pointer overflow-hidden"
        @click="open(t)"
      >
        <span class="absolute inset-y-3 left-0 w-1 rounded-r-full" :class="tones[t.tone]"></span>
        <div class="py-3 pl-5 pr-3">
          <div class="flex items-center gap-2">
            <span class="label" :class="t.tone === 'score' ? 'text-accent' : 'text-white'">
              {{ t.title }}
            </span>
            <span v-if="t.team" class="truncate text-xs font-semibold text-white/70">· {{ t.team.name }}</span>
            <button class="ml-auto rounded p-0.5 text-white/70 hover:text-white" @click.stop="dismiss(t.id)">
              <XMarkIcon class="h-4 w-4" />
            </button>
          </div>
          <div class="mt-2 flex items-center gap-3">
            <TeamLogo :team="t.home" :size="26" />
            <span class="tabular text-2xl font-bold">
              <span :class="t.side === 'home' && t.tone === 'score' ? 'text-accent' : ''">{{ t.score.home }}</span>
              <span class="mx-1 text-white/70">–</span>
              <span :class="t.side === 'away' && t.tone === 'score' ? 'text-accent' : ''">{{ t.score.away }}</span>
            </span>
            <TeamLogo :team="t.away" :size="26" />
            <span v-if="t.extra" class="ml-auto rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">{{ t.extra }}</span>
          </div>
          <p class="mt-1.5 text-sm leading-snug text-white/70">{{ t.text }}</p>
        </div>
        <span class="toast-timer absolute bottom-0 left-0 h-0.5 bg-accent"></span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast.glass {
  background: rgb(11 16 48 / 0.96);
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.96);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
.toast-move {
  transition: transform 0.35s;
}
/* barra che si consuma in 7 secondi (durata del toast) */
.toast-timer {
  animation: timer 7s linear forwards;
}
@keyframes timer {
  from { width: 100%; }
  to { width: 0; }
}
</style>
