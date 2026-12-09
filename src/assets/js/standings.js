import { teams } from '../data/teams.js'

// classifica di un girone calcolata dalle partite concluse
// (vittoria 2 punti, pareggio 1, sconfitta 0; a parità conta la differenza punti)
// senza girone: classifica generale di tutto il campionato
export function computeStandings(matches, competition, girone = null) {
  const ids = teams.filter((t) => t.competition === competition && (!girone || t.girone === girone)).map((t) => t.id)
  const rows = Object.fromEntries(ids.map((id) => [id, { team: id, played: 0, won: 0, drawn: 0, lost: 0, pf: 0, pa: 0, points: 0, form: [] }]))
  matches
    .filter((m) => m.competition === competition && (!girone || m.girone === girone) && m.status === 'finished')
    .sort((a, b) => a.kickoff - b.kickoff)
    .forEach((m) => {
      const h = rows[m.home]
      const a = rows[m.away]
      h.played++; a.played++
      h.pf += m.score.home; h.pa += m.score.away
      a.pf += m.score.away; a.pa += m.score.home
      if (m.score.home > m.score.away) { h.won++; a.lost++; h.points += 2; h.form.push('V'); a.form.push('S') }
      else if (m.score.home < m.score.away) { a.won++; h.lost++; a.points += 2; a.form.push('V'); h.form.push('S') }
      else { h.drawn++; a.drawn++; h.points++; a.points++; h.form.push('P'); a.form.push('P') }
    })
  return Object.values(rows)
    .map((r) => ({ ...r, diff: r.pf - r.pa, form: r.form.slice(-5) }))
    .sort((x, y) => y.points - x.points || y.diff - x.diff || y.pf - x.pf)
}
