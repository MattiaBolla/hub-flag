import { HALF_LENGTH } from './engine.js'

// risolve un percorso relativo rispetto alla base dell'app (come nel repo di riferimento)
export function resolveImageUrl(image) {
  if (typeof image !== 'string' || image === '') return image
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(image)) return image
  return `${import.meta.env.BASE_URL}${image.replace(/^\/+/, '')}`
}


// tempo di gioco in formato "1T 12:34" (tempo trascorso)
export function clockLabel(m) {
  if (m.status === 'halftime') return 'Intervallo'
  if (m.status === 'finished') return 'Finale'
  if (m.status === 'scheduled') return timeOf(m.kickoff)
  return `${m.period}T ${mmss(m.clock)}`
}

export const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export const minuteOf = (ev) => `${ev.period}T ${mmss(ev.clock)}`
export const absoluteMinute = (ev) => Math.floor(((ev.period - 1) * HALF_LENGTH + ev.clock) / 60)

export const timeOf = (d) => d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })

export function dayLabel(d) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  const diff = Math.round((x - today) / 86400000)
  if (diff === 0) return 'Oggi'
  if (diff === -1) return 'Ieri'
  if (diff === 1) return 'Domani'
  return x.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
}

export const isLive = (m) => m.status === 'live' || m.status === 'halftime'
