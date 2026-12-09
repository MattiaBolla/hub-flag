<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { competitions, teams } from '../assets/data/teams.js'
import { images } from '../assets/data/images.js'
import TeamLogo from '../components/TeamLogo.vue'
import FollowButton from '../components/FollowButton.vue'
import PageHero from '../components/PageHero.vue'

const route = useRoute()
const router = useRouter()
const current = computed(() => competitions[route.query.c] || competitions.senior)
const setComp = (id) => router.replace({ query: { c: id } })
// squadre del campionato scelto, divise per girone
const gironi = computed(() =>
  Object.keys(current.value.gironi).map((g) => ({ name: g, teams: teams.filter((t) => t.competition === current.value.id && t.girone === g) })),
)
</script>

<template>
  <PageHero :image="images.practice" :eyebrow="`${teams.length} squadre · stagione 2026`" title="Squa" accent="dre." small />
  <div class="mx-auto max-w-7xl px-5 py-12 sm:px-8">
    <div class="mb-10 flex flex-wrap gap-2">
      <button
        v-for="c in competitions"
        :key="c.id"
        class="chip px-5 py-2 text-sm font-bold"
        :class="current.id === c.id ? 'is-active' : ''"
        @click="setComp(c.id)"
      >{{ c.name }}</button>
    </div>

    <section v-for="g in gironi" :key="g.name" class="mb-12">
      <div class="mb-5 flex items-end gap-6">
        <div><p class="label text-muted">{{ current.name }}</p><h2 class="mt-1 heading text-2xl">{{ g.name }}</h2></div>
        <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <router-link
          v-for="t in g.teams"
          :key="t.id"
          :to="`/squadra/${t.id}`"
          class="card group relative isolate flex h-60 flex-col overflow-hidden p-5"
        >
          <div class="flex items-start justify-between">
            <TeamLogo :team="t.id" :size="64" class="transition duration-500 group-hover:scale-105" />
            <FollowButton :id="t.id" />
          </div>
          <div class="mt-auto">
            <p class="display text-xl leading-[0.95]">{{ t.name }}</p>
            <p class="mt-2 flex items-center justify-between text-xs text-muted">
              <span>{{ t.city || g.name }}</span>
              <span class="label text-accent opacity-0 transition group-hover:opacity-100">Scheda ↗</span>
            </p>
          </div>
        </router-link>
      </div>
    </section>
  </div>
</template>
