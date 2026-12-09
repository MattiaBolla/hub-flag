import { competitions, teamsById } from '../data/teams.js'
import { createMatch, start, advance, HALF_LENGTH } from './engine.js'
import { createRng } from './rng.js'
import { computeStandings } from './standings.js'

// ---------------------------------------------------------------------------
// Calendario simulato con la struttura dei campionati:
// 1. gironi: tre "concentramenti" per girone (tutte le squadre del girone
//    si affrontano in un unico campo, su due campi in contemporanea);
// 2. bowl interdivisionali: squadre di gironi diversi, 4 partite a squadra,
//    con le qualificate prese dalla classifica generale del momento;
// 3. Final 8 a eliminazione diretta (accoppiamenti e probabilità di qualificazione, vedi bracket.js).
// Le date sono spostate attorno a oggi per la demo; i risultati sono inventati.
// ---------------------------------------------------------------------------

// tutte le coppie del girone, in un ordine che alterna le squadre
function roundRobinPairs(ids) {
  const list = ids.length % 2 ? [...ids, null] : [...ids]
  const pairs = []
  for (let r = 0; r < list.length - 1; r++) {
    for (let i = 0; i < list.length / 2; i++) {
      const a = list[i]
      const b = list[list.length - 1 - i]
      if (a && b) pairs.push(r % 2 ? [b, a] : [a, b])
    }
    list.splice(1, 0, list.pop())
  }
  return pairs
}

const atDay = (offsetDays, hours, minutes = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  d.setHours(hours, minutes, 0, 0)
  return d
}

// gioca una partita intera in modo deterministico
function playFull(match) {
  const rng = createRng(match.seed)
  start(match, rng)
  while (match.status !== 'finished') advance(match, 60, rng)
}

// porta una partita a un certo punto (per le live già iniziate)
function playUntil(match, gameSeconds) {
  const rng = createRng(match.seed)
  start(match, rng)
  advance(match, gameSeconds, rng)
}

export function buildSchedule() {
  const now = new Date()
  const matches = []

  Object.values(competitions).forEach((c) => {
    Object.entries(c.gironi).forEach(([girone, clubIds]) => {
      const ids = clubIds.map((id) => `${c.id}-${id}`)
      const pairs = roundRobinPairs(ids)
      for (let g = 1; g <= 3; g++) {
        const day = c.gironeDays[g - 1]
        // nelle giornate pari si invertono casa/trasferta
        const list = g % 2 ? pairs : pairs.map(([a, b]) => [b, a])
        const dayMatches = list.map(([home, away], i) => {
          const slot = Math.floor(i / 2) // due campi: due partite per fascia oraria
          const m = createMatch({
            id: `${c.id}-${girone}-${g}-${i + 1}`.toLowerCase().replace(/[^a-z0-9-]/g, ''),
            competition: c.id,
            girone,
            giornata: g,
            round: `${girone} · ${g}° concentramento`,
            venue: c.venues[girone][g - 1],
            field: `Campo ${(i % 2) + 1}`,
            home,
            away,
            kickoff: atDay(day, 10 + slot, 0),
            seed: `${c.id}-${girone}-${g}-${i}`,
          })
          return Object.assign(m, { phase: 'girone', stage: girone, stageInfo: `${g}° concentramento`, slot })
        })
        if (day < 0) dayMatches.forEach(playFull)
        matches.push(...dayMatches)
      }
    })

    // bowl interdivisionali, uno dopo l'altro: le qualificate dipendono
    // dai risultati di tutto quello che è stato giocato prima
    c.bowls.forEach((bowl) => {
      const table = computeStandings(matches, c.id)
      const qualified = table.slice(0, bowl.qualify || table.length).map((r) => r.team)
      const bowlMatches = buildBowl(c, bowl, qualified)
      if (bowl.live) planToday(bowlMatches, now)
      else if (bowl.day < 0) bowlMatches.forEach(playFull)
      matches.push(...bowlMatches)
    })
  })

  return matches.sort((a, b) => a.kickoff - b.kickoff)
}

