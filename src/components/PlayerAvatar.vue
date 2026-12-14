<script setup>
import { ref } from 'vue'
const props = defineProps({ player: { type: Object, required: true }, color: { type: String, default: '#262626' } })
const failed = ref(false)
</script>

<template>
  <img v-if="!failed" :src="player.photo" :alt="`${player.firstName} ${player.lastName}`" loading="lazy" class="rounded-full object-cover bg-surface-2" @error="failed = true" />
  <span v-else class="grid place-items-center rounded-full font-bold text-white" :style="{ background: color }">
    {{ player.firstName[0] }}{{ player.lastName[0] }}
  </span>
</template>
