<script setup>
import { defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import NavBar from '../components/NavBar.vue'
import HeroSection from '../components/HeroSection.vue'

/*
 * Hanya NavBar + Hero yang dimuat di awal (itulah yang terlihat di layar pertama).
 * Section lainnya dipisah jadi chunk sendiri dan baru dimuat setelah halaman pertama
 * selesai tampil, atau begitu pengunjung mulai scroll (mana yang lebih dulu).
 */
const AboutSection = defineAsyncComponent(() => import('../components/AboutSection.vue'))
const PortfolioIntro = defineAsyncComponent(() => import('../components/PortfolioIntro.vue'))
const ContourBackground = defineAsyncComponent(() => import('../components/ContourBackground.vue'))
const PortfolioGallery = defineAsyncComponent(() => import('../components/PortfolioGallery.vue'))
const GallerySection = defineAsyncComponent(() => import('../components/GallerySection.vue'))
const ContactSection = defineAsyncComponent(() => import('../components/ContactSection.vue'))
const AppFooter = defineAsyncComponent(() => import('../components/AppFooter.vue'))

const portfolioTab = ref('projects')
const ready = ref(false)

function show() {
  if (ready.value) return
  ready.value = true
  cleanup()
}

function cleanup() {
  window.removeEventListener('scroll', show)
  window.removeEventListener('touchstart', show)
  window.removeEventListener('pointerdown', show)
  window.removeEventListener('keydown', show)
  window.removeEventListener('load', onLoad)
}

function onLoad() {
  if ('requestIdleCallback' in window) window.requestIdleCallback(show, { timeout: 600 })
  else window.setTimeout(show, 200)
}

onMounted(() => {
  window.addEventListener('scroll', show, { passive: true, once: true })
  window.addEventListener('touchstart', show, { passive: true, once: true })
  window.addEventListener('pointerdown', show, { passive: true, once: true })
  window.addEventListener('keydown', show, { once: true })
  if (document.readyState === 'complete') onLoad()
  else window.addEventListener('load', onLoad, { once: true })
})

onBeforeUnmount(cleanup)

async function exploreFolder(key) {
  const tab = ['projects', 'certificates', 'awards'].includes(key) ? key : 'projects'
  portfolioTab.value = tab
  await nextTick()
  const el = document.getElementById('Portofolio-Gallery')
  if (!el) return
  window.setTimeout(() => {
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0, duration: 1.1 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }, 80)
}
</script>

<template>
  <div class="home-page relative">
    <NavBar />
    <HeroSection />

    <template v-if="ready">
      <AboutSection @explore="exploreFolder" />
      <PortfolioIntro />

      <div class="light-page relative isolate bg-[#fafafa]">
        <ContourBackground line-color="rgba(15, 23, 42, 0.1)" />

        <!-- Menyamarkan sambungan dari PortfolioIntro: garis kontur muncul perlahan dari warna yang sama -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[55vh] bg-gradient-to-b from-[#fafafa] via-[#fafafa]/70 to-transparent"
        ></div>

        <div class="relative z-10">
          <PortfolioGallery v-model:tab="portfolioTab" />
          <GallerySection />
          <ContactSection />
          <AppFooter />
        </div>
      </div>
    </template>
  </div>
</template>
