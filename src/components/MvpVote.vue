<script setup>
import { computed } from 'vue'
import { mvpCandidates, statLine } from '../assets/js/matchStats.js'
import { useVotes } from '../assets/js/votes.js'
import { teamsById } from '../assets/data/teams.js'
import PlayerAvatar from './PlayerAvatar.vue'
import LogoMark from './LogoMark.vue'

// "Vota il miglior giocatore della partita"
const props = defineProps({ match: { type: Object, required: true } })
const { myVote, vote, results } = useVotes()
const key = computed(() => 'mvp-' + props.match.id)

const candidates = computed(() => mvpCandidates(props.match))
const voted = computed(() => myVote(key.value))
const tally = computed(() => {
  const ids = candidates.value.map((c) => c.player.id)
  // chi ha giocato meglio parte con più voti
  return results(key.value, ids, candidates.value.map((c) => 1 + c.score / 20))
})
const pctOf = (id) => tally.value.find((t) => t.option === id)?.pct ?? 0
const leader = computed(() => [...tally.value].sort((a, b) => b.votes - a.votes)[0]?.option)
const open = computed(() => props.match.status !== 'scheduled')
</script>

<template>
  <div class="card overflow-hidden">
    <div class="flex items-start justify-between px-6 pt-5">
      <div>
        <p class="label text-accent">MVP · voto dei tifosi</p>
        <p class="mt-1 text-xl font-bold leading-tight">Vota il miglior giocatore della partita</p>
      </div>
      <LogoMark :size="22" />
    </div>

    <p v-if="!open" class="px-6 pt-3 pb-6 text-sm text-muted">Il voto si apre con il calcio d'inizio.</p>
    <template v-else>
      <ul class="mt-4 space-y-2 px-4 pb-4">
        <li v-for="c in candidates" :key="c.player.id">
          <button
            class="relative w-full overflow-hidden rounded-xl border p-3 text-left transition"
            :class="voted === c.player.id ? 'border-accent' : 'border-line bg-tint hover:bg-surface-2'"
            @click="vote(key, c.player.id)"
          >
            <!-- barra della percentuale, visibile dopo aver votato -->
            <span v-if="voted" class="absolute inset-y-0 left-0 bg-accent/15 transition-all duration-700" :style="{ width: pctOf(c.player.id) + '%' }"></span>
            <span class="relative flex items-center gap-3">
              <PlayerAvatar :player="c.player" class="h-10 w-10 shrink-0 text-xs" />
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-2 text-sm font-bold">
                  <span class="truncate">{{ c.player.firstName }} {{ c.player.lastName }}</span>
                  <span v-if="voted && leader === c.player.id" class="rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">MVP</span>
                </span>
                <span class="block truncate text-xs text-muted">{{ teamsById[c.player.teamId].short }} · {{ statLine(c.stats) }}</span>
              </span>
              <span v-if="voted" class="text-lg font-bold tabular" :class="voted === c.player.id ? 'text-accent' : ''">{{ pctOf(c.player.id) }}%</span>
              <span v-else class="label text-accent">Vota</span>
            </span>
          </button>
        </li>
      </ul>
      <p class="border-t border-line px-6 py-3 text-xs text-muted">
        {{ voted ? 'Grazie! Puoi cambiare il voto fino alla fine della giornata.' : 'Tocca un giocatore per votarlo.' }}
      </p>
    </template>
  </div>
</template>
