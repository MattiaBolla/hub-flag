import { ref, watch } from 'vue'

const followed = ref(new Set(JSON.parse(localStorage.getItem('followed') || '[]')))
watch(followed, (v) => localStorage.setItem('followed', JSON.stringify([...v])), { deep: true })

export function useFollow() {
  const isFollowed = (key) => followed.value.has(key)
  const toggle = (key) => {
    const s = new Set(followed.value)
    s.has(key) ? s.delete(key) : s.add(key)
    followed.value = s
  }
  const followsMatch = (m) => isFollowed(m.id) || isFollowed(m.home) || isFollowed(m.away)
  return { followed, isFollowed, toggle, followsMatch }
}
