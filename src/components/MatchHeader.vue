<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { competitions } from '../assets/data/teams.js'
import { gameProgress } from '../assets/js/engine.js'
import { images } from '../assets/data/images.js'
import { playersById, shortName } from '../assets/js/players.js'
import { useNotifications } from '../assets/js/notifications.js'
import { useMatchCenter } from '../assets/js/matchcenter.js'
import { computeStandings } from '../assets/js/standings.js'
import { clockLabel, isLive, dayLabel, timeOf, minuteOf } from '../assets/js/format.js'
import TeamLogo from './TeamLogo.vue'
import FollowButton from './FollowButton.vue'
import LogoMark from './LogoMark.vue'

const props = defineProps({ match: { type: Object, required: true } })
const live = computed(() => isLive(props.match))

// banner animato quando arriva un evento importante su questa partita
const { flash } = useNotifications()
const banner = ref(null)
let hideTimer
watch(flash, (f) => {
  if (!f || f.matchId !== props.match.id) return
  if (!['touchdown', 'safety', 'interception', 'fulltime'].includes(f.event.type)) return
  banner.value = f
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => (banner.value = null), 3500)
})
onUnmounted(() => clearTimeout(hideTimer))
const bannerTitle = { touchdown: 'Touchdown.', safety: 'Safety.', interception: 'Intercetto.', fulltime: 'Finale.' }

// bilancio stagionale delle due squadre (vittorie-sconfitte)
const { matches } = useMatchCenter()
const record = computed(() => {
  const rows = computeStandings(matches, props.match.competition, props.match.girone)
  const r = (id) => rows.find((x) => x.team === id)
  return { home: r(props.match.home), away: r(props.match.away) }
})

const scorers = (side) => props.match.events.filter((e) => e.side === side && (e.type === 'touchdown' || e.type === 'safety'))
const scorerLabel = (e) => `${shortName(playersById[e.player])}${e.type === 'safety' ? ' (safety)' : e.pick6 ? ' (pick-six)' : ''}`

const countdown = computed(() => {
  const diff = props.match.kickoff - Date.now()
  if (diff <= 0 || diff > 3600e3) return null
  return `Inizia tra ${Math.ceil(diff / 60000)} min`
})
</script>

