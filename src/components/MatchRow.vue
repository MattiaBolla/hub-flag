<script setup>
import { ref, watch, computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { clockLabel, isLive, dayLabel } from '../assets/js/format.js'
import { gameProgress } from '../assets/js/engine.js'
import TeamLogo from './TeamLogo.vue'
import FollowButton from './FollowButton.vue'

const props = defineProps({ match: { type: Object, required: true } })

// quando cambia il punteggio facciamo "lampeggiare" il numero
const flashHome = ref(0)
const flashAway = ref(0)
watch(() => props.match.score.home, (n, o) => { if (n > o) flashHome.value++ })
watch(() => props.match.score.away, (n, o) => { if (n > o) flashAway.value++ })

const live = computed(() => isLive(props.match))
const finished = computed(() => props.match.status === 'finished')
const winner = computed(() => {
  if (!finished.value) return null
  const { home, away } = props.match.score
  return home > away ? 'home' : away > home ? 'away' : null
})
</script>

<template>
  <router-link :to="`/partita/${match.id}`" class="group relative flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6 transition hover:bg-surface-2">
    <!-- stato / orario -->
    <div class="w-14 shrink-0 text-xs sm:w-16">
      <template v-if="live">
        <div class="flex items-center gap-1.5 font-bold text-accent">
          <span class="live-dot"></span>{{ match.status === 'halftime' ? 'INT' : 'LIVE' }}
        </div>
        <div class="mt-1 text-muted tabular">{{ match.status === 'halftime' ? 'Intervallo' : clockLabel(match) }}</div>
      </template>
      <template v-else>
        <div class="font-semibold" :class="finished ? 'text-muted' : 'text-ink'">{{ finished ? 'Finale' : clockLabel(match) }}</div>
        <div v-if="dayLabel(match.kickoff) !== 'Oggi'" class="mt-1 text-[11px] capitalize text-muted">{{ dayLabel(match.kickoff) }}</div>
      </template>
    </div>

    <!-- squadre -->
    <div class="min-w-0 flex-1 space-y-2">
      <div v-for="side in ['home', 'away']" :key="side" class="flex items-center gap-3">
        <TeamLogo :team="match[side]" :size="24" />
        <span class="truncate text-sm sm:text-[15px]" :class="winner === side ? 'font-bold' : winner ? 'text-muted' : 'font-medium'">{{ teamsById[match[side]].name }}</span>
        <span v-if="match.drive && live && match.drive.side === side" class="h-1.5 w-1.5 shrink-0 rounded-full bg-ink" title="In possesso"></span>
      </div>
    </div>

    <!-- punteggio -->
    <div v-if="match.status !== 'scheduled'" class="w-12 space-y-2 text-right text-lg font-bold tabular">
      <div :key="'h' + flashHome" class="rounded-md px-1.5 leading-6" :class="[flashHome ? 'score-flash' : '', live ? 'text-accent' : winner === 'away' ? 'font-medium text-muted' : '']">{{ match.score.home }}</div>
      <div :key="'a' + flashAway" class="rounded-md px-1.5 leading-6" :class="[flashAway ? 'score-flash' : '', live ? 'text-accent' : winner === 'home' ? 'font-medium text-muted' : '']">{{ match.score.away }}</div>
    </div>

    <FollowButton :id="match.id" class="opacity-50 group-hover:opacity-100" />

    <!-- avanzamento partita -->
    <span v-if="live" class="absolute bottom-0 left-0 h-0.5 bg-accent transition-all duration-1000" :style="{ width: gameProgress(match) * 100 + '%' }"></span>
  </router-link>
</template>
