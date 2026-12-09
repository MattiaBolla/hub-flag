import { ref } from 'vue'
import { createRng } from './rng.js'

// ---------------------------------------------------------------------------
// Voti dei tifosi: "miglior giocatore della partita" e pronostico.
// Il voto dell'utente è salvato nel browser; agli altri voti diamo una base
// simulata (stabile per partita) per mostrare le percentuali.
// ---------------------------------------------------------------------------

const KEY = 'hubflag-votes'
const myVotes = ref(JSON.parse(localStorage.getItem(KEY) || '{}'))
const save = () => localStorage.setItem(KEY, JSON.stringify(myVotes.value))

export function useVotes() {
  const myVote = (key) => myVotes.value[key]
  const vote = (key, choice) => {
    myVotes.value = { ...myVotes.value, [key]: choice }
    save()
  }

  // risultati: voti simulati + quello dell'utente; weights = "favore" di partenza
  const results = (key, options, weights) => {
    const rng = createRng('voti-' + key)
    const counts = options.map((o, i) => Math.round((weights?.[i] ?? 1) * rng.int(20, 60)))
    const mine = myVote(key)
    const idx = options.indexOf(mine)
    if (idx >= 0) counts[idx]++
    const total = counts.reduce((a, b) => a + b, 0) || 1
    return options.map((o, i) => ({ option: o, votes: counts[i], pct: Math.round((counts[i] / total) * 100) }))
  }

  return { myVote, vote, results }
}
