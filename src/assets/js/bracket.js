import { computeStandings } from './standings.js'
import { gameProgress } from './engine.js'
import { createRng } from './rng.js'

// ---------------------------------------------------------------------------
// Final 8: accoppiamenti dei quarti (1-8, 4-5, 3-6, 2-7) secondo la classifica
// generale attuale e probabilità di ogni squadra di qualificarsi ai quarti.
// La probabilità si stima simulando (in base all'overall delle squadre) molte volte le partite ancora da finire
// (quelle live ripartono dal punteggio attuale) e contando quante volte la
// squadra chiude tra le prime 8.
// ---------------------------------------------------------------------------

const SIMS = 1500
import { teamsById } from '../data/teams.js'

// scarto medio atteso per punto di overall di differenza (tarato sul motore)
const PTS_PER_OVR = 1.15
const ovr = (team) => teamsById[team].overall ?? 75

export function quarterFinals(matches, competition) {
  const table = computeStandings(matches, competition)
  const open = matches.filter((m) => m.competition === competition && m.status !== 'finished')

  const inTop8 = Object.fromEntries(table.map((r) => [r.team, 0]))
  if (!open.length) {
    table.slice(0, 8).forEach((r) => (inTop8[r.team] = SIMS))
  } else {
    const rng = createRng(`final8-${competition}`)
    const gauss = () => Math.sqrt(-2 * Math.log(rng.next() || 1e-9)) * Math.cos(2 * Math.PI * rng.next())
    for (let n = 0; n < SIMS; n++) {
      const pts = {}
      const diff = {}
      table.forEach((r) => ((pts[r.team] = r.points), (diff[r.team] = r.diff)))
      open.forEach((m) => {
        const rem = m.status === 'scheduled' ? 1 : 1 - gameProgress(m)
        const now = m.score.home - m.score.away
        const margin = Math.round(now + (ovr(m.home) - ovr(m.away)) * PTS_PER_OVR * rem + gauss() * 14 * Math.sqrt(rem))
        if (margin > 0) pts[m.home] += 2
        else if (margin < 0) pts[m.away] += 2
        else { pts[m.home]++; pts[m.away]++ }
        diff[m.home] += margin
        diff[m.away] -= margin
      })
      table
        .map((r) => r.team)
        .sort((a, b) => pts[b] - pts[a] || diff[b] - diff[a])
        .slice(0, 8)
        .forEach((t) => inTop8[t]++)
    }
  }

  const prob = (team) => inTop8[team] / SIMS
  const seeds = table.slice(0, 8).map((r, i) => ({ ...r, seed: i + 1, prob: prob(r.team) }))
  const s = (n) => seeds[n - 1]
  return {
    final: !open.length, // classifica definitiva
    quarters: [
      { id: 'qf1', a: s(1), b: s(8) },
      { id: 'qf2', a: s(4), b: s(5) },
      { id: 'qf3', a: s(3), b: s(6) },
      { id: 'qf4', a: s(2), b: s(7) },
    ],
    // squadre fuori dalle prime 8 che possono ancora entrarci
    contenders: table.slice(8).map((r, i) => ({ ...r, seed: i + 9, prob: prob(r.team) })).filter((r) => r.prob > 0),
  }
}
