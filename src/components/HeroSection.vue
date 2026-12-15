<script setup>
import { computed, ref } from 'vue'
import { useSectionProgress, clamp } from '../composables/useSectionProgress'

const sectionRef = ref(null)
const { progress } = useSectionProgress(sectionRef)

const titleReveal = computed(() => clamp((progress.value - 0.08) / 0.16))
const titleFade = computed(() => 1 - clamp((progress.value - 0.52) / 0.2))
const titleOpacity = computed(() => titleReveal.value * titleFade.value)

const titleStyle = computed(() => {
  const p = progress.value
  const reveal = titleReveal.value
  const enterY = (1 - reveal) * 16
  const parallaxY = Math.max(0, p - 0.5) * -110
  return {
    opacity: titleOpacity.value,
    visibility: titleOpacity.value <= 0.01 ? 'hidden' : 'visible',
    transform: `translate3d(0, ${enterY + parallaxY}px, 0) scale(${0.94 + reveal * 0.06})`,
    // blur hanya saat judul sedang muncul; setelah tajam dimatikan supaya tidak membebani GPU
    filter: reveal >= 1 ? 'none' : `blur(${(1 - reveal) * 5}px)`
  }
})

/* ---------- Setelan agar gunung menyatu di semua ukuran layar ---------- */
// Layer 1 (foto penuh) dan layer 2 (gunung tanpa background) disejajarkan di dalam satu "panggung"
// dengan rasio tetap, lalu panggung itu di-crop ke layar (desktop maupun mobile). Dengan begitu
// kedua foto selalu punya ukuran dan posisi yang sama persis, bukan di-crop sendiri-sendiri.
// Isi dengan lebar ÷ tinggi layar desktop tempat Anda menyetel posisi foto (mis. 1920/1000 = 1.92).
const STAGE_RATIO = 1.84
const SKY_POSITION = 'center 22%' // posisi crop foto penuh (nilai asli Anda)
const MOUNTAIN_POSITION = 'center 52%' // posisi crop gunung (nilai asli Anda)
const stageVars = { '--stage-ratio': STAGE_RATIO }
/* ------------------------------------------------------------------------ */

const layer1 = computed(() => ({
  transform: `translate3d(0, ${-8 * progress.value}vh, 0) scale(${1 + progress.value * 0.02})`
}))

const layer2 = computed(() => ({
  transform: `translate3d(0, ${-20 * progress.value}vh, 0)`
}))

const layer4 = computed(() => ({
  transform: `translate3d(0, ${-38 * progress.value}vh, 0) scale(${1 + progress.value * 0.055})`
}))

const overlayStyle = computed(() => {
  const opacity = progress.value < 0.12 ? 1 : Math.max(0, 1 - (progress.value - 0.12) / 0.3)
  // Setelah bingkai hutan hilang, jangan scale gambar besar itu lagi tiap frame scroll
  if (opacity <= 0.01) return { opacity: 0, visibility: 'hidden' }
  return {
    transform: `scale(${1 + progress.value * 3.1})`,
    opacity
  }
})

// Transisi hitam-biru ke About Me makin pekat seiring scroll
const blendStyle = computed(() => ({
  opacity: 0.6 + progress.value * 0.4
}))
</script>

<template>
  <section ref="sectionRef" id="Home" class="parallax hero-section relative w-full overflow-clip bg-[#030712]">
    <div class="parallax__visuals sticky top-0 h-[100svh] w-full select-none overflow-clip">
      <div class="parallax__layers absolute inset-0 h-full w-full overflow-clip">
        <!-- Layer 1: foto penuh (langit, bulan, gunung) -->
        <div class="absolute inset-0 z-[0] h-full w-full will-change-transform" :style="layer1">
          <div class="hero-stage" :style="stageVars">
            <img
              src="/img10.svg"
              alt="Sky and Moon"
              class="hero-stage__img"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              :style="{ objectPosition: SKY_POSITION }"
            />
          </div>
        </div>

        <!-- Layer 2: gunung tanpa background -->
        <div class="absolute inset-0 z-[10] h-full w-full will-change-transform" :style="layer2">
          <div class="relative h-full w-full overflow-hidden">
            <div class="hero-stage" :style="stageVars">
              <img
                src="/img20.svg"
                alt="Mountain Peak"
                class="hero-stage__img"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                :style="{ objectPosition: MOUNTAIN_POSITION }"
              />
            </div>
            <div class="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030712] to-transparent"></div>
          </div>
        </div>

        <!-- Judul -->
        <div
          class="parallax__layer-title pointer-events-none absolute inset-0 z-[20] flex select-none flex-col items-center justify-center px-4"
          :style="titleStyle"
        >
          <div class="mx-auto w-full max-w-5xl -translate-y-4 text-center sm:-translate-y-10 md:-translate-y-12">
            <h1
              class="parallax__title hero-title select-none font-black uppercase leading-[1.08] tracking-tight text-white"
              style="font-family: var(--font-display)"
            >
              <span class="block whitespace-nowrap">WELCOME TO MY</span>
              <span class="mt-1 block whitespace-nowrap">PORTOFOLIO</span>
            </h1>
          </div>
        </div>

        <!-- Layer 4: foto orang di punggung bukit -->
        <div class="absolute inset-0 z-[30] h-full w-full will-change-transform" :style="layer4">
          <div class="relative h-full w-full overflow-hidden">
            <!-- <img
              src="/img30.png"
              alt="Arfiansyah standing on ground ridge"
              class="hero-photo hero-photo--l4 h-full w-full object-cover"
              loading="eager"
              decoding="async"
              style="object-position: center 32%"
            /> -->
            <div class="hero-photo-fade"></div>
          </div>
          <!-- Pengisi solid yang ikut bergerak: menutup layer 2 & 1 di bawah layer 4 -->
          <div class="hero-layer-fill"></div>
        </div>

        <!-- Bingkai hutan -->
        <div
          class="pointer-events-none absolute inset-0 z-[40] h-full w-full will-change-transform"
          :style="overlayStyle"
        >
          <img
            src="/hutan.svg"
            alt="Forest Canopy Frame"
            class="h-full w-full object-cover object-bottom"
            loading="eager"
            decoding="async"
          />
        </div>

        <!-- Transisi hitam blend biru menuju About Me (diam, tidak ikut parallax) -->
        <div class="hero-blend" :style="blendStyle"></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Panggung dengan rasio tetap yang selalu menutupi layar, di-crop di tengah */
.hero-stage {
  position: absolute;
  left: 50%;
  top: 50%;
  width: max(100%, calc(100svh * var(--stage-ratio)));
  aspect-ratio: var(--stage-ratio);
  transform: translate(-50%, -50%);
}

.hero-stage__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>