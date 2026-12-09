<script setup>
import LogoMark from '../components/LogoMark.vue'
</script>

<template>
  <div class="mx-auto max-w-7xl px-5 pt-24 pb-24 text-center">
    <LogoMark :size="48" class="mx-auto" />
    <h1 class="display mt-6 text-[clamp(3rem,9vw,7rem)]">Fuori dal <span class="text-accent">campo.</span></h1>
    <p class="mt-4 text-muted">Questa pagina non esiste.</p>
    <router-link to="/" class="cta mt-8">Torna alle partite <span>↗</span></router-link>
  </div>
</template>
