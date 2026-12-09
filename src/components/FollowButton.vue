<script setup>
import { StarIcon } from '@heroicons/vue/24/outline'
import { StarIcon as StarSolid } from '@heroicons/vue/24/solid'
import { useFollow } from '../assets/js/follow.js'

defineProps({ id: { type: String, required: true }, label: String })
const { isFollowed, toggle } = useFollow()
</script>

<template>
  <button
    class="inline-flex items-center gap-1.5 rounded-lg p-1.5 text-muted transition hover:text-accent"
    :title="isFollowed(id) ? 'Smetti di seguire' : 'Segui (notifiche dedicate)'"
    @click.stop.prevent="toggle(id)"
  >
    <StarSolid v-if="isFollowed(id)" class="h-5 w-5 text-accent" />
    <StarIcon v-else class="h-5 w-5" />
    <span v-if="label" class="text-sm font-semibold">{{ isFollowed(id) ? 'Seguita' : label }}</span>
  </button>
</template>
