<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useSectionProgress, clamp } from '../composables/useSectionProgress'

/* ---------- Setelan yang bisa Anda atur ---------- */
const STEM_X = 0.17 // titik zoom: posisi horizontal di dalam huruf P (0 = kiri, 1 = kanan), kira-kira di batang P
const STEM_Y = 0.52 // titik zoom: posisi vertikal di dalam kotak teks
const STEM_W = 0.2 // perkiraan lebar batang P terhadap lebar huruf P (dipakai untuk hitung skala akhir)
const ZOOM_START = 0.05 // progress saat zoom mulai
const ZOOM_END = 0.95 // progress saat zoom selesai
const WHITE_START = 0.7 // progress saat layar mulai memutih
const WHITE_END = 0.9 // progress saat layar putih penuh
/* ------------------------------------------------- */

const sectionRef = ref(null)
const wordRef = ref(null)
const pRef = ref(null)
const { progress } = useSectionProgress(sectionRef)

const metrics = ref({ originX: 0, originY: 0, shiftX: 0, shiftY: 0, maxScale: 40 })

function measure() {
  const word = wordRef.value
  const p = pRef.value
  if (!word || !p) return

  const wordW = word.offsetWidth
  const wordH = word.offsetHeight
  const pW = p.offsetWidth

  const originX = p.offsetLeft + pW * STEM_X
  const originY = wordH * STEM_Y

  // Skala akhir: batang P harus lebih lebar dari layar
  const vw = window.innerWidth
  const vh = window.innerHeight
  const maxScale = Math.max((vw * 1.15) / (pW * STEM_W), (vh * 1.15) / (wordH * 0.22))

  metrics.value = {
    originX,
    originY,
    // geser supaya titik zoom pindah ke tengah layar selama zoom
    shiftX: wordW / 2 - originX,
    shiftY: wordH / 2 - originY,
    maxScale
  }
}

let ro = null
onMounted(() => {
  measure()
  if (document.fonts?.ready) document.fonts.ready.then(measure)
  ro = new ResizeObserver(measure)
  if (wordRef.value) ro.observe(wordRef.value)
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('resize', measure)
})

const smooth = (t) => t * t * (3 - 2 * t)

// 0 → 1 selama fase zoom
const zoomT = computed(() => clamp((progress.value - ZOOM_START) / (ZOOM_END - ZOOM_START)))

const wordStyle = computed(() => {
  const m = metrics.value
  const t = smooth(zoomT.value)
  // skala eksponensial: kecepatan zoom terasa konstan, tidak tiba-tiba meledak di akhir
  const scale = Math.pow(m.maxScale, t)
  return {
    transformOrigin: `${m.originX}px ${m.originY}px`,
    transform: `translate3d(${m.shiftX * t}px, ${m.shiftY * t}px, 0) scale(${scale})`
  }
})

// Huruf selain P memudar pelan-pelan saat zoom
const restStyle = computed(() => ({
  opacity: 1 - clamp((progress.value - 0.1) / 0.3)
}))

const glowStyle = computed(() => ({
  opacity: 1 - clamp((progress.value - 0.2) / 0.4)
}))

const hintStyle = computed(() => ({
  opacity: 1 - clamp(progress.value / 0.08)
}))

// Layar memutih lembut tepat sebelum P memenuhi layar
const whiteStyle = computed(() => ({
  opacity: smooth(clamp((progress.value - WHITE_START) / (WHITE_END - WHITE_START)))
}))
</script>

<template>
  <section ref="sectionRef" class="pz-section" aria-label="Portofolio">
    <div class="pz-stage">
      <div class="pz-glow" :style="glowStyle"></div>

      <h2 ref="wordRef" class="pz-word" :style="wordStyle">
        <span ref="pRef" class="pz-p" aria-hidden="true">P</span>
        <span class="pz-rest" :style="restStyle" aria-hidden="true">ortofolio</span>
      </h2>

      <div class="pz-hint" :style="hintStyle">
        <span class="pz-hint-text">Scroll</span>
        <span class="pz-hint-line"></span>
      </div>

      <!-- Halaman putih yang muncul saat P memenuhi layar -->
      <div class="pz-white" :style="whiteStyle"></div>
    </div>
  </section>
</template>

<style scoped>
.pz-section {
  position: relative;
  width: 100%;
  height: 320svh;
  background: #030712;
}

.pz-stage {
  position: sticky;
  top: 0;
  height: 100svh;
  width: 100%;
  overflow: clip;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #030712;
}

.pz-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(46rem, 96vw);
  height: min(46rem, 96vw);
  transform: translate(-50%, -50%);
  background: radial-gradient(
    circle,
    rgba(44, 103, 237, 0.22) 0%,
    rgba(10, 24, 70, 0.12) 45%,
    rgba(3, 7, 18, 0) 70%
  );
  filter: blur(30px);
  pointer-events: none;
}

.pz-word {
  position: relative;
  display: inline-flex;
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 13vw, 11rem);
  font-weight: 900;
  line-height: 0.95;
  letter-spacing: -0.04em;
  color: #fff;
  white-space: nowrap;
  user-select: none;
  /* sengaja tanpa will-change: supaya huruf dirender ulang tajam saat diperbesar */
}

.pz-p {
  display: block;
}

.pz-rest {
  display: block;
}

.pz-hint {
  position: absolute;
  bottom: 7%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.75rem;
  letter-spacing: 0.3em;
  pointer-events: none;
}

.pz-hint-line {
  width: 1px;
  height: 2.5rem;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.55), transparent);
  animation: pz-pulse 2.2s ease-in-out infinite;
}

@keyframes pz-pulse {
  0%,
  100% {
    transform: scaleY(0.55);
    opacity: 0.35;
  }
  50% {
    transform: scaleY(1);
    opacity: 0.9;
  }
}

.pz-white {
  position: absolute;
  inset: 0;
  background: #fafafa;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .pz-hint-line {
    animation: none;
  }
}
</style>