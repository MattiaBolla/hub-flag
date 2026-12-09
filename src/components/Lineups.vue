<script setup>
import { computed } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { rosterOf, positions } from '../assets/js/players.js'
import { statLine } from '../assets/js/playerStats.js'
import TeamLogo from './TeamLogo.vue'
import PlayerAvatar from './PlayerAvatar.vue'

const props = defineProps({ match: { type: Object, required: true } })

// riassunto della prestazione del giocatore in questa partita
function line(p) {
  const s = props.match.playerStats[p.id]
  if (!s) return '—'
  return statLine(s, 9) || '—'
}
const sides = computed(() => ['home', 'away'].map((side) => ({ side, team: teamsById[props.match[side]], roster: rosterOf(props.match[side]) })))
</script>

<template>
  <div class="grid gap-6 md:grid-cols-2">
    <div v-for="s in sides" :key="s.side">
      <router-link :to="`/squadra/${s.team.id}`" class="mb-3 flex items-center gap-2 font-bold hover:text-accent">
        <TeamLogo :team="s.team.id" :size="24" /> {{ s.team.name }}
        <span class="ml-auto text-xs font-medium text-muted">All. {{ s.team.coach }}</span>
      </router-link>
      <ul class="divide-y divide-line rounded-lg border border-line bg-tint">
        <li v-for="p in s.roster" :key="p.id">
          <router-link :to="`/giocatore/${p.id}`" class="flex items-center gap-3 px-3 py-2 hover:bg-surface-2">
            <PlayerAvatar :player="p" class="h-9 w-9 shrink-0 text-xs" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">
                <span class="tabular mr-1 text-muted">{{ p.number }}</span> {{ p.firstName }} {{ p.lastName }}
              </p>
              <p class="truncate text-xs text-muted">{{ line(p) }}</p>
            </div>
            <span class="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold text-muted" :title="positions[p.position]">{{ p.position }}</span>
          </router-link>
        </li>
      </ul>
    </div>
  </div>
</template>
