<script setup>
import { computed, inject, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { competitions, teamsOf } from '../assets/data/teams.js'
import { images } from '../assets/data/images.js'
import { dayLabel, isLive, timeOf } from '../assets/js/format.js'
import StandingsTable from '../components/StandingsTable.vue'
import PageHero from '../components/PageHero.vue'
import Marquee from '../components/Marquee.vue'
import LogoMark from '../components/LogoMark.vue'
import MatchRow from '../components/MatchRow.vue'
import Final8Bracket from '../components/Final8Bracket.vue'

const route = useRoute()
const router = useRouter()
const current = computed(() => competitions[route.query.c] || competitions.senior)
const setComp = (id) => router.replace({ query: { c: id } })
const gironi = computed(() => Object.keys(current.value.gironi))

// numeri del campionato (come nelle schede torneo IFAF)
const { matches } = inject('matchcenter')
const compMatches = computed(() => matches.filter((m) => m.competition === current.value.id))
const played = computed(() => compMatches.value.filter((m) => m.status === 'finished').length)
const liveNow = computed(() => compMatches.value.filter(isLive).length)

const atDay = (offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d
}
const teamsIn = (list) => new Set(list.flatMap((m) => [m.home, m.away])).size
const statusOf = (list) => {
  if (list.some(isLive)) return 'live'
  if (list.length && list.every((m) => m.status === 'finished')) return 'done'
  return 'next'
}

// percorso della stagione: gironi → bowl interdivisionali → Final 8
const phases = computed(() => {
  const c = current.value
  const girone = compMatches.value.filter((m) => m.phase === 'girone')
  return [
    {
      id: 'gironi', name: 'Gironi', who: `${teamsOf(c.id).length} squadre in ${gironi.value.length} gironi`,
      when: `${dayLabel(atDay(c.gironeDays[0]))} – ${dayLabel(atDay(c.gironeDays[2]))}`, where: '3 concentramenti per girone',
      matches: girone, status: statusOf(girone),
    },
    ...c.bowls.map((b) => {
      const list = compMatches.value.filter((m) => m.bowl === b.id)
      return {
        id: b.id, name: b.name, who: b.qualify ? `Prime ${b.qualify} della generale` : `Tutte le ${teamsIn(list)} squadre`,
        when: dayLabel(atDay(b.day)), where: [...new Set(b.sites.map((s) => s.venue))].join(' · '),
        matches: list, status: statusOf(list), bowl: true,
      }
    }),
    {
      id: 'final8', name: 'Final 8', who: 'Quarti di finale · 1-8, 4-5, 3-6, 2-7',
      when: dayLabel(atDay(c.final8.day)), where: c.final8.venue, matches: [], status: 'forecast',
    },
  ]
})
const statusLabel = { done: 'Concluso', live: 'Live', next: 'In programma', forecast: 'Quarti' }

// partite dei bowl: si parte da quello in corso, altrimenti dall'ultimo
const bowlId = ref(null)
const defaultBowl = () => (phases.value.find((p) => p.bowl && p.status === 'live') || phases.value.filter((p) => p.bowl).at(-1)).id
watch(current, () => (bowlId.value = defaultBowl()), { immediate: true })
const bowl = computed(() => phases.value.find((p) => p.id === bowlId.value))
const turns = computed(() => {
  const map = new Map()
  bowl.value.matches.forEach((m) => {
    if (!map.has(m.stageInfo)) map.set(m.stageInfo, { name: m.stageInfo, time: m.kickoff, matches: [] })
    map.get(m.stageInfo).matches.push(m)
  })
  return [...map.values()]
})
const openPhase = (p) => {
  if (p.bowl) {
    bowlId.value = p.id
    document.getElementById('bowl')?.scrollIntoView({ behavior: 'smooth' })
  } else document.getElementById(p.id)?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <PageHero :image="images.field" eyebrow="Stagione 2026 · struttura FIDAF" title="Campio" accent="nati." small />
  <Marquee :items="Object.values(competitions).map((c) => c.fullName).concat(['Gironi', 'Bowl interdivisionali', 'Tabellone Final 8', 'Vittoria 2 punti · pareggio 1'])" outline />

  <div class="mx-auto max-w-7xl px-5 py-12 sm:px-8">
    <!-- scelta del campionato -->
    <div class="mb-10 flex flex-wrap gap-2">
      <button
        v-for="c in competitions"
        :key="c.id"
        class="chip px-5 py-2 text-sm font-bold"
        :class="current.id === c.id ? 'is-active' : ''"
        @click="setComp(c.id)"
      >{{ c.name }}</button>
    </div>

    <!-- numeri del campionato -->
    <div class="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="label text-muted">Campionato</p>
        <h2 class="display mt-2 text-[clamp(2.4rem,5vw,4.5rem)]">{{ current.fullName }}</h2>
      </div>
      <div class="flex flex-wrap gap-x-10 gap-y-6">
        <div><p class="text-5xl font-bold leading-none text-accent tabular">{{ teamsOf(current.id).length }}</p><p class="mt-1 text-xs text-muted">squadre</p></div>
        <div><p class="text-5xl font-bold leading-none text-accent tabular">{{ current.bowls.length }}</p><p class="mt-1 text-xs text-muted">bowl interdivisionali</p></div>
        <div><p class="text-5xl font-bold leading-none tabular"><span class="text-accent">{{ played }}</span><span class="text-2xl text-muted">/{{ compMatches.length }}</span></p><p class="mt-1 text-xs text-muted">partite giocate</p></div>
        <div><p class="text-5xl font-bold leading-none text-accent tabular">{{ liveNow }}</p><p class="mt-1 text-xs text-muted">live ora</p></div>
      </div>
    </div>

    <!-- percorso della stagione -->
    <div class="mb-6 flex items-end gap-6">
      <div><p class="label text-muted">Formula</p><h3 class="mt-1 heading text-2xl">Percorso della stagione</h3></div>
      <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
    </div>
    <ol class="mb-16 grid gap-4 sm:grid-cols-2" :class="phases.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'">
      <li v-for="(p, i) in phases" :key="p.id">
        <button
          class="card relative flex h-full w-full flex-col p-5 text-left transition "
          :class="p.status === 'live' ? '!bg-accent-soft' : ''"
          @click="openPhase(p)"
        >
          <span class="absolute right-5 top-3 text-5xl font-bold text-ink/10 tabular">{{ i + 1 }}</span>
          <span
            class="mb-4 slant inline-flex w-fit items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold uppercase italic"
            :class="{ done: 'bg-surface-2 text-ink', live: 'bg-accent text-white', next: 'border border-line bg-tint text-ink', forecast: 'border-2 border-accent text-accent' }[p.status]"
          ><span v-if="p.status === 'live'" class="live-dot !bg-white"></span>{{ statusLabel[p.status] }}</span>
          <p class="text-lg font-bold leading-tight">{{ p.name }}</p>
          <p class="mt-1 text-xs text-muted">{{ p.who }}</p>
          <p class="mt-4 text-sm font-semibold capitalize text-accent">{{ p.when }}</p>
          <p class="mt-0.5 text-xs">{{ p.where }}</p>
          <div v-if="p.matches.length" class="mt-auto pt-4">
            <div class="h-1 overflow-hidden rounded-full bg-surface-2">
              <div class="h-full rounded-full bg-accent transition-all duration-700" :style="{ width: (p.matches.filter((m) => m.status === 'finished').length / p.matches.length) * 100 + '%' }"></div>
            </div>
            <p class="mt-1.5 text-[11px] text-muted tabular">{{ p.matches.filter((m) => m.status === 'finished').length }}/{{ p.matches.length }} partite</p>
          </div>
        </button>
      </li>
    </ol>

    <!-- tabellone Final 8 -->
    <div id="final8" class="mb-6 flex scroll-mt-24 items-end gap-6">
      <div><p class="label text-muted">Quarti di finale · probabilità di qualificazione</p><h3 class="mt-1 heading text-2xl">Tabellone Final 8</h3></div>
      <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
      <span v-if="liveNow" class="mb-1 flex items-center gap-2 text-xs font-semibold"><span class="live-dot"></span> Si aggiorna con i risultati live</span>
    </div>
    <Final8Bracket :competition="current.id" class="mb-16" />

    <!-- classifica generale: le prime 8 vanno alla Final 8 -->
    <div class="mb-6 flex items-end gap-6">
      <div><p class="label text-muted">Gironi + interdivisionali</p><h3 class="mt-1 heading text-2xl">Classifica generale</h3></div>
      <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
      <span class="mb-1 flex items-center gap-2 text-xs font-semibold"><span class="h-3 w-3 rounded-full bg-accent"></span> Accesso alla Final 8</span>
    </div>
    <div class="card mb-16 overflow-x-auto">
      <StandingsTable :competition="current.id" :qualify="8" />
    </div>

    <!-- partite dei bowl interdivisionali -->
    <div id="bowl" class="mb-6 flex scroll-mt-24 items-end gap-6">
      <div><p class="label text-muted">Squadre di gironi diversi · 4 partite a testa</p><h3 class="mt-1 heading text-2xl">Bowl interdivisionali</h3></div>
      <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
    </div>
    <div class="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
      <button
        v-for="p in phases.filter((x) => x.bowl)"
        :key="p.id"
        class="flex shrink-0 items-center gap-2 chip px-4 py-1.5 text-sm font-bold"
        :class="bowlId === p.id ? 'is-active is-ink' : ''"
        @click="bowlId = p.id"
      >
        <span v-if="p.status === 'live'" class="live-dot"></span>{{ p.name }}
      </button>
    </div>
    <div class="mb-16 grid gap-5 lg:grid-cols-2">
      <div v-for="t in turns" :key="t.name" class="card overflow-hidden">
        <div class="flex items-center gap-3 px-5 pt-5 pb-3">
          <LogoMark :size="18" />
          <p class="font-bold">{{ t.name }}</p>
          <p class="ml-auto truncate text-xs capitalize text-muted">{{ dayLabel(t.time) }} · {{ timeOf(t.time) }} · {{ t.matches[0].venue }}</p>
        </div>
        <div class="divide-y divide-line border-t border-line">
          <MatchRow v-for="m in t.matches" :key="m.id" :match="m" />
        </div>
      </div>
    </div>

    <!-- classifiche dei gironi -->
    <div id="gironi" class="mb-6 flex scroll-mt-24 items-end gap-6">
      <div><p class="label text-muted">Prima fase</p><h3 class="mt-1 heading text-2xl">Gironi</h3></div>
      <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
    </div>
    <div class="grid gap-5 lg:grid-cols-2">
      <div v-for="g in gironi" :key="g" class="card overflow-hidden">
        <div class="flex items-center gap-3 px-6 pt-5 pb-2">
          <LogoMark :size="18" />
          <p class="font-bold">{{ g }}</p>
          <p class="ml-auto truncate text-xs text-muted">{{ current.venues[g][0] }}</p>
        </div>
        <StandingsTable :competition="current.id" :girone="g" compact />
      </div>
    </div>

    <p class="mt-10 text-xs text-muted">
      Squadre, gironi e campi dal sito FIDAF
      (<a :href="current.fidafUrl" target="_blank" rel="noopener" class="underline hover:text-accent">scheda del campionato</a>).
      La formula con bowl interdivisionali e Final 8 è quella scelta per questa app:
      date, risultati e probabilità sono simulati.
    </p>
  </div>
</template>
