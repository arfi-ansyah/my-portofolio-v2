import { onMounted, onUnmounted, ref } from 'vue'

export function useSectionProgress(elRef) {
  const progress = ref(0)
  let frame = 0

  const update = () => {
    frame = 0
    const el = elRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const total = rect.height - window.innerHeight
    const p = total > 0 ? -rect.top / total : 0
    progress.value = Math.min(1, Math.max(0, p))
  }

  const onScroll = () => {
    if (frame) return
    frame = requestAnimationFrame(update)
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
  })

  onUnmounted(() => {
    if (frame) cancelAnimationFrame(frame)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  })

  return { progress, update }
}

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))
