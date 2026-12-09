import { playersById, rosterOf, shortName } from './players.js'
import { teamsById } from '../data/teams.js'

const code = (match, side) => teamsById[match[side]].short

// vantaggio dell'attacco in base all'overall delle squadre (da -0.35 a +0.35):
// le squadre più forti completano più passaggi, perdono meno palloni e
// fanno più giocate lunghe, quindi vincono più spesso (ma non sempre)
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
function edge(match, off) {
  const o = teamsById[match[off]].overall ?? 75
  const d = teamsById[match[off === 'home' ? 'away' : 'home']].overall ?? 75
  return clamp((o - d) / 130, -0.35, 0.35)
}

// ---------------------------------------------------------------------------
// Motore di simulazione di una partita di flag football 5vs5 (regole IFAF
// semplificate): due tempi da 20 minuti, campo da 50 yard, si parte dalla
// propria linea delle 5 yard, 4 tentativi per passare metà campo e altri 4
// per segnare. Touchdown 6 punti, trasformazione da 1 o 2 punti, safety 2.
// Lo stesso motore serve sia per le partite già concluse (con rng col seme)
// sia per quelle live (rng vero, avanzate da un timer).
// ---------------------------------------------------------------------------

export const HALF_LENGTH = 20 * 60 // secondi per tempo
const FIELD = 50
const MIDFIELD = 25

const emptyTeamStats = () => ({
  touchdowns: 0,
  passYards: 0,
  rushYards: 0,
  completions: 0,
  attempts: 0,
  interceptions: 0, // intercetti subiti
  sacks: 0, // sack effettuati in difesa
  flagPulls: 0,
  firstDowns: 0,
  conversionsMade: 0,
  conversionsAtt: 0,
  turnoversOnDowns: 0,
  penalties: 0,
  possession: 0, // secondi di possesso
})

export function createMatch({ id, competition, girone, giornata, round, venue, field, home, away, kickoff, seed }) {
  return {
    id,
    competition,
    girone,
    giornata,
    round,
    venue,
    field,
    home,
    away,
    kickoff,
    seed,
    status: 'scheduled', // scheduled | live | halftime | finished
    period: 0,
    clock: 0, // secondi trascorsi nel tempo in corso
    score: { home: 0, away: 0 },
    halfScores: [
      { home: 0, away: 0 },
      { home: 0, away: 0 },
    ],
    events: [],
    stats: { home: emptyTeamStats(), away: emptyTeamStats() },
    playerStats: {},
    drive: null,
    timeouts: { home: 2, away: 2 },
    nextPlayIn: 0,
    halftimeLeft: 0,
  }
}

const other = (side) => (side === 'home' ? 'away' : 'home')

function pstat(match, playerId) {
  if (!match.playerStats[playerId]) {
    match.playerStats[playerId] = {
      passYds: 0, comp: 0, att: 0, passTd: 0, int: 0,
      rec: 0, recYds: 0, recTd: 0, rushYds: 0, rushTd: 0,
      flags: 0, sacks: 0, defInt: 0, defTd: 0,
    }
  }
  return match.playerStats[playerId]
}

// sceglie un giocatore della squadra per ruolo (con qualche "preferito")
function pickPlayer(match, side, roles, rng) {
  const teamId = match[side]
  const roster = rosterOf(teamId).filter((p) => roles.includes(p.position))
  // il primo della lista è il titolare: lo favoriamo
  if (roster.length > 1 && rng.chance(0.55)) return roster[0]
  return rng.pick(roster)
}

function addEvent(match, ev) {
  const event = {
    id: `${match.id}-${match.events.length + 1}`,
    period: match.period,
    clock: match.clock,
    score: { ...match.score },
    ...ev,
  }
  match.events.push(event)
  return event
}

function startDrive(match, side, ballOn = 5) {
  match.drive = { side, ballOn, down: 1, plays: 0 }
}

function kickoff(match, period, firstSide) {
  match.period = period
  match.clock = 0
  match.status = 'live'
  startDrive(match, firstSide)
  return addEvent(match, {
    type: period === 1 ? 'kickoff' : 'second_half',
    side: firstSide,
    major: period === 1,
    text: period === 1 ? 'Inizio partita' : 'Inizio secondo tempo',
  })
}

function scorePoints(match, side, pts) {
  match.score[side] += pts
  match.halfScores[match.period - 1][side] += pts
}

