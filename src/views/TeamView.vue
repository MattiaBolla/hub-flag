<script setup>
import { computed, inject, ref } from 'vue'
import { useRoute } from 'vue-router'
import { teamsById, competitions } from '../assets/data/teams.js'
import { rosterOf, positions } from '../assets/js/players.js'
import { images } from '../assets/data/images.js'
import { computeStandings } from '../assets/js/standings.js'
import { seasonStats } from '../assets/js/playerStats.js'
import TeamLogo from '../components/TeamLogo.vue'
import MatchRow from '../components/MatchRow.vue'
import FollowButton from '../components/FollowButton.vue'
import PlayerAvatar from '../components/PlayerAvatar.vue'
import Marquee from '../components/Marquee.vue'
import StandingsTable from '../components/StandingsTable.vue'

const route = useRoute()
const { matches } = inject('matchcenter')
const team = computed(() => teamsById[route.params.id])
const roster = computed(() => rosterOf(route.params.id))
const teamMatches = computed(() => matches.filter((m) => m.home === route.params.id || m.away === route.params.id))
const played = computed(() => teamMatches.value.filter((m) => m.status !== 'scheduled').reverse())
const upcoming = computed(() => teamMatches.value.filter((m) => m.status === 'scheduled'))
const standing = computed(() => {
  const rows = computeStandings(matches, team.value.competition, team.value.girone)
  const i = rows.findIndex((r) => r.team === route.params.id)
  return { ...rows[i], pos: i + 1 }
})
// posizione nella classifica generale (gironi + interdivisionali)
const overallPos = computed(() => computeStandings(matches, team.value.competition).findIndex((r) => r.team === route.params.id) + 1)
// classifica nella scheda: generale (parziale, attorno alla squadra) o del girone
const table = ref('generale')

// statistiche dei giocatori della squadra: top 3 per ogni categoria
const categories = [
  { label: 'Passaggi completati', unit: 'comp', value: (s) => s.comp },
  { label: 'Ricezioni completate', unit: 'ric', value: (s) => s.rec },
  { label: 'Touchdown', unit: 'TD', value: (s) => s.recTd + s.rushTd + s.defTd },
  { label: 'Flag strappate', unit: 'flag', value: (s) => s.flags },
  { label: 'Intercetti', unit: 'INT', value: (s) => s.defInt },
  { label: 'Pick six', unit: 'pick 6', value: (s) => s.defTd },
  { label: 'Sack', unit: 'sack', value: (s) => s.sacks },
]
const teamLeaders = computed(() => {
  const rows = roster.value.map((p) => ({ p, s: seasonStats(matches, p.id) }))
  return categories.map((c) => ({
    ...c,
    top: rows
      .map((r) => ({ p: r.p, v: c.value(r.s) }))
      .filter((r) => r.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3),
  }))
})
</script>

