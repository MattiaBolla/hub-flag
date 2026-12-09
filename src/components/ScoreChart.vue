<script setup>
import { computed } from 'vue'
import { scoreTimeline } from '../assets/js/matchStats.js'
import { HALF_LENGTH } from '../assets/js/engine.js'
import { teamsById } from '../assets/data/teams.js'

// andamento del punteggio nel tempo (linea a gradini): casa in lime, ospiti in bianco
const props = defineProps({ match: { type: Object, required: true } })
const W = 600
const H = 180
const PAD = 8

const points = computed(() => scoreTimeline(props.match))
const maxY = computed(() => Math.max(14, ...points.value.map((p) => Math.max(p.home, p.away))) * 1.1)
const x = (t) => PAD + (t / (2 * HALF_LENGTH)) * (W - 2 * PAD)
const y = (v) => H - PAD - (v / maxY.value) * (H - 2 * PAD)

const path = (side) => {
  let d = ''
  points.value.forEach((p, i) => {
    if (i === 0) d += `M${x(p.t)},${y(p[side])}`
    else d += ` H${x(p.t)} V${y(p[side])}`
  })
  return d
}
</script>

<template>
  <div>
    <div class="mb-3 flex items-center gap-5 text-xs font-semibold">
      <span class="flex items-center gap-2"><span class="h-1 w-5 bg-accent"></span>{{ teamsById[match.home].short }}</span>
      <span class="flex items-center gap-2"><span class="h-1 w-5 bg-ink"></span>{{ teamsById[match.away].short }}</span>
    </div>
    <svg :viewBox="`0 0 ${W} ${H}`" class="h-44 w-full" preserveAspectRatio="none" role="img" aria-label="Andamento del punteggio">
      <!-- metà partita -->
      <line :x1="x(HALF_LENGTH)" :x2="x(HALF_LENGTH)" :y1="PAD" :y2="H - PAD" stroke="var(--line)" stroke-dasharray="4 4" />
      <line :x1="PAD" :x2="W - PAD" :y1="H - PAD" :y2="H - PAD" stroke="var(--line)" />
      <path :d="path('away')" fill="none" stroke="var(--ink)" stroke-width="2.5" vector-effect="non-scaling-stroke" />
      <path :d="path('home')" fill="none" stroke="var(--accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" />
    </svg>
    <div class="mt-1 flex justify-between text-[11px] text-muted">
      <span>Calcio d'inizio</span><span>Fine 1° tempo</span><span>Fine partita</span>
    </div>
  </div>
</template>
