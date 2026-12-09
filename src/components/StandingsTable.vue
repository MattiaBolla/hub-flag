<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { computeStandings } from '../assets/js/standings.js'
import { useMatchCenter } from '../assets/js/matchcenter.js'
import TeamLogo from './TeamLogo.vue'

const props = defineProps({
  competition: { type: String, required: true },
  girone: { type: String, default: null }, // vuoto = classifica generale
  compact: Boolean,
  highlight: { type: Array, default: () => [] },
  qualify: { type: Number, default: 0 }, // quante squadre evidenziare (es. Final 8)
  limit: { type: Number, default: 0 }, // mostra solo le prime N
  around: { type: Number, default: 0 }, // mostra N righe attorno alla prima squadra evidenziata
})
const { matches } = useMatchCenter()
const rows = computed(() => {
  // pos = posizione reale in classifica (resta giusta anche se mostriamo solo una parte)
  const all = computeStandings(matches, props.competition, props.girone).map((r, i) => ({ ...r, pos: i }))
  if (props.around && props.highlight.length) {
    const at = Math.max(0, all.findIndex((r) => r.team === props.highlight[0]))
    const start = Math.min(Math.max(0, at - Math.floor(props.around / 2)), Math.max(0, all.length - props.around))
    return all.slice(start, start + props.around)
  }
  return props.limit ? all.slice(0, props.limit) : all
})
const formColor = { V: 'bg-brand text-white', P: 'bg-muted text-white', S: 'bg-neg text-white' }
const qualified = (i) => props.qualify && i < props.qualify
</script>

<template>
  <table class="w-full text-sm tabular">
    <thead>
      <tr class="text-left text-xs text-muted">
        <th class="py-2 pl-6 pr-2 font-semibold">#</th>
        <th class="w-full py-2 font-semibold">Squadra</th>
        <th v-if="!girone && !compact" class="hidden py-2 pr-4 font-semibold md:table-cell">Girone</th>
        <th class="w-11 px-2 py-2 text-center font-semibold">G</th>
        <template v-if="!compact">
          <th class="w-11 px-2 py-2 text-center font-semibold">V</th>
          <th class="w-11 px-2 py-2 text-center font-semibold">P</th>
          <th class="w-11 px-2 py-2 text-center font-semibold">S</th>
          <th class="hidden w-11 px-2 py-2 text-center font-semibold sm:table-cell">PF</th>
          <th class="hidden w-11 px-2 py-2 text-center font-semibold sm:table-cell">PS</th>
        </template>
        <th class="w-11 px-2 py-2 text-center font-semibold">+/-</th>
        <th v-if="!compact" class="hidden py-2 pl-3 font-semibold md:table-cell">Forma</th>
        <th class="w-12 pl-2 py-2 pr-6 text-center font-semibold">Pt</th>
      </tr>
    </thead>
    <tbody>
      <template v-for="r in rows" :key="r.team">
        <!-- linea che separa la zona qualificazione -->
        <tr v-if="qualify && r.pos === qualify" class="border-t-2 border-accent/60">
          <td :colspan="20" class="px-6 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted">Fuori dalla Final 8</td>
        </tr>
        <tr
          class="border-t border-line"
          :class="[highlight.includes(r.team) ? 'is-highlight' : '', qualified(r.pos) ? 'qualified' : '']"
        >
          <td class="py-3 pl-6 pr-2">
            <span
              class="grid h-6 w-6 place-items-center rounded-full text-xs font-bold"
              :class="highlight.includes(r.team) && around ? 'bg-accent text-white' : qualified(r.pos) || (!qualify && r.pos < 2) ? 'bg-brand text-white' : 'bg-surface-2 text-muted'"
            >{{ r.pos + 1 }}</span>
          </td>
          <td class="max-w-0 py-3">
            <router-link :to="`/squadra/${r.team}`" class="flex items-center gap-2 font-semibold hover:text-accent">
              <TeamLogo :team="r.team" :size="22" />
              <span class="truncate">{{ teamsById[r.team].name }}</span>
            </router-link>
          </td>
          <td v-if="!girone && !compact" class="hidden whitespace-nowrap py-3 pr-4 text-xs text-muted md:table-cell">{{ teamsById[r.team].girone }}</td>
          <td class="w-11 px-2 py-3 text-center text-muted">{{ r.played }}</td>
          <template v-if="!compact">
            <td class="w-11 px-2 py-3 text-center">{{ r.won }}</td>
            <td class="w-11 px-2 py-3 text-center">{{ r.drawn }}</td>
            <td class="w-11 px-2 py-3 text-center">{{ r.lost }}</td>
            <td class="hidden w-11 px-2 py-3 text-center text-muted sm:table-cell">{{ r.pf }}</td>
            <td class="hidden w-11 px-2 py-3 text-center text-muted sm:table-cell">{{ r.pa }}</td>
          </template>
          <td class="w-11 px-2 py-3 text-center" :class="r.diff > 0 ? 'text-ink' : r.diff < 0 ? 'text-neg' : 'text-muted'">{{ r.diff > 0 ? '+' : '' }}{{ r.diff }}</td>
          <td v-if="!compact" class="hidden py-3 pl-3 md:table-cell">
            <div class="flex gap-1">
              <span v-for="(f, k) in r.form" :key="k" class="grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold" :class="formColor[f]">{{ f }}</span>
            </div>
          </td>
          <td class="w-12 pl-2 py-3 pr-6 text-center text-base font-bold" :class="qualified(r.pos) || !qualify ? 'text-accent' : 'text-ink'">{{ r.points }}</td>
        </tr>
      </template>
    </tbody>
  </table>
</template>

<style scoped>
/* zona Final 8: fondo blu leggero e barra laterale */
.qualified {
  background: rgb(31 59 255 / 0.1);
  box-shadow: inset 3px 0 0 var(--brand);
}
/* squadra evidenziata (es. nella scheda squadra) */
.is-highlight {
  background: rgb(255 90 31 / 0.14);
  box-shadow: inset 4px 0 0 var(--accent);
  font-weight: 700;
}
</style>