// trasformazione dopo il touchdown
function conversion(match, side, rng, created) {
  const two = rng.chance(0.3)
  const e = edge(match, side)
  const ok = rng.chance(clamp((two ? 0.45 : 0.72) + e * 0.5, 0.15, 0.95))
  const st = match.stats[side]
  st.conversionsAtt++
  const qb = pickPlayer(match, side, ['QB'], rng)
  const rec = pickPlayer(match, side, ['WR', 'RB', 'C'], rng)
  if (ok) {
    st.conversionsMade++
    scorePoints(match, side, two ? 2 : 1)
  }
  created.push(
    addEvent(match, {
      type: 'conversion',
      side,
      points: two ? 2 : 1,
      good: ok,
      player: rec.id,
      assist: qb.id,
      major: false,
      text: ok
        ? `Trasformazione da ${two ? 2 : 1} punt${two ? 'i' : 'o'} riuscita (${shortName(qb)} → ${shortName(rec)})`
        : `Trasformazione da ${two ? 2 : 1} punt${two ? 'i' : 'o'} fallita`,
    }),
  )
}

// un singolo "snap": restituisce gli eventi creati
function runPlay(match, rng) {
  const created = []
  const d = match.drive
  const off = d.side
  const def = other(off)
  const st = match.stats[off]
  const dst = match.stats[def]
  d.plays++
  const qb = pickPlayer(match, off, ['QB'], rng)
  const defender = pickPlayer(match, def, ['DB', 'S', 'RS'], rng)
  const toGoal = FIELD - d.ballOn
  const roll = rng.next()
  const e = edge(match, off)
  const pInt = clamp(0.035 - e * 0.05, 0.01, 0.06)
  const pSack = pInt + clamp(0.04 - e * 0.04, 0.015, 0.06)
  let gained = 0
  let endDrive = null // 'td' | 'turnover' | 'safety' | 'int'

  if (roll < pInt) {
    // intercetto
    st.attempts++
    st.interceptions++
    pstat(match, qb.id).att++
    pstat(match, qb.id).int++
    pstat(match, defender.id).defInt++
    const pick6 = rng.chance(0.2)
    if (pick6) {
      scorePoints(match, def, 6)
      dst.touchdowns++
      pstat(match, defender.id).defTd++
      created.push(addEvent(match, {
        type: 'touchdown', side: def, pick6: true, player: defender.id, major: true,
        text: `Pick-six! ${shortName(defender)} intercetta ${shortName(qb)} e va in meta`,
      }))
      conversion(match, def, rng, created)
      startDrive(match, off)
    } else {
      created.push(addEvent(match, {
        type: 'interception', side: def, player: defender.id, victim: qb.id, major: true,
        text: `Intercetto di ${shortName(defender)} su lancio di ${shortName(qb)}`,
      }))
      startDrive(match, def, Math.max(5, FIELD - d.ballOn))
    }
    return created
  } else if (roll < pSack) {
    // sack del rusher
    const rusher = pickPlayer(match, def, ['RS', 'S'], rng)
    gained = -rng.int(2, 6)
    dst.sacks++
    pstat(match, rusher.id).sacks++
    if (d.ballOn + gained <= 0 && rng.chance(0.7)) {
      scorePoints(match, def, 2)
      created.push(addEvent(match, {
        type: 'safety', side: def, player: rusher.id, major: true,
        text: `Safety! ${shortName(rusher)} toglie la flag a ${shortName(qb)} in end zone`,
      }))
      startDrive(match, def)
      return created
    }
    created.push(addEvent(match, {
      type: 'sack', side: def, player: rusher.id, major: false,
      text: `Sack di ${shortName(rusher)} (${gained} yd)`,
    }))
  } else if (roll < pSack + 0.045) {
    // corsa
    const rb = pickPlayer(match, off, ['RB', 'QB', 'WR'], rng)
    gained = rng.chance(clamp(0.12 + e * 0.25, 0.03, 0.3)) ? rng.int(10, 30) : rng.int(-1, 7)
    st.rushYards += Math.min(gained, toGoal)
    pstat(match, rb.id).rushYds += Math.min(gained, toGoal)
    if (gained >= toGoal) {
      pstat(match, rb.id).rushTd++
      endDrive = { type: 'td', player: rb.id, text: `Touchdown su corsa di ${shortName(rb)} (${toGoal} yd)` }
    } else {
      dst.flagPulls++
      pstat(match, defender.id).flags++
    }
  } else if (roll < pSack + 0.075) {
    // penalità: piccolo guadagno o perdita
    const onDefense = rng.chance(0.5)
    gained = onDefense ? 5 : -5
    ;(onDefense ? dst : st).penalties++
    created.push(addEvent(match, {
      type: 'penalty', side: onDefense ? def : off, major: false,
      text: onDefense ? 'Penalità alla difesa: +5 yard' : "Penalità all'attacco: -5 yard",
    }))
  } else {
    // passaggio
    const target = pickPlayer(match, off, ['WR', 'WR', 'RB', 'C'], rng)
    st.attempts++
    pstat(match, qb.id).att++
    if (rng.chance(clamp(0.7 + e * 0.45, 0.4, 0.92))) {
      gained = rng.chance(clamp(0.18 + e * 0.3, 0.05, 0.35)) ? rng.int(15, 45) : rng.int(3, 12)
      const yds = Math.min(gained, toGoal)
      st.completions++
      st.passYards += yds
      const q = pstat(match, qb.id)
      const r = pstat(match, target.id)
      q.comp++
      q.passYds += yds
      r.rec++
      r.recYds += yds
      if (gained >= toGoal) {
        q.passTd++
        r.recTd++
        endDrive = { type: 'td', player: target.id, assist: qb.id, text: `Touchdown! ${shortName(qb)} trova ${shortName(target)} per ${toGoal} yard` }
      } else {
        dst.flagPulls++
        pstat(match, defender.id).flags++
      }
    } else {
      gained = 0
    }
  }

  if (endDrive?.type === 'td') {
    scorePoints(match, off, 6)
    st.touchdowns++
    created.push(addEvent(match, { type: 'touchdown', side: off, player: endDrive.player, assist: endDrive.assist, major: true, text: endDrive.text }))
    conversion(match, off, rng, created)
    startDrive(match, def)
    return created
  }

  // avanzamento e gestione dei tentativi
  const before = d.ballOn
  d.ballOn = Math.max(1, d.ballOn + gained)
  if (before < MIDFIELD && d.ballOn >= MIDFIELD) {
    st.firstDowns++
    d.down = 1
  } else {
    d.down++
  }
  if (d.down > 4) {
    st.turnoversOnDowns++
    created.push(addEvent(match, {
      type: 'turnover_downs', side: def, major: false,
      text: `Palla persa sui down: possesso ${code(match, def)}`,
    }))
    // in flag football la nuova squadra riparte sempre dalle proprie 5
    startDrive(match, def)
  }
  return created
}

