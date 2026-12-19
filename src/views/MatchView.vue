<script setup>
import { computed, ref, watch, inject } from 'vue'
import { useRoute } from 'vue-router'
import { teamsById } from '../assets/data/teams.js'
import { competitions } from '../assets/data/teams.js'
import MatchHeader from '../components/MatchHeader.vue'
import EventTimeline from '../components/EventTimeline.vue'
import StatsPanel from '../components/StatsPanel.vue'
import Lineups from '../components/Lineups.vue'
import MatchOverview from '../components/MatchOverview.vue'
import PlayerBoxScore from '../components/PlayerBoxScore.vue'
import MvpVote from '../components/MvpVote.vue'
import Prediction from '../components/Prediction.vue'
import StandingsTable from '../components/StandingsTable.vue'
import MatchRow from '../components/MatchRow.vue'
import Marquee from '../components/Marquee.vue'

const route = useRoute()
const { getMatch, matches } = inject('matchcenter')
const match = computed(() => getMatch(route.params.id))

const tabs = [
  { id: 'panoramica', label: 'Panoramica' },
  { id: 'cronaca', label: 'Cronaca' },
  { id: 'statistiche', label: 'Statistiche' },
  { id: 'formazioni', label: 'Formazioni' },
]
const tab = ref('panoramica')
watch(() => route.params.id, () => (tab.value = 'panoramica'))

const h2h = computed(() =>
  match.value
    ? matches.filter((m) => m.id !== match.value.id && m.status === 'finished' && [m.home, m.away].sort().join() === [match.value.home, match.value.away].sort().join())
    : [],
)
const marquee = computed(() => (match.value ? [teamsById[match.value.home].name, 'vs', teamsById[match.value.away].name, competitions[match.value.competition].name, match.value.round] : []))
</script>

<template>
  <template v-if="match">
    <MatchHeader :match="match" />
    <Marquee :items="marquee" outline />

    <div class="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div class="min-w-0">
        <div class="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
          <button
            v-for="t in tabs"
            :key="t.id"
            class="shrink-0 chip px-5 py-2 text-sm font-bold"
            :class="tab === t.id ? 'is-active' : ''"
            @click="tab = t.id"
          >{{ t.label }}</button>
        </div>
        <div class="card p-5 sm:p-7">
          <MatchOverview v-if="tab === 'panoramica'" :match="match" />
          <EventTimeline v-else-if="tab === 'cronaca'" :match="match" />
          <div v-else-if="tab === 'statistiche'" class="space-y-10">
            <div>
              <p class="label mb-4 text-muted">Squadre</p>
              <StatsPanel :match="match" />
            </div>
            <div class="border-t border-line pt-8">
              <p class="label mb-4 text-muted">Giocatori</p>
              <PlayerBoxScore :match="match" />
            </div>
          </div>
          <Lineups v-else :match="match" />
        </div>

        <div class="mt-6 grid items-start gap-6 md:grid-cols-2">
          <MvpVote :match="match" />
          <Prediction :match="match" />
        </div>
      </div>

      <aside class="min-w-0 space-y-6 lg:pt-[3.75rem]">
        <div class="card overflow-hidden">
          <p class="px-6 pt-5 pb-2 font-bold">Classifica · {{ match.girone }}</p>
          <StandingsTable compact :competition="match.competition" :girone="match.girone" :highlight="[match.home, match.away]" />
        </div>
        <div v-if="h2h.length" class="card overflow-hidden">
          <p class="px-6 pt-5 pb-3 font-bold">Precedenti</p>
          <div class="divide-y divide-line border-t border-line">
            <MatchRow v-for="m in h2h" :key="m.id" :match="m" />
          </div>
        </div>
      </aside>
    </div>
  </template>
  <div v-else class="mx-auto max-w-7xl px-5 pt-24 pb-20 text-center">
    <p class="display text-5xl">Partita non trovata.</p>
    <router-link to="/" class="cta mt-6">Torna alle partite <span>↗</span></router-link>
  </div>
</template>
