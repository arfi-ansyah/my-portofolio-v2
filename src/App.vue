<script setup>
import { onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Lenis from 'lenis'
import AOS from 'aos'
import ImageLightbox from './components/ImageLightbox.vue'
import ToastStack from './components/ToastStack.vue'
import { closeLightbox } from './composables/useLightbox'

const route = useRoute()
let lenis = null
let rafId = 0

onMounted(() => {
  AOS.init({
    once: true,
    duration: 800,
    offset: 10,
    easing: 'ease'
  })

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

  if (route.hash) {
    setTimeout(scrollToHashOrTop, 500)
    setTimeout(() => AOS.refreshHard(), 700)
  }
})

onUnmounted(() => {
  cancelAnimationFrame(rafId)
  lenis?.destroy()
  window.__lenis = null
})

function scrollToHashOrTop() {
  const hash = route.hash
  if (hash) {
    window.setTimeout(() => {
      const el = document.querySelector(hash)
      if (!el) return
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0, duration: 1 })
      else el.scrollIntoView({ behavior: 'smooth' })
    }, 300)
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
    setTimeout(() => AOS.refreshHard(), 400)
  }
)
</script>

<template>
  <div class="app-shell">
    <router-view />
    <ImageLightbox />
    <ToastStack />
  </div>
</template>