// Un bowl: le qualificate vengono divise nei campi "a serpentina" secondo la
// classifica, poi in ogni campo ogni squadra gioca 4 partite contro squadre
// di altri gironi (le due che la precedono e le due che la seguono in un
// ordine circolare mescolato finché nessuna coppia è dello stesso girone).
function buildBowl(c, bowl, qualified) {
  const rng = createRng(`${c.id}-${bowl.id}`)
  const groups = bowl.sites.map(() => [])
  // con tutte le squadre qualificate si distribuiscono i gironi fra i campi,
  // altrimenti si va "a serpentina" per posizione in classifica
  const order = bowl.qualify ? qualified : [...qualified].sort((a, b) => teamsById[a].girone.localeCompare(teamsById[b].girone))
  order.forEach((id, i) => {
    const round = Math.floor(i / groups.length)
    const k = i % groups.length
    groups[round % 2 ? groups.length - 1 - k : k].push(id)
  })

  const out = []
  groups.forEach((ids, gi) => {
    const site = bowl.sites[gi]
    const pairs = crossPairs(ids, rng)
    const slots = assignSlots(pairs, site.fields.length, rng)
    slots.forEach((slotPairs, slot) => {
      slotPairs.forEach(([home, away], f) => {
        const n = out.length + 1
        const m = createMatch({
          id: `${c.id}-${bowl.id}-${n}`,
          competition: c.id,
          girone: null,
          giornata: null,
          round: bowl.name,
          venue: site.venue,
          field: site.fields[f],
          home,
          away,
          kickoff: atDay(bowl.day, 10 + slot, 0),
          seed: `${c.id}-${bowl.id}-${home}-${away}`,
        })
        out.push(Object.assign(m, { phase: 'bowl', bowl: bowl.id, stage: bowl.name, stageInfo: `Turno ${slot + 1}`, slot }))
      })
    })
  })
  return out
}

// 4 avversarie a testa, tutte di gironi diversi
function crossPairs(ids, rng) {
  const girone = (id) => teamsById[id].girone
  const clashes = (o) => o.filter((id, i) => [1, 2].some((d) => girone(id) === girone(o[(i + d) % o.length]))).length
  let order = [...ids]
  for (let attempt = 0; attempt < 3000 && clashes(order); attempt++) {
    const next = shuffle([...ids], rng)
    if (clashes(next) < clashes(order)) order = next
  }
  const pairs = []
  order.forEach((id, i) => {
    pairs.push(i % 2 ? [order[(i + 1) % order.length], id] : [id, order[(i + 1) % order.length]])
    pairs.push(i % 2 ? [id, order[(i + 2) % order.length]] : [order[(i + 2) % order.length], id])
  })
  return pairs
}

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

// distribuisce le partite in fasce orarie: al massimo una per campo e
// nessuna squadra impegnata due volte nella stessa fascia. Si provano più
// ordini e si tiene quello con meno fasce (giornata più corta e riposi distribuiti).
function assignSlots(pairs, fields, rng) {
  const greedy = (list) => {
    const slots = []
    list.forEach((pair) => {
      let s = 0
      while (slots[s] && (slots[s].length >= fields || slots[s].some((p) => p.includes(pair[0]) || p.includes(pair[1])))) s++
      ;(slots[s] ||= []).push(pair)
    })
    return slots
  }
  const ideal = Math.ceil(pairs.length / fields)
  let best = greedy(pairs)
  for (let attempt = 0; attempt < 300 && best.length > ideal; attempt++) {
    const next = greedy(shuffle([...pairs], rng))
    if (next.length < best.length) best = next
  }
  return best
}

// Bowl di oggi: le prime fasce già giocate, una fascia in corso,
// le successive in partenza a breve (orari riallineati ad "adesso").
function planToday(dayMatches, now) {
  const minute = 60 * 1000
  const lastSlot = Math.max(...dayMatches.map((m) => m.slot))
  const liveSlot = Math.min(3, Math.max(0, lastSlot - 1))
  dayMatches.forEach((m, i) => {
    if (m.slot < liveSlot) {
      m.kickoff = new Date(now - (liveSlot + 1 - m.slot) * 55 * minute)
      playFull(m)
    } else if (m.slot === liveSlot) {
      // in corso: metà campi nel primo tempo, metà nel secondo
      const elapsed = i % 2 ? HALF_LENGTH + 9 * 60 : 8 * 60
      m.kickoff = new Date(now - elapsed * 1000)
      playUntil(m, elapsed)
    } else {
      const k = m.slot - liveSlot - 1
      m.kickoff = new Date(now.getTime() + (k === 0 ? 0.75 : 4 + (k - 1) * 3) * minute + (i % 4) * 20000)
    }
  })
}

export const startOfDay = (d) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}
export const sameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime()
