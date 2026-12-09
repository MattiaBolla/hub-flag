<script setup>
import { ref, computed, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFollow } from '../assets/js/follow.js'
import { competitions } from '../assets/data/teams.js'
import { sameDay } from '../assets/js/schedule.js'
import { teams } from '../assets/data/teams.js'
import { images } from '../assets/data/images.js'
import { isLive } from '../assets/js/format.js'
import DateStrip from '../components/DateStrip.vue'
import MatchRow from '../components/MatchRow.vue'
import FeaturedMatch from '../components/FeaturedMatch.vue'
import StandingsTable from '../components/StandingsTable.vue'
import Marquee from '../components/Marquee.vue'
import LogoMark from '../components/LogoMark.vue'
import TopPlayers from '../components/TopPlayers.vue'
import TeamLogo from '../components/TeamLogo.vue'
import { TrophyIcon } from '@heroicons/vue/24/solid'

const route = useRoute()
const router = useRouter()
const { matches, liveMatches } = inject('matchcenter')
const { followsMatch } = useFollow()

const day = ref(0)
const filter = ref(route.query.filtro || 'tutte')
watch(() => route.query.filtro, (v) => (filter.value = v || 'tutte'))
const setFilter = (f) => router.replace({ query: f === 'tutte' ? {} : { filtro: f } })

// partite del giorno scelto
const dayMatches = computed(() => {
  const target = new Date()
  target.setDate(target.getDate() + day.value)
  return matches.filter((m) => sameDay(m.kickoff, target))
})
const filters = computed(() => [
  { id: 'tutte', label: 'Tutte', count: dayMatches.value.length },
  { id: 'live', label: 'Live', count: liveMatches.value.length },
  { id: 'programma', label: 'In programma', count: dayMatches.value.filter((m) => m.status === 'scheduled').length },
  { id: 'concluse', label: 'Concluse', count: dayMatches.value.filter((m) => m.status === 'finished').length },
  { id: 'seguite', label: 'Seguite' },
])

const visible = computed(() => {
  if (filter.value === 'live') return matches.filter(isLive)
  if (filter.value === 'seguite') return matches.filter(followsMatch)
  if (filter.value === 'programma') return dayMatches.value.filter((m) => m.status === 'scheduled')
  if (filter.value === 'concluse') return dayMatches.value.filter((m) => m.status === 'finished')
  return dayMatches.value
})

// raggruppa per competizione e turno
const groups = computed(() => {
  const map = new Map()
  visible.value.forEach((m) => {
    const key = `${m.competition}|${m.stage}|${m.stageInfo}|${m.venue}`
    if (!map.has(key)) map.set(key, { key, competition: competitions[m.competition], stage: m.stage, info: m.stageInfo, venue: m.venue, matches: [] })
    map.get(key).matches.push(m)
  })
  return [...map.values()]
})

const featured = computed(() => liveMatches.value[0] || matches.find((m) => m.status === 'scheduled'))
// classifica generale a lato: si sceglie il campionato con i due bottoni
const sideComp = ref('senior')
const clubGroups = [
  { id: 'senior', name: 'Flag Senior · maschile', badge: 'M', teams: teams.filter((t) => t.competition === 'senior') },
  { id: 'f3', name: 'F3 · femminile', badge: 'F', teams: teams.filter((t) => t.competition === 'f3') },
]
const todayCount = computed(() => matches.filter((m) => sameDay(m.kickoff, new Date())).length)

const words = [
  { text: 'Velocità.' },
  { text: 'Strategia.' },
  { text: 'Touchdown.', accent: true },
]
const heroStats = computed(() => [
  { label: 'Partite oggi', value: todayCount.value },
  { label: 'Live adesso', value: liveMatches.value.length, accent: true },
  { label: 'Squadre', value: teams.length },
])
const marqueeItems = ['Flag Senior 2026', 'F3 Flag Football Femminile', '10 gironi', '47 squadre', 'Bowl interdivisionali', 'Final 8', 'Risultati live', 'Notifiche in tempo reale', 'HUB FLAG']
</script>

