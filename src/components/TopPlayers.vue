<script setup>
import { computed, ref } from 'vue'
import { players, positions } from '../assets/js/players.js'
import { teamsById } from '../assets/data/teams.js'
import { images } from '../assets/data/images.js'
import { useMatchCenter } from '../assets/js/matchcenter.js'
import { seasonStats } from '../assets/js/playerStats.js'
import LogoMark from './LogoMark.vue'
import TeamLogo from './TeamLogo.vue'
import PlayerAvatar from './PlayerAvatar.vue'

const { matches } = useMatchCenter()
const backgrounds = [images.referee, images.women, images.action, images.celebrate, images.ball, images.field]

// i "leader" della stagione: miglior QB, ricevitori e difensori
const leaders = computed(() => {
  const all = players.map((p) => ({ p, s: seasonStats(matches, p.id) }))
  const top = (fn, n) => [...all].sort((a, b) => fn(b) - fn(a)).slice(0, n)
  const qbs = top((x) => x.s.passTd * 100 + x.s.comp, 2).map((x) => ({ ...x, a: [x.s.comp, 'passaggi completati'], b: [x.s.passTd, 'touchdown pass'] }))
  const wrs = top((x) => x.s.recTd * 100 + x.s.recYds, 2).map((x) => ({ ...x, a: [x.s.recYds, 'yard ricevute'], b: [x.s.recTd, 'touchdown'] }))
  const def = top((x) => x.s.defInt * 30 + x.s.sacks * 20 + x.s.flags, 2).map((x) => ({ ...x, a: [x.s.flags, 'flag pull'], b: [x.s.defInt, 'intercetti'] }))
  return [qbs[0], wrs[0], def[0], qbs[1], wrs[1], def[1]]
})

const scroller = ref(null)
const next = () => scroller.value?.scrollBy({ left: scroller.value.clientWidth * 0.8, behavior: 'smooth' })

// pallini sotto il carosello (telefono): quale giocatore è al centro
const active = ref(0)
let ticking = false
const onScroll = () => {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    const el = scroller.value
    if (!el) return
    const box = el.getBoundingClientRect()
    const center = box.left + box.width / 2
    let best = 0
    let bestDist = Infinity
    ;[...el.children].forEach((card, i) => {
      const r = card.getBoundingClientRect()
      const d = Math.abs(r.left + r.width / 2 - center)
      if (d < bestDist) { bestDist = d; best = i }
    })
    active.value = best
  })
}
const goTo = (i) => scroller.value?.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
</script>

<template>
  <section class="py-10">
    <div class="mx-auto mb-8 flex max-w-7xl items-end gap-6 px-5 sm:px-8">
      <div>
        <p class="label text-muted">Leader stagionali</p>
        <h2 class="mt-1 heading text-2xl sm:text-3xl">Gioca come un pro</h2>
      </div>
      <span class="mb-3 h-px flex-1 bg-gradient-to-r from-ink/25 to-transparent"></span>
      <button class="mb-1 flex items-center gap-3 text-sm font-semibold" @click="next">
        Scorri per vederli tutti
        <span class="grid h-10 w-10 place-items-center rounded-md border border-glass bg-brand text-white shadow-glass">→</span>
      </button>
    </div>

    <div ref="scroller" @scroll.passive="onScroll" class="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-[7.5vw] sm:px-8 xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
      <router-link
        v-for="(l, i) in leaders"
        :key="l.p.id"
        :to="`/giocatore/${l.p.id}`"
        class="group relative isolate flex h-[23rem] w-[85vw] max-w-[34rem] shrink-0 snap-center flex-col sm:snap-start overflow-hidden on-dark rounded-xl border border-glass p-6 shadow-glass"
      >
        <img :src="backgrounds[i % backgrounds.length]" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div class="absolute inset-0 -z-10 bg-gradient-to-r from-night/90 via-night/50 to-transparent"></div>

        <div class="flex items-start justify-between">
          <LogoMark :size="34" />
          <span class="label text-accent">Scheda giocatore ↗</span>
        </div>

        <div class="mt-4 flex items-start justify-between gap-4">
          <div class="flex flex-col gap-2">
            <span class="glass flex items-center gap-2 !rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-white">
              <TeamLogo :team="l.p.teamId" :size="18" /> {{ teamsById[l.p.teamId].short }}
            </span>
            <span class="glass !rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-white">#{{ l.p.number }} · {{ l.p.position }}</span>
          </div>
          <div class="text-right">
            <p class="text-5xl font-bold leading-none text-accent tabular">{{ l.a[0] }}</p>
            <p class="mt-1 text-[11px] text-white/75">{{ l.a[1] }}</p>
            <p class="mt-4 text-4xl font-bold leading-none text-accent tabular">{{ l.b[0] }}</p>
            <p class="mt-1 text-[11px] text-white/75">{{ l.b[1] }}</p>
          </div>
        </div>

        <div class="mt-auto flex items-end justify-between gap-3">
          <div class="flex items-center gap-3">
            <PlayerAvatar :player="l.p" class="h-12 w-12 border-2 border-accent text-sm" />
            <p class="display text-[2.6rem] text-white">{{ l.p.firstName[0] }}. {{ l.p.lastName }}</p>
          </div>
          <span class="hidden text-[10px] font-semibold uppercase text-white/60 sm:block">{{ positions[l.p.position] }}</span>
        </div>
      </router-link>
    </div>

    <!-- pallini: solo su telefono, indicano il giocatore al centro -->
    <div class="mt-5 flex justify-center gap-2 sm:hidden">
      <button
        v-for="(l, i) in leaders"
        :key="l.p.id"
        :aria-label="`Vai al giocatore ${i + 1}`"
        :aria-current="active === i"
        class="h-2 rounded-full transition-all duration-300"
        :class="active === i ? 'w-6 bg-brand' : 'w-2 bg-ink/25'"
        @click="goTo(i)"
      ></button>
    </div>
  </section>
</template>
