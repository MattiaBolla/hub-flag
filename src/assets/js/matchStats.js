import { rosterOf, playersById, shortName } from './players.js'
import { teamsById } from '../data/teams.js'
import { HALF_LENGTH } from './engine.js'
import { createRng } from './rng.js'
import { statLine } from './playerStats.js'

// ---------------------------------------------------------------------------
// Statistiche "derivate" di una partita: migliori in campo, candidati MVP,
// andamento del punteggio, riassunto testuale, meteo simulato.
// ---------------------------------------------------------------------------

// valore di una prestazione (per scegliere i migliori e i candidati MVP)
export function impact(s) {
  if (!s) return 0
  return (s.passTd + s.recTd + s.rushTd + s.defTd) * 6 + s.defInt * 5 + s.sacks * 3 + s.flags + (s.passYds + s.recYds + s.rushYds) / 10 - s.int * 3
}

const statOf = (match, p) => match.playerStats[p.id]

// migliori della squadra in questa partita: lanciatore, ricevitore, difensore
export function leaders(match, side) {
  const roster = rosterOf(match[side]).filter((p) => statOf(match, p))
  const best = (fn) => [...roster].sort((a, b) => fn(statOf(match, b)) - fn(statOf(match, a)))[0]
  const qb = best((s) => s.comp + s.passTd * 5)
  const rec = best((s) => s.recYds + s.recTd * 20)
  const def = best((s) => s.flags + s.sacks * 3 + s.defInt * 5 + s.defTd * 8)
  const q = qb && statOf(match, qb)
  const r = rec && statOf(match, rec)
  const d = def && statOf(match, def)
  return [
    q?.att && { role: 'Quarterback', player: qb, value: q.comp, unit: 'comp', line: `${q.comp} passaggi completati · ${q.passTd} TD pass` },
    r?.rec && { role: 'Ricevitore', player: rec, value: r.recYds, unit: 'yd', line: `${r.rec} ricezioni · ${r.recTd} TD` },
    d && { role: 'Difesa', player: def, value: d.flags, unit: 'flag', line: `${d.defInt} INT · ${d.defTd} pick six · ${d.sacks} sack` },
  ].filter(Boolean)
}

// i 4 giocatori con la prestazione migliore (entrambe le squadre)
export function mvpCandidates(match) {
  return Object.entries(match.playerStats)
    .map(([id, s]) => ({ player: playersById[id], score: impact(s), stats: s }))
    .filter((c) => c.player)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}

// riga di statistiche leggibile per un giocatore (stesse voci di tutta l'app)
export { statLine }

// punteggio nel tempo (per il grafico "andamento")
export function scoreTimeline(match) {
  const pts = [{ t: 0, home: 0, away: 0 }]
  match.events.forEach((e) => {
    const last = pts[pts.length - 1]
    if (e.score.home !== last.home || e.score.away !== last.away) {
      pts.push({ t: (e.period - 1) * HALF_LENGTH + e.clock, home: e.score.home, away: e.score.away })
    }
  })
  const now = match.status === 'finished' ? 2 * HALF_LENGTH : match.status === 'halftime' ? HALF_LENGTH : (Math.max(1, match.period) - 1) * HALF_LENGTH + match.clock
  pts.push({ t: now, home: match.score.home, away: match.score.away })
  return pts
}

// riassunto automatico della partita
export function recap(match) {
  const h = teamsById[match.home].name
  const a = teamsById[match.away].name
  const { home, away } = match.score
  const [h1, h2] = match.halfScores
  if (match.status === 'scheduled') return `${h} e ${a} si affrontano nel ${match.giornata}° concentramento del ${match.girone}.`
  const halves = `Il primo tempo è finito ${h1.home}-${h1.away}${match.status === 'finished' ? `, il secondo ${h2.home}-${h2.away}` : ''}.`
  const tds = match.events.filter((e) => e.type === 'touchdown')
  const top = mvpCandidates(match)[0]
  const star = top ? ` Il migliore finora: ${shortName(top.player)} (${statLine(top.stats)}).` : ''
  if (match.status !== 'finished') {
    const lead = home === away ? 'In parità' : `${home > away ? h : a} avanti`
    return `${lead} ${Math.max(home, away)}-${Math.min(home, away)}. ${halves} ${tds.length} touchdown fin qui.${star}`
  }
  if (home === away) return `${h} e ${a} pareggiano ${home}-${away}. ${halves}${star}`
  const [w, l, ws, ls] = home > away ? [h, a, home, away] : [a, h, away, home]
  return `${w} batte ${l} ${ws}-${ls}. ${halves} In totale ${tds.length} touchdown.${star}`
}

// meteo simulato (stabile per partita)
export function weather(match) {
  const rng = createRng('meteo-' + match.id)
  const sky = rng.pick(['Sereno', 'Poco nuvoloso', 'Nuvoloso', 'Sereno', 'Pioggia leggera'])
  return { sky, temp: rng.int(9, 24), wind: rng.int(3, 22) }
}
