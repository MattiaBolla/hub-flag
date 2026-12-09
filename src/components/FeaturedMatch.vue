<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { competitions } from '../assets/data/teams.js'
import { clockLabel, isLive, timeOf, dayLabel } from '../assets/js/format.js'
import TeamLogo from './TeamLogo.vue'

const props = defineProps({ match: Object })
const live = computed(() => isLive(props.match))
const lastEvent = computed(() => [...props.match.events].reverse().find((e) => e.major && e.type !== 'kickoff'))
</script>

<template>
  <!-- partita in evidenza, card vetro sopra la foto -->
  <router-link :to="`/partita/${match.id}`" class="glass on-dark group block w-full !rounded-3xl p-6">
    <div class="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-white/70">
      <span>{{ competitions[match.competition].name }}</span>
      <span v-if="live" class="flex items-center gap-2 text-accent"><span class="live-dot"></span><span class="tabular">{{ clockLabel(match) }}</span></span>
      <span v-else>{{ dayLabel(match.kickoff) }} · {{ timeOf(match.kickoff) }}</span>
    </div>
    <div class="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div class="flex items-center gap-2">
        <TeamLogo :team="match.home" :size="36" />
        <span class="text-sm font-semibold leading-tight">{{ teamsById[match.home].short }}</span>
      </div>
      <div class="text-4xl font-bold tabular" :class="live ? 'text-accent' : ''">
        <template v-if="match.status !== 'scheduled'">{{ match.score.home }}<span class="mx-1.5 text-white/40">:</span>{{ match.score.away }}</template>
        <template v-else>VS</template>
      </div>
      <div class="flex items-center justify-end gap-2">
        <span class="text-sm font-semibold leading-tight">{{ teamsById[match.away].short }}</span>
        <TeamLogo :team="match.away" :size="36" />
      </div>
    </div>
    <p v-if="lastEvent" class="mt-3 truncate text-xs text-white/70">{{ lastEvent.text }}</p>
    <span class="cta mt-4 text-sm">{{ live ? 'Segui il live' : 'Vai alla partita' }} <span>↗</span></span>
  </router-link>
</template>