<template>
  <section class="on-dark relative isolate overflow-hidden border-b border-glass bg-night">
    <img :src="match.competition === 'f3' ? images.women : images.referee" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />
    <div class="brand-tint absolute inset-0 -z-10"></div>
    <div class="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/55 to-night"></div>

    <div class="mx-auto max-w-7xl px-5 pt-10 pb-8 sm:px-8">
      <div class="flex items-center justify-between text-white">
        <router-link to="/" class="label text-white/70 hover:text-white">← Tutte le partite</router-link>
        <FollowButton :id="match.id" label="Segui" class="!text-white" />
      </div>
      <p class="mt-4 flex items-center justify-center gap-2 text-center text-xs font-semibold uppercase tracking-wide text-white/75">
        <LogoMark :size="14" /> {{ competitions[match.competition].name }} · {{ match.round }} · {{ match.venue }}
      </p>

      <div class="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <router-link :to="`/squadra/${match.home}`" class="group flex flex-col items-center gap-3 text-center text-white sm:flex-row-reverse sm:justify-end sm:gap-5 sm:text-right">
          <TeamLogo :team="match.home" :size="64" class="transition group-hover:scale-105" />
          <span>
            <span class="display block text-xl sm:text-3xl">{{ teamsById[match.home].name }}</span>
            <span class="mt-1 block text-xs text-white/60 tabular">Bilancio {{ record.home.won }}-{{ record.home.lost }}</span>
          </span>
        </router-link>

        <div class="flex min-w-36 flex-col items-center">
          <template v-if="match.status !== 'scheduled'">
            <div class="flex items-center gap-3 text-[clamp(3rem,7vw,5.5rem)] font-bold leading-none tracking-tight tabular" :class="live ? 'text-accent' : 'text-white'">
              <Transition name="bump" mode="out-in"><span :key="match.score.home">{{ match.score.home }}</span></Transition>
              <span class="text-white/35">:</span>
              <Transition name="bump" mode="out-in"><span :key="match.score.away">{{ match.score.away }}</span></Transition>
            </div>
            <div class="mt-3 flex items-center gap-2 text-sm font-semibold" :class="live ? 'text-accent' : 'text-white/70'">
              <span v-if="match.status === 'live'" class="live-dot"></span>
              <span class="tabular">{{ clockLabel(match) }}</span>
            </div>
            <div v-if="live" class="mt-3 h-1 w-40 overflow-hidden rounded-full bg-white/15">
              <div class="h-full rounded-full bg-accent transition-all duration-1000" :style="{ width: gameProgress(match) * 100 + '%' }"></div>
            </div>
            <p v-if="match.status !== 'live'" class="mt-1 text-xs text-white/60 tabular">1° tempo {{ match.halfScores[0].home }}-{{ match.halfScores[0].away }}</p>
          </template>
          <template v-else>
            <span class="display text-6xl text-white">{{ timeOf(match.kickoff) }}</span>
            <span class="mt-2 text-sm capitalize text-white/70">{{ dayLabel(match.kickoff) }}</span>
            <span v-if="countdown" class="mt-3 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">{{ countdown }}</span>
          </template>
        </div>

        <router-link :to="`/squadra/${match.away}`" class="group flex flex-col items-center gap-3 text-center text-white sm:flex-row sm:justify-end sm:gap-5 sm:text-left">
          <TeamLogo :team="match.away" :size="64" class="transition group-hover:scale-105" />
          <span>
            <span class="display block text-xl sm:text-3xl">{{ teamsById[match.away].name }}</span>
            <span class="mt-1 block text-xs text-white/60 tabular">Bilancio {{ record.away.won }}-{{ record.away.lost }}</span>
          </span>
        </router-link>
      </div>

      <!-- marcatori -->
      <div v-if="scorers('home').length || scorers('away').length" class="mt-8 grid grid-cols-2 gap-8 text-xs text-white/70">
        <ul class="space-y-1 text-right">
          <li v-for="e in scorers('home')" :key="e.id" class="truncate">{{ scorerLabel(e) }} <span class="ml-1 text-accent tabular">{{ minuteOf(e) }}</span></li>
        </ul>
        <ul class="space-y-1">
          <li v-for="e in scorers('away')" :key="e.id" class="truncate"><span class="mr-1 text-accent tabular">{{ minuteOf(e) }}</span> {{ scorerLabel(e) }}</li>
        </ul>
      </div>
    </div>

    <!-- banner evento live -->
    <Transition name="banner">
      <div v-if="banner" class="absolute inset-0 z-10 grid place-items-center bg-black/80 text-white backdrop-blur-sm">
        <div class="px-6 text-center">
          <TeamLogo v-if="banner.event.side" :team="match[banner.event.side]" :size="64" class="mx-auto mb-4" />
          <p class="banner-title display text-[clamp(3.5rem,11vw,9rem)] text-accent">
            {{ banner.event.pick6 ? 'Pick-six.' : bannerTitle[banner.event.type] }}
          </p>
          <p class="mx-auto mt-4 max-w-lg text-sm text-white/80">{{ banner.event.text }}</p>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.bump-enter-active { transition: all 0.4s cubic-bezier(0.3, 1.6, 0.5, 1); }
.bump-leave-active { transition: all 0.15s ease; }
.bump-enter-from { transform: scale(1.5); opacity: 0; }
.bump-leave-to { transform: scale(0.6); opacity: 0; }

.banner-enter-active, .banner-leave-active { transition: opacity 0.35s ease; }
.banner-enter-from, .banner-leave-to { opacity: 0; }
.banner-enter-active .banner-title { animation: slam 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
@keyframes slam {
  from { transform: scale(1.8); opacity: 0; letter-spacing: 0.1em; }
  to { transform: scale(1); opacity: 1; }
}
</style>
