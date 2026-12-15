import { onMounted, onUnmounted, ref } from 'vue'

/**
 * Progress scroll (0 → 1) untuk section "sticky".
 *
 * Optimasi: progress hanya dihitung saat section berada di dekat layar (± 1 layar).
 * Section yang jauh dari layar tidak membaca layout dan tidak memicu render ulang Vue
 * di setiap scroll, jadi scroll di HP jauh lebih ringan.
 */
export function useSectionProgress(elRef) {
  const progress = ref(0)
  let frame = 0
  let near = true // dianggap dekat dulu supaya update pertama selalu jalan
  let io = null

  const update = () => {
    frame = 0
    const el = elRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const total = rect.height - window.innerHeight
    const p = total > 0 ? -rect.top / total : 0
    const next = Math.min(1, Math.max(0, p))
    // abaikan perubahan super kecil supaya tidak render ulang tanpa perlu
    if (next === 0 || next === 1 || Math.abs(next - progress.value) > 0.0003) {
      progress.value = next
    }
  }

  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(update)
  }

  const onScroll = () => {
    if (!near) return
    schedule()
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', schedule)

    if ('IntersectionObserver' in window && elRef.value) {
      io = new IntersectionObserver(
        ([entry]) => {
          near = entry.isIntersecting
          // saat masuk/keluar, hitung sekali lagi agar nilai akhirnya tepat (0 atau 1)
          schedule()
        },
        { rootMargin: '100% 0px 100% 0px' }
      )
      io.observe(elRef.value)
    }
  })

  onUnmounted(() => {
    if (frame) cancelAnimationFrame(frame)
    io?.disconnect()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', schedule)
  })

  return { progress, update }
}

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/** HP / tablet / layar kecil: pakai mode ringan (efek lebih hemat). */
export const isLiteDevice = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(pointer: coarse), (max-width: 767px)').matches
