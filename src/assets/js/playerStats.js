import { rosterOf } from './players.js'

// ---------------------------------------------------------------------------
// Le statistiche mostrate nell'app (stesso elenco ovunque: partita,
// scheda giocatore, classifiche). group: QB = quarterback, WR = ricevitori,
// DIF = difesa. value legge il numero dalle statistiche del giocatore.
// ---------------------------------------------------------------------------
export const STATS = [
  { id: 'comp', unit: 'completati', group: 'QB', label: 'Passaggi completati', short: 'Comp', value: (s) => s.comp },
  { id: 'passTd', unit: 'TD pass', group: 'QB', label: 'Touchdown pass', short: 'TD pass', value: (s) => s.passTd },
  { id: 'recTd', unit: 'TD ric', group: 'WR', label: 'Touchdown ricevitore', short: 'TD', value: (s) => s.recTd },
  { id: 'rec', unit: 'ricezioni', group: 'WR', label: 'Ricezioni', short: 'Ric', value: (s) => s.rec },
  { id: 'recYds', unit: 'yd ricevute', group: 'WR', label: 'Yard ricevute', short: 'Yd', value: (s) => s.recYds },
  { id: 'flags', unit: 'flag pull', group: 'DIF', label: 'Flag pull', short: 'Flag', value: (s) => s.flags },
  { id: 'defInt', unit: 'INT', group: 'DIF', label: 'Intercetti', short: 'INT', value: (s) => s.defInt },
  { id: 'defTd', unit: 'pick six', group: 'DIF', label: 'Pick six', short: 'Pick 6', value: (s) => s.defTd },
  { id: 'sacks', unit: 'sack', group: 'DIF', label: 'Sack', short: 'Sack', value: (s) => s.sacks },
]
export const GROUPS = { QB: 'Quarterback', WR: 'Ricevitori', DIF: 'Difesa' }

// somma le statistiche di un giocatore su tutte le partite giocate (anche live)
export function seasonStats(matches, playerId) {
  const tot = { games: 0, passYds: 0, comp: 0, att: 0, passTd: 0, int: 0, rec: 0, recYds: 0, recTd: 0, rushYds: 0, rushTd: 0, flags: 0, sacks: 0, defInt: 0, defTd: 0 }
  matches.forEach((m) => {
    const s = m.playerStats[playerId]
    if (!s) return
    tot.games++
    Object.keys(s).forEach((k) => (tot[k] += s[k]))
  })
  return tot
}

// totali di squadra in una partita (somma dei giocatori)
export function teamTotals(match, side) {
  const tot = Object.fromEntries(STATS.map((d) => [d.id, 0]))
  rosterOf(match[side]).forEach((p) => {
    const s = match.playerStats[p.id]
    if (s) STATS.forEach((d) => (tot[d.id] += d.value(s)))
  })
  return tot
}

// riga leggibile con le statistiche non nulle (max n voci)
export function statLine(s, n = 3) {
  if (!s) return ''
  return STATS.filter((d) => d.value(s))
    .slice(0, n)
    .map((d) => `${d.value(s)} ${d.unit}`)
    .join(' · ')
}
