<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faInstagram, faGithub } from '@fortawesome/free-brands-svg-icons'
import SimControls from './SimControls.vue'
import LogoMark from './LogoMark.vue'

const year = new Date().getFullYear()
const socials = [
  { name: 'Instagram', url: '#', icon: faInstagram },
  { name: 'GitHub', url: '#', icon: faGithub },
]
</script>

<template>
  <footer class="on-dark block-night mt-20 overflow-hidden">
    <div class="mx-auto max-w-7xl px-5 pt-16 pb-8 sm:px-8">
      <div class="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <p class="display text-[clamp(2.5rem,7vw,6rem)]">Ogni down.<br /><span class="text-accent">In diretta.</span></p>
        <div class="flex flex-col items-start gap-5 md:items-end">
          <router-link to="/?filtro=live#partite" class="cta">Segui il live <span>↗</span></router-link>
          <ul class="flex gap-3">
            <li v-for="social in socials" :key="social.name">
              <a :href="social.url" target="_blank" rel="noopener" :title="social.name" class="grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-white transition hover:-translate-y-0.5 hover:bg-accent">
                <FontAwesomeIcon :icon="social.icon" class="text-lg" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div class="mt-14 flex flex-col gap-4 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
        <p class="flex items-center gap-2"><LogoMark :size="18" tile /> &copy; {{ year }} HUB FLAG · Progetto di tesi · Squadre e gironi da fidaf.org, risultati simulati</p>
        <SimControls />
      </div>
    </div>
  </footer>
</template>
