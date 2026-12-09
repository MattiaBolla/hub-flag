<script setup>
// intestazione di pagina: blocco blu notte con strisce oblique,
// titolo enorme e foto incorniciata a destra (stile Pulse)
defineProps({
  image: String,
  eyebrow: String,
  title: String,
  accent: String, // parte del titolo in arancio
  small: Boolean,
})
</script>

<template>
  <section class="block-night on-dark relative isolate overflow-hidden">
    <div
      class="mx-auto grid max-w-7xl items-end gap-8 px-5 sm:px-8 md:grid-cols-[1fr_auto]"
      :class="small ? 'py-12 md:py-14' : 'py-16 md:py-20'"
    >
      <div>
        <p v-if="eyebrow" class="label mb-4 inline-flex items-center gap-2 text-white/80"><span class="dash"></span>{{ eyebrow }}</p>
        <h1 class="display text-[clamp(2.8rem,8vw,6.5rem)]">
          {{ title }}<span v-if="accent" class="text-accent">{{ accent }}</span>
        </h1>
        <slot />
      </div>
      <div v-if="image" class="relative hidden md:block">
        <div class="glass relative h-44 w-72 overflow-hidden !rounded-3xl p-1.5 lg:h-52 lg:w-96">
          <img :src="image" alt="" class="h-full w-full rounded-[1.2rem] object-cover" />
        </div>
      </div>
    </div>
  </section>
</template>
