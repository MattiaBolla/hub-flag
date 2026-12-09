import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import MatchView from './views/MatchView.vue'
import CompetitionsView from './views/CompetitionsView.vue'
import TeamsView from './views/TeamsView.vue'
import TeamView from './views/TeamView.vue'
import PlayerView from './views/PlayerView.vue'
import PlayersView from './views/PlayersView.vue'
import NotFoundView from './views/NotFoundView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/partita/:id', component: MatchView },
  { path: '/campionati', component: CompetitionsView },
  { path: '/classifica', redirect: '/campionati' },
  { path: '/squadre', component: TeamsView },
  { path: '/squadra/:id', component: TeamView },
  { path: '/statistiche', component: PlayersView },
  { path: '/giocatori', redirect: '/statistiche' },
  { path: '/giocatore/:id', component: PlayerView },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (to, from, saved) => {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 90, behavior: 'smooth' }
    // cambiando solo i filtri della home non torniamo in cima
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

export default router
