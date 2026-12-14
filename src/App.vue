<script setup>
import { provide, onMounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import Footer from './components/Footer.vue'
import ToastStack from './components/ToastStack.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { useMatchCenter, startSimulation } from './assets/js/matchcenter.js'

const matchcenter = useMatchCenter()
provide('matchcenter', matchcenter)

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
