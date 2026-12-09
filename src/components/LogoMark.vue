<script setup>
// marchio HUB FLAG (dal logo ufficiale): lettere oblique bianche e tratto arancio.
// tile = con il quadrato blu del logo; senza tile solo il segno, su fondo scuro.
defineProps({ size: { type: Number, default: 28 }, tile: Boolean })
</script>

<template>
  <svg :width="size" :height="size" :viewBox="tile ? '0 0 1080 1080' : '270 200 580 680'" aria-hidden="true" class="shrink-0" :style="tile ? { borderRadius: size * 0.18 + 'px' } : null">
    <rect v-if="tile" width="1080" height="1080" fill="var(--brand)" />
    <g :color="tile ? '#fff' : null">
      <path fill="currentColor" d="M294,862.35l89.17-596.25c4.16-27.84,28.08-48.45,56.23-48.45h80.02l-89.18,593.89c-4.35,29.03-29.25,50.52-58.6,50.6L294,862.35Z" />
      <path fill="currentColor" d="M648.06,667.59l-21.67,144.38c-4.32,28.78-29.01,50.09-58.11,50.17l-78.07.2,29.12-194.75H648.06Z" />
      <path fill="currentColor" d="M715.62,217.66l-28.81,191.9h-128.89l22.58-150.99c3.51-23.51,23.71-40.91,47.49-40.91H715.62Z" />
      <path fill="var(--accent)" d="M548.79,474.07l-21.91,129.01h223.48c35.38,0,65.83-25.02,72.7-59.73l13.71-69.28S548.79,475.19,548.79,474.07Z" />
    </g>
  </svg>
</template>
