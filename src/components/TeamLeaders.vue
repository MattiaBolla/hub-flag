<script setup>
// top 3 dei giocatori di una squadra per categoria (scheda squadra).
// display (grid / hidden) lo decide chi lo usa, con class
import PlayerAvatar from './PlayerAvatar.vue'
defineProps({ leaders: { type: Array, required: true } })
</script>

<template>
  <div class="gap-4 sm:grid-cols-2">
    <div v-for="c in leaders" :key="c.label" class="card overflow-hidden">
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
</template>
