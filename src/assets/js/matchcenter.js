import { reactive, ref, computed } from 'vue'
import { buildSchedule } from './schedule.js'
import { advance, start } from './engine.js'
import { liveRng } from './rng.js'
import { useNotifications } from './notifications.js'

// ---------------------------------------------------------------------------
// "Store" del matchcenter: contiene tutte le partite e fa girare la
// simulazione live. Quando avremo un feed reale (API, Google Sheet, Firebase…)
// basterà sostituire tick() con la lettura dei dati e chiamare notifyEvents().
// ---------------------------------------------------------------------------

const matches = reactive(buildSchedule())
// velocità della simulazione: secondi di gioco per ogni secondo reale
const speed = ref(Number(localStorage.getItem('sim-speed')) || 4)
const running = ref(true)
let timer = null

function tick() {
  if (!running.value) return
  const { notifyEvents } = useNotifications()
  const now = Date.now()
  // squadre impegnate adesso: in un concentramento una squadra non può
  // iniziare la partita successiva finché non ha finito quella in corso
  const busy = new Set()
  matches.forEach((m) => {
    if (m.status === 'live' || m.status === 'halftime') busy.add(m.home).add(m.away)
  })
  matches.forEach((m) => {
    if (m.status === 'scheduled' && m.kickoff.getTime() <= now && m.kickoff.getTime() > now - 6 * 3600e3) {
      if (busy.has(m.home) || busy.has(m.away)) return
      busy.add(m.home).add(m.away)
      m.kickoff = new Date(now)
      notifyEvents(m, start(m, liveRng))
    } else if (m.status === 'live' || m.status === 'halftime') {
      const events = advance(m, speed.value, liveRng)
      if (events.length) notifyEvents(m, events)
    }
  })
}

export function startSimulation() {
  if (timer) return
  timer = setInterval(tick, 1000)
}

export function useMatchCenter() {
  const liveMatches = computed(() => matches.filter((m) => m.status === 'live' || m.status === 'halftime'))
  const getMatch = (id) => matches.find((m) => m.id === id)
  const setSpeed = (v) => {
    speed.value = v
    localStorage.setItem('sim-speed', v)
  }
  return { matches, liveMatches, getMatch, speed, setSpeed, running }
}
