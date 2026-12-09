import { ref, reactive } from 'vue'
import { teamsById } from '../data/teams.js'
import { useFollow } from './follow.js'

// ---------------------------------------------------------------------------
// Notifiche in tempo reale: toast a schermo + storico nella campanella.
// Facoltativi: suono e notifica di sistema quando la scheda non è in primo piano.
// ---------------------------------------------------------------------------

const toasts = ref([])
const history = ref([])
const unread = ref(0)
const settings = reactive(JSON.parse(localStorage.getItem('notify-settings') || 'null') || {
  enabled: true,
  sound: false,
  onlyFollowed: false,
})
// eventi in "primo piano" per la pagina partita (es. banner TOUCHDOWN)
const flash = ref(null)
let id = 0

const saveSettings = () => localStorage.setItem('notify-settings', JSON.stringify(settings))

// titolo e tipo grafico di ciascun evento
const kinds = {
  kickoff: { title: "Calcio d'inizio", tone: 'info' },
  touchdown: { title: 'Touchdown', tone: 'score' },
  safety: { title: 'Safety', tone: 'score' },
  interception: { title: 'Intercetto', tone: 'alert' },
  halftime: { title: 'Intervallo', tone: 'info' },
  second_half: { title: 'Inizio 2° tempo', tone: 'info' },
  fulltime: { title: 'Finale', tone: 'final' },
}

function beep(tone) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = tone === 'score' ? 880 : 620
    g.gain.setValueAtTime(0.08, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.35)
  } catch {
    /* audio non disponibile */
  }
}

function push(n) {
  const item = { id: ++id, time: new Date(), ...n }
  history.value = [item, ...history.value].slice(0, 40)
  unread.value++
  if (!settings.enabled) return
  toasts.value = [item, ...toasts.value].slice(0, 4)
  setTimeout(() => dismiss(item.id), 7000)
  if (settings.sound) beep(item.tone)
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    new Notification(`${item.title} · ${item.scoreline}`, { body: item.text, icon: item.logo })
  }
}

function dismiss(toastId) {
  toasts.value = toasts.value.filter((t) => t.id !== toastId)
}

// riceve gli eventi nuovi di una partita e decide cosa mostrare
function notifyEvents(match, events) {
  const { followsMatch } = useFollow()
  events.forEach((ev) => {
    // un touchdown seguito dalla trasformazione: aggiorniamo il punteggio del toast
    if (ev.type === 'conversion') {
      const last = toasts.value.find((t) => t.matchId === match.id && t.type === 'touchdown')
      if (last) {
        last.score = { ...ev.score }
        last.scoreline = scoreline(match, ev.score)
        last.extra = ev.good ? `+${ev.points} trasformazione` : 'Trasformazione fallita'
      }
      return
    }
    if (!ev.major || !kinds[ev.type]) return
    flash.value = { matchId: match.id, event: ev, at: Date.now() }
    if (settings.onlyFollowed && !followsMatch(match)) return
    const team = ev.side ? teamsById[match[ev.side]] : null
    push({
      type: ev.type,
      tone: kinds[ev.type].tone,
      title: ev.pick6 ? 'Pick-six' : kinds[ev.type].title,
      team,
      side: ev.side,
      text: ev.text,
      matchId: match.id,
      home: match.home,
      away: match.away,
      score: { ...ev.score },
      scoreline: scoreline(match, ev.score),
      logo: team ? `${import.meta.env.BASE_URL}logos/${team.id}.svg` : undefined,
    })
  })
}

const scoreline = (m, s) => `${teamsById[m.home].short} ${s.home}-${s.away} ${teamsById[m.away].short}`

async function requestDesktop() {
  if ('Notification' in window) await Notification.requestPermission()
}

export function useNotifications() {
  return {
    toasts, history, unread, settings, flash,
    push, dismiss, notifyEvents, saveSettings, requestDesktop,
    markRead: () => (unread.value = 0),
  }
}
