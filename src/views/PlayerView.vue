<script setup>
import { computed, inject } from 'vue'
import { useRoute } from 'vue-router'
import { playersById, positions } from '../assets/js/players.js'
import { teamsById } from '../assets/data/teams.js'
import { images } from '../assets/data/images.js'
import { seasonStats, STATS } from '../assets/js/playerStats.js'
import TeamLogo from '../components/TeamLogo.vue'
import PlayerAvatar from '../components/PlayerAvatar.vue'
import LogoMark from '../components/LogoMark.vue'

const route = useRoute()
const { matches } = inject('matchcenter')
const player = computed(() => playersById[route.params.id])
const team = computed(() => player.value && teamsById[player.value.teamId])
const s = computed(() => seasonStats(matches, route.params.id))

// statistiche mostrate in base a cosa ha fatto il giocatore
const cards = computed(() => {
  const v = s.value
  return [
    { label: 'Partite', value: v.games, show: true },
    // le statistiche dell'app: QB solo se ha lanciato, ricevitore solo se ha ricevuto
    ...STATS.map((d) => ({ label: d.label, value: d.value(v), show: d.group === 'QB' ? v.att > 0 : d.group === 'WR' ? v.rec > 0 : true })),
  ].filter((c) => c.show)
})
</script>

<template>
  <template v-if="player">
    <section class="on-dark relative isolate overflow-hidden border-b border-glass bg-night">
      <img :src="team.competition === 'f3' ? images.women : images.hero" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_25%]" />
      <div class="brand-tint absolute inset-0 -z-10"></div>
      <div class="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/60 to-black/20"></div>

      <div class="mx-auto flex min-h-[60vh] max-w-7xl flex-col px-5 pt-10 pb-8 sm:px-8">
        <router-link :to="`/squadra/${team.id}`" class="label text-white/70 hover:text-white">← {{ team.name }}</router-link>
        <div class="my-auto flex flex-col gap-8 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <div class="flex items-center gap-3">
              <PlayerAvatar :player="player" class="h-20 w-20 border-2 border-accent text-2xl" />
              <span class="glass flex items-center gap-2 !rounded-full px-3 py-1.5 text-xs font-semibold text-white">
                <TeamLogo :team="team.id" :size="18" /> {{ team.short }} · {{ positions[player.position] }}
              </span>
            </div>
            <h1 class="display mt-6 text-[clamp(2.6rem,7vw,6rem)] text-white">{{ player.firstName }}<br /><span class="text-accent">{{ player.lastName }}.</span></h1>
          </div>
          <div class="flex gap-10 md:flex-col md:gap-6 md:text-right">
            <div><p class="text-6xl font-bold leading-none text-accent tabular">#{{ player.number }}</p><p class="mt-1 text-xs text-white/70">numero di maglia</p></div>
            <div><p class="text-4xl font-bold leading-none text-white tabular">{{ player.age }}</p><p class="mt-1 text-xs text-white/70">anni</p></div>
            <div><p class="text-4xl font-bold leading-none text-white tabular">{{ player.height }}</p><p class="mt-1 text-xs text-white/70">cm</p></div>
          </div>
        </div>
      </div>
    </section>

    <div class="mx-auto max-w-7xl px-5 pt-12 pb-16 sm:px-8">
      <div class="mb-6 flex items-end gap-6">
        <div><p class="label text-muted">Stagione</p><h2 class="mt-1 heading text-2xl">Statistiche</h2></div>
        <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
      </div>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div v-for="c in cards" :key="c.label" class="card relative p-5">
          <LogoMark :size="16" class="absolute right-4 top-4 opacity-60" />
          <p class="text-5xl font-bold leading-none text-accent tabular">{{ c.value }}</p>
          <p class="mt-3 text-xs text-muted">{{ c.label }}</p>
        </div>
      </div>
    </div>
  </template>
  <div v-else class="mx-auto max-w-7xl px-5 pt-24 pb-20 text-center"><p class="display text-5xl">Giocatore non trovato.</p></div>
</template>
