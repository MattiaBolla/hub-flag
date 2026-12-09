<script setup>
// marchio a puntini (cerchio di pallini lime), richiama la reference grafica
defineProps({ size: { type: Number, default: 28 } })
const dots = []
for (let y = 0; y < 7; y++)
  for (let x = 0; x < 7; x++) {
    const dx = x - 3, dy = y - 3
    if (dx * dx + dy * dy <= 10) dots.push({ cx: 4 + x * 6, cy: 4 + y * 6, r: dx * dx + dy * dy <= 2 ? 2.1 : 1.6 })
  }
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 44 44" fill="var(--accent)" aria-hidden="true">
    <circle v-for="(d, i) in dots" :key="i" :cx="d.cx" :cy="d.cy" :r="d.r" />
  </svg>
</template>
