<script setup>
import { computed, ref, watch } from 'vue'
import { teamsById } from '../assets/data/teams.js'

// logo della squadra (dal sito FIDAF) su fondo bianco; se non si carica
// mostriamo la sigla della squadra
const props = defineProps({
  team: { type: String, required: true },
  size: { type: Number, default: 28 },
})
const t = computed(() => teamsById[props.team])
const failed = ref(false)
watch(() => props.team, () => (failed.value = false))
const box = computed(() => ({ width: props.size + 'px', height: props.size + 'px', borderRadius: props.size * 0.28 + 'px' }))
</script>

<template>
  <span class="inline-grid shrink-0 place-items-center overflow-hidden" :class="failed ? 'bg-white ring-1 ring-line' : 'bg-white'" :style="box" :title="t?.name">
    <img v-if="!failed" :src="t?.logo" :alt="t?.name" class="h-[86%] w-[86%] object-contain" loading="lazy" @error="failed = true" />
    <span v-else class="font-bold text-accent" :style="{ fontSize: size * 0.3 + 'px' }">{{ t?.short }}</span>
  </span>
</template>
