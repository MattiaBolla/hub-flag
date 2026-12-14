const p = (id, w = 2000) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`

export const images = {
  hero: p(16775304),
  action: p(35090808),
  practice: p(33920342),
  ball: p(33920366, 800),
  field: p(34756694),
  referee: p(33920365),
  women: p(34756706),
  celebrate: p(36429699),
}
