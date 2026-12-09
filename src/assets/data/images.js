// Foto stock di flag football (Pexels, licenza gratuita) usate come segnaposto.
// Per sostituirle basta cambiare gli id o mettere i file in /public/images.
const p = (id, w = 2000) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`

export const images = {
  hero: p(16775304), // partita in notturna, presa in volo
  action: p(35090808), // azione di gioco
  practice: p(33920342), // esultanza dopo un touchdown
  ball: p(33920366, 800), // tre giocatori in azione
  field: p(34756694), // partita femminile
  referee: p(33920365), // giocatore in corsa
  women: p(34756706), // duello in una partita femminile
  celebrate: p(36429699), // esultanza femminile
}
