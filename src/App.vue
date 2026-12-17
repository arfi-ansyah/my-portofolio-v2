<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { closeLightbox } from './composables/useLightbox'

// Tidak dibutuhkan untuk tampilan pertama, jadi dimuat belakangan
const ImageLightbox = defineAsyncComponent(() => import('./components/ImageLightbox.vue'))
const ToastStack = defineAsyncComponent(() => import('./components/ToastStack.vue'))

const route = useRoute()
const extrasReady = ref(false)
let lenis = null
let rafId = 0
let unmounted = false
let aos = null

const idle = (fn, timeout = 1500) => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout })
  else window.setTimeout(fn, 300)
}

const afterLoad = (fn) => {
  if (document.readyState === 'complete') fn()
  else window.addEventListener('load', fn, { once: true })
}

async function initAos() {
  const [{ default: AOS }] = await Promise.all([import('aos')])
  if (unmounted) return
  aos = AOS
  AOS.init({ once: true, duration: 800, offset: 10, easing: 'ease' })
}

async function initLenis() {
  // Di HP scroll native sudah halus. Lenis hanya dipakai di desktop (mouse/trackpad).
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (coarse || reduce) return

  const { default: Lenis } = await import('lenis')
  if (unmounted) return

  lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    wheelMultiplier: 1
  })
  window.__lenis = lenis

  const raf = (time) => {
    lenis.raf(time)
    rafId = requestAnimationFrame(raf)
  }
  rafId = requestAnimationFrame(raf)
}

onMounted(() => {
  // Hero tampil dulu; library animasi menyusul saat browser sudah santai
  afterLoad(() =>
    idle(() => {
      initAos()
      initLenis()
      extrasReady.value = true
    })
  )

  // Selalu reset ke posisi yang sesuai saat mount awal.
  // Tanpa hash -> ke atas (Home); dengan hash -> ke section tujuan.
  scrollToHashOrTop()
})

onUnmounted(() => {
  unmounted = true
  cancelAnimationFrame(rafId)
  lenis?.destroy()
  window.__lenis = null
})

function scrollToHashOrTop() {
  const hash = route.hash
  if (hash) {
    // Section di bawah dimuat belakangan, jadi coba lagi sampai elemennya ada
    let tries = 0
    const attempt = () => {
      let el = null
      try {
        el = document.querySelector(hash)
      } catch {
        return
      }
      if (!el) {
        if (++tries < 25) window.setTimeout(attempt, 200)
        return
      }
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0, duration: 1 })
      else el.scrollIntoView({ behavior: 'smooth' })
    }
    window.setTimeout(attempt, 300)
    return
  }
  window.scrollTo(0, 0)
  window.__lenis?.scrollTo(0, { immediate: true })
}

watch(
  () => route.fullPath,
  async () => {
    closeLightbox()
    await nextTick()
    scrollToHashOrTop()
    setTimeout(() => aos?.refreshHard(), 400)
  }
)
</script>

<template>
  <div class="app-shell">
    <router-view />
    <template v-if="extrasReady">
      <ImageLightbox />
      <ToastStack />
    </template>
  </div>
</template>
