<script setup>
// marchio HUB FLAG (logo definitivo): lettere oblique bianche e tratto arancio.
// tile = con il quadrato blu del logo; senza tile solo il segno, su fondo scuro.
defineProps({ size: { type: Number, default: 28 }, tile: Boolean })
</script>

<template>
  <svg :width="size" :height="size" :viewBox="tile ? '0 0 1080 1080' : '215 200 650 680'" aria-hidden="true" class="shrink-0" :style="tile ? { borderRadius: size * 0.18 + 'px' } : null">
    <rect v-if="tile" width="1080" height="1080" fill="var(--brand)" />
    <g :color="tile ? '#fff' : null">
      <path fill="currentColor" d="M248.1,862.35l89.16-596.25c4.17-27.84,28.08-48.45,56.23-48.45h80.03l-89.18,593.89c-4.36,29.03-29.26,50.52-58.6,50.6L248.1,862.35Z" />
      <path fill="currentColor" d="M602.15,667.59l-21.67,144.38c-4.32,28.78-29,50.09-58.1,50.17l-78.08.2,29.12-194.75H602.15Z" />
      <path fill="currentColor" d="M831.9,217.2l-13.71,69.28c-6.87,34.72-37.32,59.73-72.71,59.73h-95.07l-9.51,63.35h-128.89l22.58-150.99c.8-5.36,2.47-10.4,4.85-14.99,8.01-15.46,24.08-25.8,42.3-25.93.11.01.23.01.34,0,23.29.07,54.82.05,87.63.01C747.23,217.53,831.9,217.2,831.9,217.2Z" />
      <path fill="var(--accent)" d="M502.88,474.07l-21.91,129.01h223.48c35.39,0,65.84-25.02,72.71-59.73l13.71-69.28S502.88,475.19,502.88,474.07Z" />
    </g>
  </svg>
</template>
