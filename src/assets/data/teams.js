// Squadre dei campionati FIDAF 2026 (fonte: fidaf.org, pagine "Team iscritti" e "Gironi").
// Solo nomi, loghi e gironi: risultati, rose e statistiche dell'app sono simulati.
// I loghi sono caricati dal sito FIDAF (miniature); se non si caricano
// l'app mostra le iniziali della squadra.
const logo = (file) => `https://gestione.fidaf.org/public/team/loghi/thumb/${file}`

// anagrafica dei club (una sola volta anche se giocano in entrambi i campionati)
const clubs = {
  aquile: { name: 'Aquile Ferrara', short: 'AQU', city: 'Ferrara', logo: logo('324.jpg') },
  bengals: { name: 'Bengals Brescia', short: 'BEN', city: 'Brescia', logo: logo('465.jpg') },
  cardinals: { name: 'Cardinals Palermo', short: 'CAR', city: 'Palermo', logo: logo('356.jpg') },
  caribdes: { name: 'Caribdes Messina Aft', short: 'CMS', city: 'Messina', logo: logo('94.JPG') },
  daemons: { name: 'Daemons Monza Brianza AFT', short: 'DAE', city: 'Monza', logo: logo('553.jpg') },
  elephants: { name: 'Elephants Catania', short: 'ELE', city: 'Catania', logo: logo('546.jpg') },
  frogs: { name: 'Frogs 65ers', short: 'FRO', city: null, logo: logo('632.jpg') },
  giaguari: { name: 'Giaguari Torino', short: 'GIA', city: 'Torino', logo: logo('533.jpg') },
  heroes: { name: 'Heroes Milano', short: 'HER', city: 'Milano', logo: logo('502.jpg') },
  hogs: { name: 'Hogs Reggio Emilia', short: 'HOG', city: 'Reggio Emilia', logo: logo('35.JPG') },
  marines: { name: 'Lazio Marines', short: 'MAR', city: 'Lazio', logo: logo('305.jpg') },
  lions: { name: 'Lions Bergamo', short: 'LIO', city: 'Bergamo', logo: logo('439.jpg') },
  maddogs: { name: 'Mad Dogs Milano', short: 'MDG', city: 'Milano', logo: logo('587.jpg') },
  minotauri: { name: 'Minotauri Torino', short: 'MIN', city: 'Torino', logo: logo('487.jpg') },
  panthers: { name: 'Panthers Parma', short: 'PAN', city: 'Parma', logo: logo('291.jpg') },
  predatori: { name: 'Predatori GdT', short: 'PRE', city: null, logo: logo('319.jpg') },
  raiders: { name: 'Raiders Roma', short: 'RAI', city: 'Roma', logo: logo('338.jpg') },
  rams: { name: 'Rams Milano', short: 'RAM', city: 'Milano', logo: logo('490.jpg') },
  raptors: { name: 'Raptors Roma', short: 'RAP', city: 'Roma', logo: logo('612.jpg') },
  refoli: { name: 'Refoli Trieste', short: 'REF', city: 'Trieste', logo: logo('538.jpg') },
  ronin: { name: 'Ronin Ortona', short: 'RON', city: 'Ortona', logo: logo('579.jpg') },
  seamen: { name: 'Seamen Milano', short: 'SEA', city: 'Milano', logo: logo('350.jpg') },
  seawolves: { name: 'Seawolves San Benedetto Del Tronto', short: 'SWO', city: 'San Benedetto del Tronto', logo: logo('631.jpg') },
  sharks: { name: 'Sharks Palermo', short: 'SHA', city: 'Palermo', logo: logo('556.jpg') },
  skorpions: { name: 'Skorpions Varese', short: 'SKO', city: 'Varese', logo: logo('396.jpg') },
  thunders: { name: 'Thunders Trento', short: 'THU', city: 'Trento', logo: logo('400.jpg') },
  warriors: { name: 'Warriors Bologna', short: 'WAR', city: 'Bologna', logo: logo('496.jpg') },
  wildcats: { name: 'Wildcats Cremona', short: 'WIL', city: 'Cremona', logo: logo('624.jpg') },
  xmen: { name: 'X Men Correggio', short: 'XMN', city: 'Correggio', logo: logo('343.jpg') },
  // solo campionato femminile
  dolphins: { name: 'Dolphins Ancona', short: 'DOL', city: 'Ancona', logo: logo('605.jpg') },
  madcats: { name: 'Mad Cats Milano', short: 'MCA', city: 'Milano', logo: logo('590.jpg') },
  pirates: { name: 'Pirates 1984 Albisola S', short: 'PIR', city: 'Albisola Superiore', logo: logo('304.jpg') },
  ranzide: { name: 'Ranzide Trieste', short: 'RAN', city: 'Trieste', logo: logo('448.jpg') },
  reapers: { name: 'Reapers Torino', short: 'REA', city: 'Torino', logo: logo('564.jpg') },
  titans: { name: 'Titans Romagna', short: 'TIT', city: 'Romagna', logo: logo('287.jpg') },
  valkyrie: { name: 'Valkyrie Trento', short: 'VAL', city: 'Trento', logo: logo('611.jpg') },
  whitetiger: { name: 'White Tiger Massa', short: 'WTM', city: 'Massa', logo: logo('442.jpg') },
}

