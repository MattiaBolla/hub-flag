# HUB FLAG · Matchcenter di flag football

Web app in stile "Sofascore" per seguire i campionati italiani di flag football:
risultati live, cronaca azione per azione, statistiche, formazioni, classifiche
per girone, schede squadra e giocatore. Progetto di tesi.

Stack (lo stesso del repo di riferimento `labait/biennio1-20262027-vue`):
Vue 3 (`<script setup>`), Vite, Tailwind CSS 4, Vue Router, Heroicons, Font Awesome.
Si apre e si avvia da VS Code come il progetto di riferimento.

## Design

Lo stile è **Glassmorphism**, scaricato con `npx typeui.sh pull glassmorphism`
(token in `DESIGN.md`) e adattato al brand HUB FLAG. Tutti i valori stanno come
variabili in `src/style.css`.

- **Vetro**: card e pannelli traslucidi con `backdrop-filter: blur`, bordo sottile
  luminoso e ombre morbide; vetro scuro (`.glass`) sopra foto e blocchi scuri.
- **Sfondo**: sfere sfocate blu e arancio fisse dietro la pagina, così il vetro
  ha sempre colore da "smerigliare".
- **Colori**: blu `#1f3bff` (primary), arancio `#ff5a1f` per live e numeri
  (`#c2410c` quando è testo su fondo chiaro, per il contrasto AA), testo scuro
  `#12142a`, danger `#ea2143`.
- **Tipografia**: Plus Jakarta Sans per titoli e testo, JetBrains Mono per
  etichette, orari e numeri.
- Classi di base: `.card`, `.glass`, `.chip` (+ `.is-active`), `.cta`, `.label`,
  `.heading`, `.display`, `.section-title`, `.block-night`, `.block-brand`, `.on-dark`.

## Campionati

Squadre, loghi, gironi e campi vengono dalle schede FIDAF della stagione 2026:

- Campionato Flag Senior 2026: https://www.fidaf.org/campionati/dettagli-campionato.asp?id=233
- F3 Flag Football Femminile 2026: https://www.fidaf.org/campionati/dettagli-campionato.asp?id=235

Formula usata nell'app:

- **Flag Senior**: gironi (3 concentramenti), poi tre bowl interdivisionali da
  4 partite a squadra contro squadre di altri gironi: il primo con tutte le
  squadre, il secondo con le prime 20 della classifica generale, il terzo con le
  prime 12 (in corso oggi, in live). Infine la Final 8 a eliminazione diretta
  (1-8, 4-5, 3-6, 2-7): il tabellone mostra i quarti con la probabilità
  di ogni squadra di qualificarsi.
- **F3 Femminile**: gironi, due bowl interdivisionali con tutte le squadre e
  tabellone dei quarti della Final 8.

Risultati, date delle giornate, rose dei giocatori e statistiche sono **simulati**:
non vengono riportati vincitori né risultati reali.

## Struttura

```
index.html, package.json, vite.config.js
public/            favicon e loghi
src/
  App.vue          layout + provide('matchcenter') alle pagine (come nel repo di riferimento)
  main.js, router.js, style.css
  assets/
    data/          teams.js (campionati, gironi, squadre, loghi FIDAF), images.js (foto stock)
    js/            engine.js (simulazione partita), schedule.js (calendario: gironi e bowl), bracket.js (quarti Final 8 e probabilità),
                   matchcenter.js (stato + timer live), notifications.js (toast in tempo reale),
                   players.js (rose simulate), standings.js, follow.js, format.js, ...
  components/      MatchRow, MatchHeader, EventTimeline, StatsPanel, Lineups,
                   StandingsTable, ToastStack, NotificationBell, ...
  views/           Home (partite), Partita, Campionati, Squadre, Squadra, Giocatore
```

## Tempo reale

I dati live sono simulati: `matchcenter.js` fa avanzare ogni secondo le partite in
corso e passa gli eventi nuovi a `notifyEvents()`, che mostra l'avviso a schermo
(touchdown, intercetti, safety, inizio/fine) e il banner animato nella pagina
partita. Nel footer si può mettere in pausa o accelerare la simulazione.

Per collegare un feed reale (API, Google Sheet come nel repo di riferimento...)
basta sostituire `tick()` con la lettura dei dati e continuare a chiamare
`notifyEvents(partita, eventiNuovi)`.

## Immagini

- Loghi delle squadre: miniature dal sito FIDAF (`logo` in `assets/data/teams.js`).
  Se un logo non si carica viene mostrata la sigla della squadra.
- Foto di sfondo: foto stock Unsplash (`assets/data/images.js`).
- Ritratti dei giocatori: randomuser.me (segnaposto).