<template>
  <template v-if="team">
    <section class="on-dark relative isolate overflow-hidden border-b border-glass bg-night">
      <img :src="team.competition === 'f3' ? images.celebrate : images.action" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div class="brand-tint absolute inset-0 -z-10"></div>
      <div class="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/50 to-night/95"></div>

      <div class="mx-auto max-w-7xl px-5 pt-10 pb-10 sm:px-8">
        <div class="flex items-center justify-between">
          <p class="label text-white/70">{{ competitions[team.competition].name }} · {{ team.girone }}<template v-if="team.city"> · {{ team.city }}</template></p>
          <FollowButton :id="team.id" label="Segui" class="!text-white" />
        </div>
        <div class="mt-6 flex flex-col gap-6 md:flex-row md:items-end">
          <TeamLogo :team="team.id" :size="96" />
          <h1 class="display text-[clamp(2.4rem,6vw,5.5rem)] text-white">{{ team.name.split(' ')[0] }} <span class="text-accent">{{ team.name.split(' ').slice(1).join(' ') }}</span></h1>
        </div>
        <div class="mt-8 flex flex-wrap items-end gap-x-12 gap-y-6">
          <div><p class="text-5xl font-bold leading-none text-accent tabular">{{ overallPos }}°</p><p class="mt-1 text-xs text-white/70">classifica generale</p></div>
          <div><p class="text-5xl font-bold leading-none text-accent tabular">{{ standing.pos }}°</p><p class="mt-1 text-xs text-white/70">nel girone {{ team.girone }}</p></div>
          <div><p class="text-5xl font-bold leading-none text-accent tabular">{{ standing.won }}-{{ standing.lost }}</p><p class="mt-1 text-xs text-white/70">vittorie - sconfitte</p></div>
          <router-link :to="`/campionati?c=${team.competition}`" class="cta ml-auto">Classifica del girone <span>↗</span></router-link>
        </div>
      </div>
    </section>
    <Marquee :items="[team.name, competitions[team.competition].fullName, team.girone, team.city].filter(Boolean)" outline />

    <div class="mx-auto max-w-7xl space-y-12 px-5 py-12 sm:px-8">
      <!-- rosa -->
      <div>
        <div class="mb-6 flex items-end gap-6">
          <div><p class="label text-muted">Roster</p><h2 class="mt-1 heading text-2xl">La rosa</h2></div>
          <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <router-link v-for="p in roster" :key="p.id" :to="`/giocatore/${p.id}`" class="card group relative overflow-hidden p-4 transition hover:border-accent/60">
            <span class="absolute right-3 top-2 text-4xl font-bold text-ink/10 tabular transition group-hover:text-accent/80">{{ p.number }}</span>
            <PlayerAvatar :player="p" class="h-16 w-16 grayscale transition group-hover:grayscale-0" />
            <p class="mt-4 truncate font-semibold">{{ p.firstName[0] }}. {{ p.lastName }}</p>
            <p class="truncate text-xs text-muted">{{ positions[p.position] }}</p>
          </router-link>
        </div>
      </div>

      <!-- statistiche giocatori: top 3 della squadra per categoria -->
      <div>
        <div class="mb-6 flex items-end gap-6">
          <div><p class="label text-muted">Statistiche</p><h2 class="mt-1 heading text-2xl">I migliori della squadra</h2></div>
          <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="c in teamLeaders" :key="c.label" class="card overflow-hidden">
            <p class="px-5 pt-4 pb-3 text-sm font-bold">{{ c.label }}</p>
            <ol class="divide-y divide-line border-t border-line">
              <li v-for="(r, i) in c.top" :key="r.p.id">
                <router-link :to="`/giocatore/${r.p.id}`" class="flex items-center gap-3 px-5 py-2.5 transition hover:bg-surface-2">
                  <span class="w-4 text-xs font-bold text-muted tabular">{{ i + 1 }}</span>
                  <PlayerAvatar :player="r.p" class="h-8 w-8 text-[10px]" />
                  <span class="min-w-0 flex-1 truncate text-sm font-semibold">{{ r.p.firstName[0] }}. {{ r.p.lastName }}</span>
                  <span class="text-lg font-bold tabular" :class="i === 0 ? 'text-accent' : ''">{{ r.v }}</span>
                </router-link>
              </li>
              <li v-if="!c.top.length" class="px-5 py-4 text-sm text-muted">Ancora nessun dato.</li>
            </ol>
          </div>
        </div>
      </div>

      <div class="grid items-start gap-6 lg:grid-cols-2">
        <div class="space-y-6">
          <!-- classifica: solo le righe attorno alla squadra, evidenziata -->
          <div id="classifica" class="card overflow-hidden">
            <div class="flex flex-wrap items-center gap-3 px-6 pt-5 pb-3">
              <p class="font-bold">Classifica</p>
              <div class="ml-auto flex gap-2">
                <button
                  v-for="o in [{ id: 'generale', label: 'Generale' }, { id: 'girone', label: team.girone }]"
                  :key="o.id"
                  class="chip px-3 py-1 text-xs"
                  :class="table === o.id ? 'is-active' : ''"
                  @click="table = o.id"
                >{{ o.label }}</button>
              </div>
            </div>
            <StandingsTable
              v-if="table === 'generale'"
              compact
              :competition="team.competition"
              :highlight="[team.id]"
              :around="7"
              :qualify="8"
            />
            <StandingsTable v-else compact :competition="team.competition" :girone="team.girone" :highlight="[team.id]" />
            <router-link :to="`/campionati?c=${team.competition}`" class="label block border-t border-line px-6 py-3 text-accent hover:underline">Classifica completa ↗</router-link>
          </div>

          <div v-if="upcoming.length" class="card overflow-hidden">
            <p class="px-6 pt-5 pb-3 font-bold">Prossime partite</p>
            <div class="divide-y divide-line border-t border-line"><MatchRow v-for="m in upcoming" :key="m.id" :match="m" /></div>
          </div>
        </div>
        <div class="card overflow-hidden">
          <p class="px-6 pt-5 pb-3 font-bold">Risultati</p>
          <div class="divide-y divide-line border-t border-line"><MatchRow v-for="m in played" :key="m.id" :match="m" /></div>
        </div>
      </div>
    </div>
  </template>
  <div v-else class="mx-auto max-w-7xl px-5 pt-24 pb-20 text-center"><p class="display text-5xl">Squadra non trovata.</p></div>
</template>