// fa avanzare la partita di "seconds" secondi di gioco.
// Restituisce gli eventi nuovi (usati per le notifiche).
export function advance(match, seconds, rng) {
  const created = []
  if (match.status === 'finished' || match.status === 'scheduled') return created

  let left = seconds
  while (left > 0 && match.status !== 'finished') {
    if (match.status === 'halftime') {
      const step = Math.min(left, match.halftimeLeft)
      match.halftimeLeft -= step
      left -= step
      if (match.halftimeLeft <= 0) {
        created.push(kickoff(match, 2, match.events[0]?.side === 'home' ? 'away' : 'home'))
      }
      continue
    }
    const step = Math.min(left, match.nextPlayIn, HALF_LENGTH - match.clock)
    match.clock += step
    match.stats[match.drive.side].possession += step
    match.nextPlayIn -= step
    left -= step

    if (match.clock >= HALF_LENGTH) {
      if (match.period === 1) {
        match.status = 'halftime'
        match.halftimeLeft = 5 * 60
        created.push(addEvent(match, { type: 'halftime', major: true, text: 'Fine primo tempo' }))
      } else {
        match.status = 'finished'
        match.drive = null
        created.push(addEvent(match, { type: 'fulltime', major: true, text: 'Partita terminata' }))
      }
      continue
    }
    if (match.nextPlayIn <= 0) {
      created.push(...runPlay(match, rng))
      // time out ogni tanto, quando si avvicina la fine del tempo
      if (match.clock > HALF_LENGTH - 240 && rng.chance(0.06)) {
        const side = rng.pick(['home', 'away'])
        if (match.timeouts[side] > 0) {
          match.timeouts[side]--
          created.push(addEvent(match, { type: 'timeout', side, major: false, text: `Time out ${code(match, side)}` }))
        }
      }
      match.nextPlayIn = rng.int(18, 30)
    }
  }
  return created
}

// avvio della partita (calcio d'inizio / lancio della moneta)
export function start(match, rng) {
  match.timeouts = { home: 2, away: 2 }
  match.nextPlayIn = rng.int(10, 25)
  return [kickoff(match, 1, rng.chance(0.5) ? 'home' : 'away')]
}

// minuto di gioco "globale" (0..40) utile per barre di avanzamento
export function gameProgress(match) {
  if (match.status === 'finished') return 1
  if (match.status === 'scheduled') return 0
  if (match.status === 'halftime') return 0.5
  return ((match.period - 1) * HALF_LENGTH + match.clock) / (2 * HALF_LENGTH)
}

export { playersById }
