<script setup>
import { provide, onMounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import Footer from './components/Footer.vue'
import ToastStack from './components/ToastStack.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { useMatchCenter, startSimulation } from './assets/js/matchcenter.js'

// come nel repo di riferimento: i dati stanno in App.vue e
// vengono passati alle pagine con provide / inject
const matchcenter = useMatchCenter()
provide('matchcenter', matchcenter)

// avvia il "feed" live simulato
onMounted(startSimulation)
</script>

<template>
  <AppHeader />
  <main class="min-h-screen">
    <router-view />
  </main>
  <Footer />
  <ToastStack />
  <ThemeToggle />
</template>
