<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const sectionRef = ref(null)
const layer1Ref = ref(null)
const layer2Ref = ref(null)
const titleRef = ref(null)
const layer4Ref = ref(null)
const overlayRef = ref(null)
const blendRef = ref(null)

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

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/*
 * Animasi hero ditulis langsung ke style elemen (transform + opacity saja), TANPA lewat
 * re-render Vue dan TANPA filter blur. Semua layer sudah di-promote ke layer GPU sendiri,
 * jadi tiap frame scroll hanya menggeser tekstur yang sudah jadi (tidak ada repaint).
 */
let frame = 0
let near = true
let io = null
let vh = 0
let lastP = -1

function apply(p) {
  const l1 = layer1Ref.value
  if (!l1) return

  // judul
  const reveal = clamp((p - 0.08) / 0.16)
  const fade = 1 - clamp((p - 0.52) / 0.2)
  const titleOpacity = reveal * fade
  const t = titleRef.value
  if (t) {
    const enterY = (1 - reveal) * 16
    const parallaxY = Math.max(0, p - 0.5) * -110
    t.style.opacity = titleOpacity
    t.style.visibility = titleOpacity <= 0.01 ? 'hidden' : 'visible'
    t.style.transform = `translate3d(0, ${enterY + parallaxY}px, 0) scale(${0.94 + reveal * 0.06})`
  }

  l1.style.transform = `translate3d(0, ${-0.08 * vh * p}px, 0) scale(${1 + p * 0.02})`
  layer2Ref.value.style.transform = `translate3d(0, ${-0.2 * vh * p}px, 0)`
  layer4Ref.value.style.transform = `translate3d(0, ${-0.38 * vh * p}px, 0) scale(${1 + p * 0.055})`

  // bingkai hutan: berhenti di-scale begitu sudah tidak terlihat
  const o = overlayRef.value
  const oOpacity = p < 0.12 ? 1 : Math.max(0, 1 - (p - 0.12) / 0.3)
  if (oOpacity <= 0.01) {
    o.style.opacity = 0
    o.style.visibility = 'hidden'
  } else {
    o.style.visibility = 'visible'
    o.style.opacity = oOpacity
    o.style.transform = `scale(${1 + p * 3.1})`
  }

  blendRef.value.style.opacity = 0.6 + p * 0.4
}

function update() {
  frame = 0
  const el = sectionRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const total = rect.height - vh
  const p = total > 0 ? clamp(-rect.top / total) : 0
  if (Math.abs(p - lastP) < 0.0002 && p !== 0 && p !== 1) return
  lastP = p
  apply(p)
}

const schedule = () => {
  if (!frame) frame = requestAnimationFrame(update)
}
const onScroll = () => {
  if (near) schedule()
}
const onResize = () => {
  vh = window.innerHeight
  lastP = -1
  schedule()
}

onMounted(() => {
  vh = window.innerHeight
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting
        schedule()
      },
      { rootMargin: '100% 0px 100% 0px' }
    )
    io.observe(sectionRef.value)
  }
})

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  io?.disconnect()
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <section ref="sectionRef" id="Home" class="parallax hero-section relative w-full overflow-clip bg-[#030712]">
    <div class="parallax__visuals sticky top-0 h-[100svh] w-full select-none overflow-clip">
      <div class="parallax__layers absolute inset-0 h-full w-full overflow-clip">
        <!-- Layer 1: foto penuh (langit, bulan, gunung) -->
        <div ref="layer1Ref" class="absolute inset-0 z-[0] h-full w-full will-change-transform">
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
        <div ref="layer2Ref" class="absolute inset-0 z-[10] h-full w-full will-change-transform">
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
          ref="titleRef"
          class="parallax__layer-title pointer-events-none absolute inset-0 z-[20] flex select-none flex-col items-center justify-center px-4"
          style="opacity: 0; will-change: transform, opacity"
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
        <div ref="layer4Ref" class="absolute inset-0 z-[30] h-full w-full will-change-transform">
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
          ref="overlayRef"
          class="pointer-events-none absolute inset-0 z-[40] h-full w-full will-change-transform"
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
        <div ref="blendRef" class="hero-blend" style="opacity: 0.6; will-change: opacity"></div>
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