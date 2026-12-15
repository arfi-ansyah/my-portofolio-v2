<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Maximize2 } from 'lucide-vue-next'
import { galleryImages } from '../data/content'
import { useSectionProgress, clamp, isLiteDevice } from '../composables/useSectionProgress'
import { openLightbox } from '../composables/useLightbox'

/* ---------- Setelan yang bisa Anda atur ---------- */
const FOCUS_Z = 100 // posisi z foto yang sedang "di depan" (makin besar, makin besar tampilannya)
const DEPTH_RANGE = 650 // jarak antara foto terdepan dan foto paling belakang (px)
const PASS = 1.3 // lama satu foto melewati layar (dalam satuan "giliran"). Makin besar, makin pelan blur-nya
const Z_END = 1040 // posisi z akhir saat foto hilang (harus < perspective 1100)
const BLUR_MAX = isLiteDevice() ? 5 : 16 // blur maksimum (px); di HP dikecilkan karena blur itu mahal di GPU
const START_AT = 0.03 // progress saat foto pertama mulai bergerak
const END_AT = 0.98 // progress saat foto terakhir selesai hilang
const SCROLL_PER_PHOTO = 38 // tinggi scroll untuk tiap foto (vh). Makin besar, makin pelan
/* ------------------------------------------------- */

const sectionRef = ref(null)
const { progress } = useSectionProgress(sectionRef)
const vw = ref(1440)
const vh = ref(900)

const cardWidth = computed(() => Math.min(205, Math.max(118, vw.value * 0.145)))
const sectionHeight = computed(() => `${100 + galleryImages.length * SCROLL_PER_PHOTO}vh`)

// Posisi tebar tiap foto (tetap, tidak berputar). Pakai sudut emas supaya merata dan tidak menumpuk.
const layout = computed(() => {
  const rx = vw.value * 0.34
  const ry = vh.value * 0.3
  return galleryImages.map((src, i) => {
    const a = i * 2.39996 + 0.5
    const rf = 0.45 + 0.55 * ((i * 0.7548776662 + 0.3) % 1)
    return {
      src,
      index: i,
      x: Math.cos(a) * rx * rf,
      y: Math.sin(a) * ry * rf,
      tilt: (i % 2 === 0 ? 1 : -1) * (2 + ((i * 1.7) % 4))
    }
  })
})

const smooth = (t) => t * t * (3 - 2 * t)

const cards = computed(() => {
  const n = layout.value.length
  const spacing = n > 1 ? DEPTH_RANGE / (n - 1) : 0
  const span = Math.max(0.0001, END_AT - START_AT)
  // "fokus" bergerak dari foto pertama sampai foto terakhir selesai lewat
  const focus = clamp((progress.value - START_AT) / span) * (n - 1 + PASS)

  return layout.value.map((c) => {
    const d = c.index - focus // d > 0: masih mengantre di belakang, d < 0: sedang/sudah lewat

    let z
    let blur = 0
    let opacity = 1

    if (d >= 0) {
      // mengantre: makin dekat gilirannya, makin maju ke depan dan terlihat jelas
      z = FOCUS_Z - d * spacing
    } else {
      // gilirannya: zoom in, lalu blur, lalu memudar
      const t = clamp(-d / PASS)
      z = FOCUS_Z + (Z_END - FOCUS_Z) * smooth(t)
      blur = clamp((t - 0.25) / 0.55) * BLUR_MAX
      opacity = 1 - clamp((t - 0.7) / 0.3)
    }

    return {
      src: c.src,
      index: c.index,
      style: {
        width: cardWidth.value + 'px',
        opacity,
        visibility: opacity <= 0.01 ? 'hidden' : 'visible',
        filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : 'none',
        transition: 'none',
        // hanya foto yang masih tajam yang bisa diklik
        pointerEvents: d > -0.3 ? 'auto' : 'none',
        transform: `translate3d(calc(-50% + ${c.x}px), calc(-50% + ${c.y}px), ${z}px) rotateZ(${c.tilt}deg)`
      }
    }
  })
})

function updateSize() {
  vw.value = window.innerWidth
  vh.value = window.innerHeight
}

function openImage(index) {
  openLightbox(
    galleryImages.map((src, i) => ({ src, title: `Moment ${i + 1}` })),
    index
  )
}

onMounted(() => {
  updateSize()
  window.addEventListener('resize', updateSize)
})

onUnmounted(() => window.removeEventListener('resize', updateSize))
</script>

<template>
  <section
    ref="sectionRef"
    id="Gallery"
    class="relative z-10 w-full select-none bg-transparent"
    :style="{ height: sectionHeight }"
  >
    <div
      class="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-transparent text-zinc-900"
      style="perspective: 1100px; transform-style: preserve-3d"
    >
      <div
        class="gallery-heading pointer-events-none absolute left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-center"
      >
        <span class="font-mono text-xs uppercase tracking-widest text-zinc-500">Gallery</span>
        <span class="text-xs font-medium text-zinc-400 sm:text-sm">A few moments behind the scenes</span>
      </div>

      <div class="absolute inset-0 pointer-events-none" style="transform-style: preserve-3d">
        <div
          v-for="card in cards"
          :key="card.index"
          class="ring-card group absolute left-1/2 top-1/2 aspect-[4/5] cursor-pointer will-change-transform"
          :style="card.style"
          @click="openImage(card.index)"
        >
          <div
            class="relative h-full w-full overflow-hidden rounded-2xl bg-zinc-100 shadow-[0_8px_20px_rgba(15,23,42,0.14),0_2px_6px_rgba(15,23,42,0.08)] transition-shadow duration-300 hover:shadow-[0_12px_24px_rgba(15,23,42,0.18)]"
          >
            <div class="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105">
              <img
                :src="card.src"
                :alt="'Gallery moment ' + (card.index + 1)"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover"
                draggable="false"
              />
            </div>
            <div
              class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            >
              <span class="grid h-10 w-10 place-items-center rounded-full bg-white text-zinc-900">
                <Maximize2 class="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        class="pointer-events-none absolute bottom-8 z-20 flex flex-col items-center gap-2 text-xs font-medium text-zinc-600"
      >
        <span class="font-mono text-xs uppercase tracking-widest text-zinc-400">Scroll</span>
        <div class="h-5 w-px bg-zinc-300"></div>
      </div>
    </div>
  </section>
</template>