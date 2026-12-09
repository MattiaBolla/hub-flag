import { teams, competitions } from '../data/teams.js'
import { createRng } from './rng.js'

// Rose generate in automatico (nomi di fantasia, NON i veri tesserati).
// Le foto sono ritratti stock di randomuser.me: da sostituire con quelle vere.
const maleNames = ['Alessandro', 'Matteo', 'Lorenzo', 'Andrea', 'Gabriele', 'Riccardo', 'Tommaso', 'Edoardo', 'Federico', 'Giacomo', 'Pietro', 'Filippo', 'Nicolò', 'Simone', 'Davide', 'Leonardo', 'Francesco', 'Samuele', 'Christian', 'Michele', 'Stefano', 'Emanuele', 'Daniele', 'Jacopo', 'Elia', 'Mattia', 'Diego', 'Luca', 'Giulio', 'Tobia']
const femaleNames = ['Giulia', 'Sofia', 'Aurora', 'Alice', 'Ginevra', 'Emma', 'Giorgia', 'Greta', 'Martina', 'Chiara', 'Beatrice', 'Anna', 'Sara', 'Francesca', 'Elisa', 'Noemi', 'Matilde', 'Camilla', 'Vittoria', 'Arianna', 'Marta', 'Ilaria', 'Valentina', 'Federica', 'Irene', 'Elena', 'Bianca', 'Nicole', 'Rebecca', 'Laura']
const lastNames = ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Mariani', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone', 'Longo', 'Gentile', 'Martinelli', 'Vitale', 'Serra', 'Coppola', 'De Santis', 'Marchetti', 'Parisi', 'Villa']

// ruoli tipici di una rosa 5vs5
export const positions = {
  QB: 'Quarterback',
  WR: 'Wide Receiver',
  C: 'Center',
  RB: 'Running Back',
  DB: 'Defensive Back',
  RS: 'Rusher',
  S: 'Safety',
}
const rosterTemplate = ['QB', 'QB', 'WR', 'WR', 'WR', 'C', 'RB', 'DB', 'DB', 'RS']

export const players = []
const photoIndex = { M: 0, F: 0 }
teams.forEach((team) => {
  const rng = createRng('roster-' + team.id)
  const gender = competitions[team.competition].gender
  const used = new Set()
  rosterTemplate.forEach((pos, i) => {
    let number
    do number = rng.int(1, 99)
    while (used.has(number))
    used.add(number)
    const n = photoIndex[gender]++ % 100
    players.push({
      id: `${team.id}-${i + 1}`,
      teamId: team.id,
      firstName: rng.pick(gender === 'F' ? femaleNames : maleNames),
      lastName: rng.pick(lastNames),
      number,
      position: pos,
      age: rng.int(18, 36),
      height: gender === 'F' ? rng.int(158, 182) : rng.int(170, 196),
      photo: `https://randomuser.me/api/portraits/${gender === 'F' ? 'women' : 'men'}/${n}.jpg`,
    })
  })
})

export const playersById = Object.fromEntries(players.map((p) => [p.id, p]))
export const rosterOf = (teamId) => players.filter((p) => p.teamId === teamId)
export const fullName = (p) => (p ? `${p.firstName} ${p.lastName}` : '')
export const shortName = (p) => (p ? `${p.firstName[0]}. ${p.lastName}` : '')
