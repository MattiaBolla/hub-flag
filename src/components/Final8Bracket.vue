<script setup>
import { computed, inject } from 'vue'
import { TrophyIcon } from '@heroicons/vue/24/solid'
import { competitions, teamsById } from '../assets/data/teams.js'
import { quarterFinals } from '../assets/js/bracket.js'
import BracketGame from './BracketGame.vue'
import TeamLogo from './TeamLogo.vue'

// Tabellone della Final 8 in stile playoff NFL: i quattro quarti di finale,
// due per lato, che convergono verso il trofeo. Per ogni squadra la
// probabilità di qualificarsi ai quarti (si aggiorna con i risultati live).
const props = defineProps({ competition: { type: String, required: true } })
const { matches } = inject('matchcenter')
const b = computed(() => quarterFinals(matches, props.competition))
const comp = computed(() => competitions[props.competition])
const date = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + comp.value.final8.day)
  return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
})
const pct = (p) => Math.round(p * 100)
</script>

<template>
  <div class="bracket-wrap card relative overflow-hidden">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-6 py-4 text-xs">
      <span class="font-semibold capitalize">{{ date }}</span>
      <span class="text-muted">{{ comp.final8.venue }}</span>
      <span class="ml-auto text-muted">
        {{ b.final ? 'Classifica definitiva: accoppiamenti decisi' : 'Accoppiamenti se la classifica finisse ora · % = probabilità di qualificarsi ai quarti' }}
      </span>
    </div>

    <div class="no-scrollbar overflow-x-auto">
      <div class="relative mx-auto grid min-w-[760px] grid-cols-[1fr_0.8fr_1fr] gap-8 px-6 pt-6 pb-8">
        <p class="label text-center text-muted">Quarti · lato A</p>
        <p></p>
        <p class="label text-center text-muted">Quarti · lato B</p>

        <!-- lato sinistro: 1-8 e 4-5 -->
        <div class="relative h-[300px]">
          <div v-for="(g, i) in b.quarters.slice(0, 2)" :key="g.id" class="slot" :style="{ top: i ? '78%' : '22%' }">
            <BracketGame :game="g" :final="b.final" />
          </div>
          <span class="join right"></span>
        </div>

        <!-- centro: trofeo -->
        <div class="relative h-[300px]">
          <span class="stub left"></span>
          <span class="stub right"></span>
          <div class="slot flex flex-col items-center text-center" style="top: 50%">
            <TrophyIcon class="h-14 w-14 text-accent" />
            <p class="heading mt-2 text-2xl">Final 8</p>
            <p class="label mt-1 text-muted">Quarti di finale</p>
          </div>
        </div>

        <!-- lato destro: 3-6 e 2-7 -->
        <div class="relative h-[300px]">
          <span class="join left"></span>
          <div v-for="(g, i) in b.quarters.slice(2)" :key="g.id" class="slot" :style="{ top: i ? '78%' : '22%' }">
            <BracketGame :game="g" :final="b.final" />
          </div>
        </div>
      </div>
    </div>

    <!-- chi è fuori ma può ancora entrare -->
    <div v-if="b.contenders.length" class="flex flex-wrap items-center gap-2 border-t border-line px-6 py-4">
      <span class="label mr-2 text-muted">Ancora in corsa</span>
      <router-link
        v-for="c in b.contenders"
        :key="c.team"
        :to="`/squadra/${c.team}`"
        class="flex items-center gap-2 chip py-1 pr-3 pl-1 not-italic text-sm transition hover:border-glass"
      >
        <TeamLogo :team="c.team" :size="22" />
        <span class="font-bold">{{ teamsById[c.team].short }}</span>
        <span class="text-xs text-muted">{{ c.seed }}°</span>
        <span class="font-bold tabular text-accent">{{ pct(c.prob) < 1 ? '<1' : pct(c.prob) }}%</span>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.bracket-wrap {
  background:
    radial-gradient(40% 60% at 50% 50%, rgb(255 90 31 / 0.12), transparent 70%),
    var(--surface);
}
.slot {
  position: absolute;
  inset-inline: 0;
  transform: translateY(-50%);
  z-index: 1;
}
/* linee del tabellone: "join" unisce i due quarti di un lato, "stub" porta al trofeo */
.join {
  position: absolute;
  top: 22%;
  bottom: 22%;
  width: 1rem;
  border: 2px solid rgb(18 20 42 / 0.18);
}
.join.right {
  right: -1rem;
  border-left: 0;
  border-radius: 0 0.75rem 0.75rem 0;
}
.join.left {
  left: -1rem;
  border-right: 0;
  border-radius: 0.75rem 0 0 0.75rem;
}
.stub {
  position: absolute;
  top: 50%;
  width: 1rem;
  border-top: 2px solid rgb(18 20 42 / 0.18);
}
.stub.left {
  left: -1rem;
}
.stub.right {
  right: -1rem;
}
</style>