// Campionati e gironi, come pubblicati da FIDAF per la stagione 2026
export const competitions = {
  senior: {
    id: 'senior',
    name: 'Flag Senior',
    fullName: 'Campionato Flag Senior 2026',
    gender: 'M',
    fidafUrl: 'https://www.fidaf.org/campionati/dettagli-campionato.asp?id=233',
    gironi: {
      'Nord': ['heroes', 'lions', 'maddogs', 'rams', 'seamen'],
      'Nord-Ovest': ['daemons', 'frogs', 'giaguari', 'minotauri', 'skorpions'],
      'Nord-Est': ['aquile', 'bengals', 'refoli', 'thunders', 'warriors'],
      'Centro': ['hogs', 'panthers', 'predatori', 'wildcats', 'xmen'],
      'Centro-Sud': ['marines', 'raiders', 'raptors', 'ronin', 'seawolves'],
      'Sud': ['cardinals', 'caribdes', 'elephants', 'sharks'],
    },
    // campi dei concentramenti di girone (dal calendario "Bowl" FIDAF)
    venues: {
      'Nord': ['C.S. Pavesi, Milano', 'Centro Sportivo Comunale, Vimodrone', 'Centro Pol. Don Bepo Vavassori, Bergamo'],
      'Nord-Ovest': ['Centro Sportivo Robilant, Torino', 'Campo Skorpions Varese, Vedano Olona', 'Campo Sportivo dell\'Amicizia, Legnano'],
      'Nord-Est': ['Mike Wyatt Field, Ferrara', 'Campo Fersina, Trento', 'Mike Wyatt Field, Ferrara'],
      'Centro': ['ASD Hogs AFT, Reggio Emilia', 'C.S., Parma', 'C.S. Inzani, Parma'],
      'Centro-Sud': ['C.S. Gentili, Roma', 'Poggio degli Ulivi, Città Sant\'Angelo', 'C.S. Gentili, Roma'],
      'Sud': ['C.S. Benito Paolone, Catania', 'Stadio del Rugby, Messina', 'Velodromo Paolo Borsellino, Palermo'],
    },
    // overall delle squadre (stima di Mattia sui risultati 2026, scala del campionato):
    // è la "forza" usata dal motore per simulare le partite
    overall: { frogs: 98, maddogs: 94, panthers: 90, giaguari: 88, skorpions: 84, refoli: 88, ronin: 86, raiders: 83, heroes: 81, warriors: 76, seamen: 75, hogs: 75, daemons: 80, minotauri: 78, elephants: 75, aquile: 73, lions: 73, raptors: 72, sharks: 70, predatori: 68, bengals: 67, wildcats: 67, rams: 66, caribdes: 65, seawolves: 64, xmen: 61, marines: 59, thunders: 59, cardinals: 58 },
    // giorni (rispetto a oggi) dei tre concentramenti di girone
    gironeDays: [-29, -22, -15],
    // bowl interdivisionali: squadre di gironi diversi, 4 partite a squadra.
    // Il numero di qualificate segue la classifica generale del momento.
    bowls: [
      {
        id: 'inter1', name: 'Interdivisionale 1', short: 'Bowl 1', qualify: null, day: -8,
        sites: [
          { venue: 'C.S. Inzani, Parma', fields: ['Campo 1', 'Campo 2'] },
          { venue: 'Centro Pol. Don Bepo Vavassori, Bergamo', fields: ['Campo 1', 'Campo 2'] },
          { venue: 'Campo Sportivo dell\'Amicizia, Legnano', fields: ['Campo 1', 'Campo 2'] },
        ],
      },
      {
        id: 'inter2', name: 'Interdivisionale Top 20', short: 'Top 20', qualify: 20, day: -4,
        sites: [
          { venue: 'Mike Wyatt Field, Ferrara', fields: ['Campo 1', 'Campo 2'] },
          { venue: 'Mike Wyatt Field, Ferrara', fields: ['Campo 3', 'Campo 4'] },
        ],
      },
      {
        id: 'inter3', name: 'Interdivisionale Top 12', short: 'Top 12', qualify: 12, day: 0, live: true,
        sites: [{ venue: 'Mike Wyatt Field, Ferrara', fields: ['Campo 1', 'Campo 2', 'Campo 3', 'Campo 4'] }],
      },
    ],
    final8: { day: 13, venue: 'Mike Wyatt Field, Ferrara' },
  },
  f3: {
    id: 'f3',
    name: 'F3 Femminile',
    fullName: 'F3 - Flag Football Femminile 2026',
    gender: 'F',
    fidafUrl: 'https://www.fidaf.org/campionati/dettagli-campionato.asp?id=235',
    gironi: {
      'Girone A': ['heroes', 'madcats', 'pirates', 'reapers', 'skorpions'],
      'Girone B': ['bengals', 'hogs', 'panthers', 'ranzide', 'valkyrie'],
      'Girone C': ['aquile', 'dolphins', 'titans', 'whitetiger'],
      'Girone D': ['cardinals', 'elephants', 'lions', 'sharks'],
    },
    venues: {
      'Girone A': ['Centro Sportivo, Vedano Olona', 'C.S. Luigi Pomina, Albisola Superiore', 'Centro Sportivo Robilant, Torino'],
      'Girone B': ['G. Berselli, Parma', 'Campo Fersina, Trento', 'Centro Sportivo Enrico Chico Nova, Brescia'],
      'Girone C': ['Mike Wyatt Field, Ferrara', 'C.S. Nelson Mandela, Ancona', 'C.S. Marina di Massa'],
      'Girone D': ['C.S. Benito Paolone, Catania', 'Bonbonera, Bergamo', 'G.S. Don Orione, Palermo'],
    },
    overall: { panthers: 98, madcats: 96, lions: 97, sharks: 90, skorpions: 90, ranzide: 84, dolphins: 79, aquile: 79, heroes: 78, elephants: 71, reapers: 79, titans: 69, bengals: 61, cardinals: 55, valkyrie: 65, pirates: 55, hogs: 52, whitetiger: 52 },
    gironeDays: [-30, -23, -16],
    bowls: [
      {
        id: 'inter1', name: 'Interdivisionale 1', short: 'Bowl 1', qualify: null, day: -9,
        sites: [
          { venue: 'Bonbonera, Bergamo', fields: ['Campo 1', 'Campo 2'] },
          { venue: 'G. Berselli, Parma', fields: ['Campo 1', 'Campo 2'] },
        ],
      },
      {
        id: 'inter2', name: 'Interdivisionale 2', short: 'Bowl 2', qualify: null, day: -2,
        sites: [
          { venue: 'Fattoria La Principina, Grosseto', fields: ['Campo 1', 'Campo 2'] },
          { venue: 'Fattoria La Principina, Grosseto', fields: ['Campo 3', 'Campo 4'] },
        ],
      },
    ],
    final8: { day: 12, venue: 'Fattoria La Principina, Grosseto' },
  },
}

// Ogni squadra dell'app = club + campionato (es. Heroes Milano maschile e femminile)
export const teams = []
Object.values(competitions).forEach((c) => {
  Object.entries(c.gironi).forEach(([girone, ids]) => {
    ids.forEach((clubId) => {
      teams.push({ id: `${c.id}-${clubId}`, clubId, competition: c.id, girone, overall: c.overall[clubId], ...clubs[clubId] })
    })
  })
})

export const teamsById = Object.fromEntries(teams.map((t) => [t.id, t]))
export const teamsOf = (competitionId) => teams.filter((t) => t.competition === competitionId)
