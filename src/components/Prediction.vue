<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { useVotes } from '../assets/js/votes.js'
import TeamLogo from './TeamLogo.vue'

// pronostico dei tifosi "Chi vincerà?" (spunto dal Game Centre IFAF)
const props = defineProps({ match: { type: Object, required: true } })
const { myVote, vote, results } = useVotes()
const key = computed(() => 'pronostico-' + props.match.id)

// i voti simulati degli altri tifosi seguono l'overall: la squadra più forte parte favorita
const weights = computed(() => {
  const d = (teamsById[props.match.home].overall - teamsById[props.match.away].overall) / 12
  return [Math.exp(d / 2), Math.exp(-d / 2)]
})
const tally = computed(() => results(key.value, ['home', 'away'], weights.value))
const voted = computed(() => myVote(key.value))
const closed = computed(() => props.match.status === 'finished')
</script>

<template>
  <div class="card p-6">
    <p class="label text-accent">Pronostico</p>
    <p class="mt-1 text-xl font-bold">Chi vincerà?</p>
    <div class="mt-4 grid grid-cols-2 gap-3">
      <button
        v-for="t in tally"
        :key="t.option"
        :disabled="closed"
        class="flex items-center gap-3 rounded-xl border p-3 text-left transition disabled:cursor-default"
        :class="voted === t.option ? 'border-accent bg-accent-soft' : 'border-line bg-tint enabled:hover:bg-surface-2'"
        @click="vote(key, t.option)"
      >
        <TeamLogo :team="match[t.option]" :size="30" />
        <span class="min-w-0 flex-1 truncate text-sm font-semibold">{{ teamsById[match[t.option]].short }}</span>
        <span v-if="voted || closed" class="text-2xl font-bold tabular" :class="voted === t.option ? 'text-accent' : ''">{{ t.pct }}%</span>
      </button>
    </div>
    <div v-if="voted || closed" class="mt-3 flex h-1.5 overflow-hidden rounded-full bg-surface-2">
      <div class="bg-accent transition-all duration-700" :style="{ width: tally[0].pct + '%' }"></div>
      <div class="flex-1 bg-ink"></div>
    </div>
    <p class="mt-3 text-xs text-muted">{{ closed ? 'Pronostico chiuso.' : voted ? 'Hai votato. Puoi cambiare idea fino al fischio finale.' : 'Tocca una squadra per votare.' }}</p>
  </div>
</template>
