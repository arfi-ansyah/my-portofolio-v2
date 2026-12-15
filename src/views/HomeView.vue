<script setup>
import { nextTick, ref } from 'vue'
import NavBar from '../components/NavBar.vue'
import HeroSection from '../components/HeroSection.vue'
import AboutSection from '../components/AboutSection.vue'
import PortfolioIntro from '../components/PortfolioIntro.vue'
import PortfolioGallery from '../components/PortfolioGallery.vue'
import GallerySection from '../components/GallerySection.vue'
import ContactSection from '../components/ContactSection.vue'
import AppFooter from '../components/AppFooter.vue'
import ContourBackground from '../components/ContourBackground.vue'

const portfolioTab = ref('projects')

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
  </div>
</template>