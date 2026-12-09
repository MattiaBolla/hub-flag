<script setup>
import { computed } from 'vue'
// fascia con testo che scorre all'infinito: la lista viene ripetuta abbastanza
// volte da essere sempre più larga dello schermo, così non restano buchi
const props = defineProps({
  items: { type: Array, default: () => ['HUB FLAG'] },
  outline: Boolean,
})
const repeated = computed(() => {
  const times = Math.max(2, Math.ceil(12 / props.items.length))
  return Array.from({ length: times }, () => props.items).flat()
})
</script>

<template>
  <div class="overflow-hidden border-y border-glass bg-bar py-3 backdrop-blur-xl select-none">
    <div class="marquee">
      <!-- due metà identiche: l'animazione sposta di -50% e riparte senza scatti -->
      <div v-for="n in 2" :key="n" class="flex shrink-0 items-center" :aria-hidden="n === 2">
        <template v-for="(t, i) in repeated" :key="i">
          <span class="px-7 text-sm font-bold text-ink uppercase tracking-wide whitespace-nowrap" >{{ t }}</span>
          <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"></span>
        </template>
      </div>
    </div>
  </div>
</template>
