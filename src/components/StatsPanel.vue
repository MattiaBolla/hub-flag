<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { STATS, teamTotals } from '../assets/js/playerStats.js'
import TeamLogo from './TeamLogo.vue'

const props = defineProps({ match: { type: Object, required: true } })

// righe delle statistiche: le stesse voci dei giocatori, sommate per squadra
const rows = computed(() => {
  const h = teamTotals(props.match, 'home')
  const a = teamTotals(props.match, 'away')
  return STATS.map((d) => ({ label: d.label, h: h[d.id], a: a[d.id] }))
})

const better = (r, side) => {
  if (r.h === r.a) return false
  const homeBetter = r.lowerIsBetter ? r.h < r.a : r.h > r.a
  return side === 'home' ? homeBetter : !homeBetter
}
const share = (r) => (r.h + r.a === 0 ? 50 : (r.h / (r.h + r.a)) * 100)
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between">
      <div class="flex items-center gap-2 text-sm font-bold"><TeamLogo :team="match.home" :size="22" />{{ teamsById[match.home].short }}</div>
      <div class="flex items-center gap-2 text-sm font-bold">{{ teamsById[match.away].short }}<TeamLogo :team="match.away" :size="22" /></div>
    </div>
    <div class="space-y-4">
      <div v-for="r in rows" :key="r.label">
        <div class="tabular mb-1.5 flex items-center justify-between text-sm">
          <span class="rounded-full px-2 font-bold" :class="better(r, 'home') ? 'bg-brand text-white' : ''">{{ r.fh ?? r.h }}</span>
          <span class="text-muted">{{ r.label }}</span>
          <span class="rounded-full px-2 font-bold" :class="better(r, 'away') ? 'bg-ink text-white' : ''">{{ r.fa ?? r.a }}</span>
        </div>
        <div class="flex h-1.5 gap-1">
          <div class="flex flex-1 justify-end overflow-hidden rounded-full bg-surface-2">
            <div class="rounded-full bg-accent transition-all duration-700" :style="{ width: share(r) + '%' }"></div>
          </div>
          <div class="flex-1 overflow-hidden rounded-full bg-surface-2">
            <div class="h-full rounded-full bg-ink transition-all duration-700" :style="{ width: 100 - share(r) + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
