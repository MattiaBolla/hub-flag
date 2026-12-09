<script setup>
import { computed, ref, onMounted } from 'vue'
defineProps({ modelValue: Number })
const emit = defineEmits(['update:modelValue'])

// giorni da -30 a +14 rispetto a oggi (gironi, bowl e Final 8)
const days = computed(() =>
  Array.from({ length: 45 }, (_, i) => {
    const offset = i - 30
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return {
      offset,
      weekday: offset === 0 ? 'Oggi' : d.toLocaleDateString('it-IT', { weekday: 'short' }),
      day: d.getDate(),
    }
  }),
)
// all'apertura la striscia si posiziona sul giorno scelto
const strip = ref(null)
onMounted(() => {
  const el = strip.value?.querySelector('[data-active]')
  if (el) strip.value.scrollLeft = el.offsetLeft - strip.value.clientWidth / 2 + el.clientWidth / 2
})
</script>

<template>
  <div ref="strip" class="no-scrollbar relative flex gap-2 overflow-x-auto">
    <button
      v-for="d in days"
      :key="d.offset"
      :data-active="modelValue === d.offset || null"
      class="flex min-w-16 shrink-0 flex-col items-center chip px-3 py-2.5"
      :class="modelValue === d.offset ? 'is-active' : ''"
      @click="emit('update:modelValue', d.offset)"
    >
      <span class="text-[11px] font-semibold uppercase tracking-wide">{{ d.weekday }}</span>
      <span class="text-xl font-bold leading-tight tabular">{{ d.day }}</span>
    </button>
  </div>
</template>
