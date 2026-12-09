<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { rosterOf } from '../assets/js/players.js'
import { STATS, GROUPS } from '../assets/js/playerStats.js'
import TeamLogo from './TeamLogo.vue'

// statistiche individuali della partita, divise per reparto (box score)
const props = defineProps({ match: { type: Object, required: true } })

// una tabella per reparto con le statistiche scelte per l'app
const sections = Object.entries(GROUPS).map(([group, title]) => {
  const cols = STATS.filter((d) => d.group === group)
  return {
    title,
    cols: cols.map((d) => [d.short, d.value, d.label]),
    has: (s) => (group === 'QB' ? s.att > 0 : group === 'WR' ? s.rec > 0 : cols.some((d) => d.value(s))),
    sort: (s) => cols.reduce((t, d, i) => t + d.value(s) * (cols.length - i) * 10, 0),
  }
})

const tables = computed(() =>
  ['home', 'away'].map((side) => {
    const roster = rosterOf(props.match[side])
    return {
      side,
      team: teamsById[props.match[side]],
      sections: sections.map((sec) => ({
        ...sec,
        rows: roster
          .map((p) => ({ p, s: props.match.playerStats[p.id] }))
          .filter((r) => r.s && sec.has(r.s))
          .sort((a, b) => sec.sort(b.s) - sec.sort(a.s)),
      })),
    }
  }),
)
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-2">
    <div v-for="t in tables" :key="t.side">
      <p class="mb-4 flex items-center gap-2 font-bold"><TeamLogo :team="t.team.id" :size="24" />{{ t.team.name }}</p>
      <div v-for="sec in t.sections" :key="sec.title" class="mb-5">
        <table class="w-full text-sm tabular">
          <thead>
            <tr class="text-xs text-muted">
              <th class="label py-2 text-left !text-accent">{{ sec.title }}</th>
              <th v-for="c in sec.cols" :key="c[0]" class="w-14 py-2 text-right font-semibold" :title="c[2]">{{ c[0] }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!sec.rows.length" class="border-t border-line"><td :colspan="sec.cols.length + 1" class="py-2 text-xs text-muted">—</td></tr>
            <tr v-for="(r, i) in sec.rows" :key="r.p.id" class="border-t border-line">
              <td class="max-w-0 py-2">
                <router-link :to="`/giocatore/${r.p.id}`" class="block truncate hover:text-accent">
                  <span class="mr-1 text-muted">{{ r.p.number }}</span> {{ r.p.firstName[0] }}. {{ r.p.lastName }}
                </router-link>
              </td>
              <td v-for="(c, k) in sec.cols" :key="c[0]" class="py-2 text-right" :class="i === 0 && k === 0 ? 'font-bold text-accent' : ''">{{ c[1](r.s) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