<template>
  <!-- HERO: foto e sfumatura del brand, pannelli di vetro con i numeri e la partita in evidenza -->
  <section class="block-brand on-dark relative isolate overflow-hidden">
    <img :src="images.hero" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_30%] opacity-40 mix-blend-overlay" />
    <!-- sfere di luce sfocate -->
    <div class="orb -z-10 left-[-6rem] top-[-6rem] h-80 w-80 bg-brand"></div>
    <div class="orb -z-10 right-[8%] bottom-[-5rem] h-72 w-72 bg-accent"></div>
    <div class="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-end">
      <div class="min-w-0">
        <p class="label mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-md px-2.5 py-1 text-white">
          <span class="live-dot"></span> Matchcenter flag football · stagione 2026
        </p>
        <h1 class="display text-[clamp(2.3rem,9.5vw,7rem)] text-white">
          <span v-for="w in words" :key="w.text" class="block" :class="w.accent ? 'word-box' : ''">{{ w.text }}</span>
        </h1>
        <p class="mt-6 max-w-md text-base font-medium text-white/90">
          Risultati live, cronaca azione per azione, statistiche e classifiche dei campionati Flag Senior e F3 Femminile.
        </p>

        <!-- la giornata in numeri -->
        <dl class="mt-8 grid max-w-lg grid-cols-3 gap-3">
          <div v-for="s in heroStats" :key="s.label" class="glass !rounded-2xl px-4 py-3.5">
            <dd class="mono text-3xl font-bold leading-none tabular" :class="s.accent ? 'text-accent' : ''">{{ s.value }}</dd>
            <dt class="mt-1.5 text-[11px] font-semibold uppercase leading-tight text-white/70">{{ s.label }}</dt>
          </div>
        </dl>
      </div>

      <div class="relative min-w-0">
        <FeaturedMatch v-if="featured" :match="featured" class="relative md:max-w-md" />
      </div>
    </div>
  </section>

  <Marquee :items="marqueeItems" />

  <!-- PARTITE -->
  <section id="partite" class="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8">
    <div class="section-title mb-8">
      <div>
        <p class="label text-muted">Matchcenter</p>
        <h2 class="mt-1 heading text-2xl sm:text-3xl">Partite</h2>
      </div>
      <span class="bar"></span>
    </div>

    <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div class="min-w-0 space-y-5">
        <DateStrip v-model="day" @update:model-value="['live', 'seguite'].includes(filter) && setFilter('tutte')" />

        <div class="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <button
            v-for="f in filters"
            :key="f.id"
            class="flex shrink-0 items-center gap-2 chip px-4 py-1.5 text-sm font-bold"
            :class="filter === f.id ? 'is-active is-ink' : ''"
            @click="setFilter(f.id)"
          >
            <span v-if="f.id === 'live'" class="live-dot"></span>
            {{ f.label }}
            <span v-if="f.count != null" class="tabular text-xs opacity-60">{{ f.count }}</span>
          </button>
        </div>

        <TransitionGroup name="list" tag="div" class="space-y-5">
          <div v-for="g in groups" :key="g.key" class="card overflow-hidden">
            <div class="flex items-center gap-3 px-4 pt-5 pb-3 sm:px-6">
              <LogoMark :size="18" />
              <div class="min-w-0">
                <p class="truncate font-bold">{{ g.competition.name }} · {{ g.stage }}</p>
                <p class="truncate text-xs text-muted">{{ g.info }} · {{ g.venue }}</p>
              </div>
              <router-link :to="`/campionati?c=${g.competition.id}`" class="label ml-auto shrink-0 text-accent hover:underline">Classifica ↗</router-link>
            </div>
            <div class="divide-y divide-line border-t border-line">
              <MatchRow v-for="m in g.matches" :key="m.id" :match="m" />
            </div>
          </div>
        </TransitionGroup>

        <div v-if="!groups.length" class="card px-6 py-16 text-center">
          <LogoMark :size="36" class="mx-auto" />
          <p class="mt-4 text-xl font-bold">Nessuna partita</p>
          <p class="mt-1 text-sm text-muted">
            {{ filter === 'seguite' ? 'Tocca la stella su una partita o una squadra per seguirla.' : filter === 'live' ? 'Al momento non ci sono partite in corso.' : 'Nessuna partita in questa data.' }}
          </p>
        </div>
      </div>

      <aside class="self-start lg:sticky lg:top-20">
        <div class="card overflow-hidden">
          <div class="flex items-center justify-between px-6 pt-5">
            <p class="font-bold">Classifica generale</p>
            <router-link :to="`/campionati?c=${sideComp}`" class="label text-accent hover:underline">Completa ↗</router-link>
          </div>
          <!-- scelta del campionato -->
          <div class="flex gap-2 px-6 pt-3 pb-2">
            <button
              v-for="c in competitions"
              :key="c.id"
              class="chip flex-1 justify-center px-3 py-1.5 text-xs font-bold"
              :class="sideComp === c.id ? 'is-active' : ''"
              @click="sideComp = c.id"
            >{{ c.name }}</button>
          </div>
          <StandingsTable compact :competition="sideComp" :limit="12" :qualify="8" />
        </div>

        <!-- rimando al tabellone della Final 8 -->
        <router-link
          :to="`/campionati?c=${sideComp}#final8`"
          class="card group mt-5 flex items-center gap-4 overflow-hidden p-5 transition hover:border-accent/60"
        >
          <TrophyIcon class="h-10 w-10 shrink-0 text-accent" />
          <div class="min-w-0">
            <p class="font-bold">Tabellone Final 8</p>
            <p class="text-xs text-muted">Quarti e probabilità di qualificazione live</p>
          </div>
          <span class="ml-auto text-accent transition group-hover:translate-x-1">↗</span>
        </router-link>
      </aside>
    </div>
  </section>

  <!-- PROTAGONISTI -->
  <TopPlayers />

  <!-- SEGUI LA TUA SQUADRA -->
  <section class="mx-auto max-w-7xl px-5 py-16 sm:px-8">
    <div class="section-title mb-8">
      <div>
        <p class="label text-muted">{{ teams.length }} squadre · 2 campionati</p>
        <h2 class="mt-1 heading text-2xl sm:text-3xl">Segui la tua squadra</h2>
      </div>
      <span class="bar"></span>
      <router-link to="/squadre" class="cta mb-1 hidden text-sm sm:inline-flex">Tutte le squadre <span>↗</span></router-link>
    </div>
    <!-- squadre divise per campionato: molti club hanno sia la squadra maschile sia quella femminile -->
    <div class="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div v-for="g in clubGroups" :key="g.id" class="card p-5">
        <p class="mb-4 flex items-center gap-3 font-bold">
          <span class="slant grid h-7 w-7 place-items-center text-sm text-white" :class="g.id === 'f3' ? 'bg-accent' : 'bg-brand'">{{ g.badge }}</span>
          {{ g.name }}
          <span class="mono ml-auto text-xs text-muted">{{ g.teams.length }}</span>
        </p>
        <div class="flex flex-wrap gap-2">
          <router-link
            v-for="t in g.teams"
            :key="t.id"
            :to="`/squadra/${t.id}`"
            :title="`${t.name} · ${g.name}`"
            class="team-tile"
          >
            <TeamLogo :team="t.id" :size="34" />
          </router-link>
        </div>
      </div>
    </div>
    <router-link to="/squadre" class="cta mt-8 text-sm sm:hidden">Tutte le squadre <span>↗</span></router-link>
  </section>
</template>

<style scoped>
/* parola evidenziata nel titolo: sfumatura arancio del brand */
.word-box {
  width: fit-content;
  padding-bottom: 0.06em;
  background: linear-gradient(90deg, #ff8a4c, var(--accent) 45%, #ffb38a);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.orb {
  position: absolute;
  border-radius: 9999px;
  filter: blur(80px);
  opacity: 0.55;
  pointer-events: none;
}
.team-tile {
  display: grid;
  place-items: center;
  padding: 0.4rem;
  border: 1px solid var(--glass-border);
  border-radius: 0.9rem;
  background: rgb(255 255 255 / 0.55);
  box-shadow: 0 6px 16px -10px rgb(18 20 42 / 0.35);
  transition: transform 0.25s var(--ease), background-color 0.25s, box-shadow 0.25s;
}
.team-tile:hover {
  transform: translateY(-3px);
  background: rgb(255 255 255 / 0.9);
  box-shadow: 0 12px 24px -12px rgb(18 20 42 / 0.45);
}
.list-enter-active,
.list-leave-active {
  transition: all 0.25s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
