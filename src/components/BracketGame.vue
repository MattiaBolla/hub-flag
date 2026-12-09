<script setup>
import { teamsById } from '../assets/data/teams.js'
import TeamLogo from './TeamLogo.vue'

// un quarto di finale: due squadre con la probabilità di qualificarsi ai quarti
defineProps({ game: { type: Object, required: true }, final: Boolean })
const pct = (p) => Math.round(p * 100)
// stima da simulazione: mai "100%" finché ci sono partite da giocare
const label = (p) => (p >= 0.995 ? '>99%' : p > 0 && p < 0.005 ? '<1%' : pct(p) + '%')
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-line bg-tint bg-surface shadow-lg shadow-black/30">
    <router-link
      v-for="side in ['a', 'b']"
      :key="side"
      :to="`/squadra/${game[side].team}`"
      class="relative flex h-12 items-center gap-2.5 px-3 transition hover:bg-surface-2"
      :class="side === 'a' ? 'border-b border-line' : ''"
    >
      <span class="seed w-5 shrink-0 text-center text-xs font-bold italic tabular text-accent">{{ game[side].seed }}</span>
      <TeamLogo :team="game[side].team" :size="24" />
      <span class="min-w-0 flex-1 truncate">
        <span class="font-bold">{{ teamsById[game[side].team].short }}</span>
        <span class="ml-1.5 text-xs text-muted">{{ teamsById[game[side].team].city || '' }}</span>
      </span>
      <span v-if="final" class="slant shrink-0 bg-brand px-2 py-0.5 text-[10px] font-bold uppercase italic text-white">Qualificata</span>
      <span v-else class="shrink-0 text-sm font-bold tabular" :class="game[side].prob >= 0.5 ? 'text-accent' : 'text-muted'">{{ label(game[side].prob) }}</span>
      <!-- barra della probabilità -->
      <span class="absolute bottom-0 left-0 h-0.5 bg-accent/70 transition-all duration-700" :style="{ width: pct(game[side].prob) + '%' }"></span>
    </router-link>
  </div>
</template>
