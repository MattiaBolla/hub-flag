<script setup>
import { useMatchCenter } from '../assets/js/matchcenter.js'
const { speed, setSpeed, running } = useMatchCenter()
const speeds = [1, 4, 10, 30]
</script>

<template>
  <!-- controlli della simulazione live (solo per la demo) -->
  <div class="flex items-center gap-2">
    <span class="label">Simulazione live</span>
    <button class="chip px-3 py-1 text-xs" @click="running = !running">
      {{ running ? 'Pausa' : 'Riprendi' }}
    </button>
    <div class="flex overflow-hidden rounded-full border border-white/30 bg-white/10 backdrop-blur-md">
      <button
        v-for="s in speeds"
        :key="s"
        class="mono px-2.5 py-1 font-bold"
        :class="speed === s ? 'bg-white text-ink' : 'hover:bg-white/10'"
        @click="setSpeed(s)"
      >x{{ s }}</button>
    </div>
  </div>
</template>
