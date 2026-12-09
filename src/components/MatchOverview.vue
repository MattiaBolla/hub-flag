<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { leaders, recap, weather } from '../assets/js/matchStats.js'
import { STATS, teamTotals } from '../assets/js/playerStats.js'
import TeamLogo from './TeamLogo.vue'
import PlayerAvatar from './PlayerAvatar.vue'
import ScoreChart from './ScoreChart.vue'

// Panoramica della partita: punteggio per tempo, numeri chiave,
// migliori in campo, andamento del punteggio, riassunto e info sul campo
const props = defineProps({ match: { type: Object, required: true } })
const started = computed(() => props.match.status !== 'scheduled')

const keyStats = computed(() => {
  const h = teamTotals(props.match, 'home')
  const a = teamTotals(props.match, 'away')
  return STATS.filter((d) => ['comp', 'passTd', 'flags', 'defInt'].includes(d.id)).map((d) => ({ label: d.label, h: h[d.id], a: a[d.id] }))
})
const sides = computed(() => ['home', 'away'].map((side) => ({ side, team: teamsById[props.match[side]], leaders: leaders(props.match, side) })))
const meteo = computed(() => weather(props.match))
</script>

<template>
  <div class="space-y-6">
    <template v-if="started">
      <!-- punteggio per tempo -->
      <div>
        <p class="label mb-3 text-muted">Punteggio per tempo</p>
        <table class="w-full text-sm tabular">
          <thead>
            <tr class="text-xs text-muted">
              <th class="py-2 text-left font-semibold">Squadra</th>
              <th class="w-14 py-2 text-center font-semibold">1T</th>
              <th class="w-14 py-2 text-center font-semibold">2T</th>
              <th class="w-16 py-2 text-center font-semibold">Totale</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in sides" :key="s.side" class="border-t border-line">
              <td class="py-3"><span class="flex items-center gap-2 font-semibold"><TeamLogo :team="s.team.id" :size="22" />{{ s.team.name }}</span></td>
              <td class="py-3 text-center">{{ match.halfScores[0][s.side] }}</td>
              <td class="py-3 text-center">{{ match.period === 2 || match.status === 'finished' ? match.halfScores[1][s.side] : '–' }}</td>
              <td class="py-3 text-center text-lg font-bold text-accent">{{ match.score[s.side] }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- numeri chiave -->
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="k in keyStats" :key="k.label" class="min-w-0 rounded-lg border border-line bg-tint p-3 sm:p-4">
          <p class="text-xs text-muted">{{ k.label }}</p>
          <p class="mt-2 flex items-baseline justify-between tabular">
            <span class="text-3xl font-bold text-accent">{{ k.h }}</span>
            <span class="text-3xl font-bold">{{ k.a }}</span>
          </p>
          <p class="mt-1 flex justify-between text-[10px] font-semibold text-muted">
            <span>{{ teamsById[match.home].short }}</span><span>{{ teamsById[match.away].short }}</span>
          </p>
        </div>
      </div>

      <!-- migliori in campo per squadra -->
      <div>
        <p class="label mb-3 text-muted">Migliori in campo</p>
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          <div v-for="s in sides" :key="s.side" class="min-w-0 rounded-lg border border-line bg-tint">
            <p class="flex items-center gap-2 border-b border-line px-4 py-3 text-sm font-bold"><TeamLogo :team="s.team.id" :size="20" />{{ s.team.name }}</p>
            <router-link v-for="l in s.leaders" :key="l.role" :to="`/giocatore/${l.player.id}`" class="flex items-center gap-3 px-4 py-3 hover:bg-surface-2">
              <PlayerAvatar :player="l.player" class="h-10 w-10 shrink-0 text-xs" />
              <div class="min-w-0 flex-1">
                <p class="text-[10px] font-bold uppercase tracking-wide text-muted">{{ l.role }}</p>
                <p class="truncate text-sm font-semibold">{{ l.player.firstName[0] }}. {{ l.player.lastName }}</p>
                <p class="truncate text-xs text-muted">{{ l.line }}</p>
              </div>
              <p class="text-right"><span class="text-2xl font-bold text-accent tabular">{{ l.value }}</span><span class="ml-1 text-xs text-muted">{{ l.unit }}</span></p>
            </router-link>
          </div>
        </div>
      </div>

      <!-- andamento -->
      <div>
        <p class="label mb-3 text-muted">Andamento del punteggio</p>
        <ScoreChart :match="match" />
      </div>
    </template>

    <!-- riassunto + info -->
    <div>
      <p class="label mb-2 text-muted">{{ match.status === 'finished' ? 'Com\'è andata' : 'La partita' }}</p>
      <p class="text-sm leading-relaxed">{{ recap(match) }}</p>
    </div>
    <dl class="grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm sm:grid-cols-4">
      <div><dt class="label text-muted">Impianto</dt><dd class="mt-1 font-semibold">{{ match.venue }}</dd></div>
      <div><dt class="label text-muted">Campo</dt><dd class="mt-1 font-semibold">{{ match.field }} · 5 vs 5</dd></div>
      <div><dt class="label text-muted">Meteo</dt><dd class="mt-1 font-semibold">{{ meteo.sky }}, {{ meteo.temp }}°C</dd></div>
      <div><dt class="label text-muted">Vento</dt><dd class="mt-1 font-semibold">{{ meteo.wind }} km/h</dd></div>
    </dl>
  </div>
</template>
