<script setup>
import { computed, ref } from 'vue'
import { teamsById } from '../assets/data/teams.js'
import { minuteOf } from '../assets/js/format.js'

const props = defineProps({ match: { type: Object, required: true } })
const onlyKey = ref(false)

// icona e stile per ogni tipo di evento
const meta = {
  kickoff: { icon: '▶', label: "Calcio d'inizio" },
  second_half: { icon: '▶', label: 'Secondo tempo' },
  halftime: { icon: '⏸', label: 'Intervallo' },
  fulltime: { icon: '🏁', label: 'Fine' },
  touchdown: { icon: '🏈', label: 'Touchdown', strong: true },
  conversion: { icon: '➕', label: 'Trasformazione' },
  safety: { icon: '🛡', label: 'Safety', strong: true },
  interception: { icon: '✋', label: 'Intercetto' },
  sack: { icon: '💥', label: 'Sack' },
  penalty: { icon: '🚩', label: 'Penalità' },
  turnover_downs: { icon: '↩', label: 'Palla persa' },
  timeout: { icon: '⏱', label: 'Time out' },
}

const list = computed(() => {
  const evs = [...props.match.events].reverse()
  return onlyKey.value ? evs.filter((e) => e.major || (e.type === 'conversion' && e.good)) : evs
})
const isNeutral = (e) => !e.side
</script>

<template>
  <div>
    <div class="mb-3 flex items-center justify-between">
      <p class="text-sm text-muted">{{ match.events.length }} azioni registrate</p>
      <label class="flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <input v-model="onlyKey" type="checkbox" class="accent-[#ff5a1f]" /> Solo momenti chiave
      </label>
    </div>

    <p v-if="!match.events.length" class="py-10 text-center text-sm text-muted">La cronaca inizierà con il calcio d'inizio.</p>

    <TransitionGroup tag="ol" name="ev" class="relative space-y-2">
      <li v-for="e in list" :key="e.id" class="flex" :class="isNeutral(e) ? 'justify-center' : e.side === 'away' ? 'justify-end' : 'justify-start'">
        <!-- eventi "di sistema" (inizio, intervallo, fine) al centro -->
        <div v-if="isNeutral(e)" class="my-2 flex items-center gap-2 rounded-full bg-surface-2 px-4 py-1.5 text-xs font-bold text-muted">
          <span>{{ meta[e.type]?.icon }}</span> {{ e.text }}
          <span class="tabular font-semibold">· {{ e.score.home }}-{{ e.score.away }}</span>
        </div>
        <div
          v-else
          class="flex w-full max-w-[85%] items-start gap-3 rounded-xl border px-4 py-3 sm:max-w-[70%]"
          :class="[
            e.side === 'away' ? 'flex-row-reverse text-right' : '',
            meta[e.type]?.strong ? 'border-accent/40 bg-accent-soft' : 'border-line',
          ]"
        >
          <span class="tabular w-12 shrink-0 pt-0.5 text-xs font-semibold text-muted">{{ minuteOf(e) }}</span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold uppercase tracking-wide" :class="meta[e.type]?.strong ? 'text-accent' : 'text-muted'">
              {{ meta[e.type]?.icon }} {{ e.pick6 ? 'Pick-six' : meta[e.type]?.label }} · {{ teamsById[match[e.side]].short }}
            </p>
            <p class="mt-0.5 text-sm" :class="e.type === 'conversion' && !e.good ? 'text-muted line-through' : ''">{{ e.text }}</p>
          </div>
          <span v-if="['touchdown', 'safety', 'conversion'].includes(e.type) && (e.type !== 'conversion' || e.good)" class="tabular shrink-0 rounded-full bg-brand px-2.5 py-0.5 text-sm font-bold text-white">
            {{ e.score.home }}-{{ e.score.away }}
          </span>
        </div>
      </li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.ev-enter-active { transition: all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
.ev-enter-from { opacity: 0; transform: translateY(-10px); }
.ev-move { transition: transform 0.4s; }
</style>
