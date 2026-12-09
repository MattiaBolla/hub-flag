<script setup>
import { computed, inject, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { competitions, teamsById } from '../assets/data/teams.js'
import { players, positions } from '../assets/js/players.js'
import { images } from '../assets/data/images.js'
import { seasonStats, STATS, GROUPS } from '../assets/js/playerStats.js'
import PageHero from '../components/PageHero.vue'
import PlayerAvatar from '../components/PlayerAvatar.vue'
import TeamLogo from '../components/TeamLogo.vue'
import LogoMark from '../components/LogoMark.vue'

// classifiche individuali (leader) e ricerca giocatori
const route = useRoute()
const router = useRouter()
const { matches } = inject('matchcenter')
const current = computed(() => competitions[route.query.c] || competitions.senior)
const setComp = (id) => router.replace({ query: { c: id } })

const pool = computed(() =>
  players
    .filter((p) => teamsById[p.teamId].competition === current.value.id)
    .map((p) => ({ p, s: seasonStats(matches, p.id) })),
)

const boards = STATS.map((d) => ({ title: d.label, group: GROUPS[d.group], value: d.value }))
const leaderboards = computed(() =>
  boards.map((b) => ({
    ...b,
    rows: [...pool.value].sort((x, y) => b.value(y.s) - b.value(x.s)).slice(0, 5),
  })),
)

const query = ref('')
const found = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (q.length < 2) return []
  return pool.value.filter(({ p }) => `${p.firstName} ${p.lastName} ${teamsById[p.teamId].name}`.toLowerCase().includes(q)).slice(0, 12)
})
</script>

<template>
  <PageHero :image="current.id === 'f3' ? images.celebrate : images.action" eyebrow="Leader della stagione" title="Statis" accent="tiche." small />

  <div class="mx-auto max-w-7xl px-5 py-12 sm:px-8">
    <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="c in competitions"
          :key="c.id"
          class="chip px-5 py-2 text-sm font-bold"
          :class="current.id === c.id ? 'is-active' : ''"
          @click="setComp(c.id)"
        >{{ c.name }}</button>
      </div>
      <input
        v-model="query"
        type="search"
        placeholder="Cerca un giocatore o una squadra"
        class="w-full rounded-lg border border-line bg-tint bg-surface px-4 py-2.5 text-sm font-medium shadow-glass outline-none placeholder:text-muted focus:border-brand sm:w-80"
      />
    </div>

    <!-- risultati della ricerca -->
    <div v-if="query.trim().length >= 2" class="card mb-10 overflow-hidden">
      <p class="px-6 pt-5 pb-3 font-bold">Risultati ({{ found.length }})</p>
      <p v-if="!found.length" class="px-6 pb-5 text-sm text-muted">Nessun giocatore trovato.</p>
      <div class="grid divide-line border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        <router-link v-for="{ p } in found" :key="p.id" :to="`/giocatore/${p.id}`" class="flex items-center gap-3 border-b border-line px-6 py-3 hover:bg-surface-2">
          <PlayerAvatar :player="p" class="h-10 w-10 text-xs" />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold">{{ p.firstName }} {{ p.lastName }}</p>
            <p class="truncate text-xs text-muted">{{ teamsById[p.teamId].name }} · {{ positions[p.position] }}</p>
          </div>
        </router-link>
      </div>
    </div>

    <!-- classifiche individuali -->
    <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="b in leaderboards" :key="b.title" class="card overflow-hidden">
        <div class="flex items-center justify-between px-6 pt-5 pb-3">
          <div><p class="label text-muted">{{ b.group }}</p><p class="font-bold">{{ b.title }}</p></div>
          <LogoMark :size="16" />
        </div>
        <!-- il primo in grande, gli altri in lista -->
        <router-link v-if="b.rows[0]" :to="`/giocatore/${b.rows[0].p.id}`" class="flex items-center gap-4 border-t border-line bg-accent-soft px-6 py-4">
          <PlayerAvatar :player="b.rows[0].p" class="h-14 w-14 border-2 border-accent text-sm" />
          <div class="min-w-0 flex-1">
            <p class="truncate font-bold">{{ b.rows[0].p.firstName }} {{ b.rows[0].p.lastName }}</p>
            <p class="flex items-center gap-1.5 truncate text-xs text-muted"><TeamLogo :team="b.rows[0].p.teamId" :size="16" />{{ teamsById[b.rows[0].p.teamId].name }}</p>
          </div>
          <p class="text-4xl font-bold text-accent tabular">{{ b.value(b.rows[0].s) }}</p>
        </router-link>
        <router-link v-for="(r, i) in b.rows.slice(1)" :key="r.p.id" :to="`/giocatore/${r.p.id}`" class="flex items-center gap-3 border-t border-line px-6 py-2.5 text-sm hover:bg-surface-2">
          <span class="w-4 text-muted tabular">{{ i + 2 }}</span>
          <TeamLogo :team="r.p.teamId" :size="20" />
          <span class="min-w-0 flex-1 truncate">{{ r.p.firstName[0] }}. {{ r.p.lastName }} <span class="text-muted">· {{ teamsById[r.p.teamId].short }}</span></span>
          <span class="font-bold tabular">{{ b.value(r.s) }}</span>
        </router-link>
      </div>
    </div>
  </div>
</template>
