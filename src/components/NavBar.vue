<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

const links = [
  { id: 'Home', label: 'Home' },
  { id: 'About', label: 'About' },
  { id: 'Portofolio-Gallery', label: 'Portfolio' },
  { id: 'Contact', label: 'Contact' }
]

const active = ref('Home')
const hovered = ref(null)
const faceLeft = ref(0)
const navRef = ref(null)
const linkRefs = ref([])
let frame = 0
let ro = null

const displayed = () => hovered.value || active.value

const moveFace = async () => {
  await nextTick()
  const index = links.findIndex((l) => l.id === displayed())
  const el = linkRefs.value[index]
  if (!el) return
  faceLeft.value = el.offsetLeft + el.offsetWidth / 2 - 24
}

const setActiveFromScroll = () => {
  const threshold = window.scrollY + window.innerHeight * 0.33
  let current = 'Home'
  for (const link of links) {
    const el = document.getElementById(link.id)
    if (!el) continue
    const top = el.getBoundingClientRect().top + window.scrollY
    if (top <= threshold) current = link.id
  }
  // Hanya paksa ke Contact jika section Contact memang sudah ada di DOM.
  // Mencegah false-positive saat section bawah belum dimount (deferred render).
  const contactEl = document.getElementById('Contact')
  if (contactEl && window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
    current = 'Contact'
  }
  if (active.value !== current) {
    active.value = current
    moveFace()
  }
}

const onScroll = () => {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    setActiveFromScroll()
  })
}

const onResize = () => moveFace()

function go(id) {
  const el = document.getElementById(id)
  if (!el) return
  active.value = id
  hovered.value = null
  moveFace()
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset: 0, duration: 1.15 })
  } else {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

function onHover(id) {
  hovered.value = id
  moveFace()
}

function onLeave() {
  hovered.value = null
  moveFace()
}

onMounted(async () => {
  await nextTick()
  moveFace()
  setActiveFromScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)

  // Section bawah (About/Portfolio/Contact) dimount belakangan (deferred).
  // Pantau perubahan tinggi halaman agar indikator aktif dihitung ulang saat section muncul.
  ro = new ResizeObserver(() => {
    setActiveFromScroll()
    moveFace()
  })
  ro.observe(document.documentElement)

  // Re-evaluasi sekali lagi setelah frame berikutnya untuk menangkap
  // timing scroll restoration browser yang bisa terjadi setelah mount.
  requestAnimationFrame(() => {
    setActiveFromScroll()
    moveFace()
  })
})

onUnmounted(() => {
  if (frame) cancelAnimationFrame(frame)
  ro?.disconnect()
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div class="fixed left-0 right-0 top-3 z-[9999] pointer-events-none md:top-5">
    <div class="flex justify-center px-3 pt-7 md:pt-6">
      <div
        ref="navRef"
        class="nav-pill pointer-events-auto relative flex items-center gap-1 rounded-full px-2 py-1.5 transition-[background-color,box-shadow] duration-300 sm:gap-2.5 sm:px-2.5 sm:py-2"
      >
        <!-- the little guide face -->
        <div
          class="nav-face-anchor pointer-events-none absolute z-20 block"
          :style="{ left: faceLeft + 'px' }"
        >
          <div class="nav-face relative h-12 w-12">
            <div
              class="nav-face-orb absolute left-1/2 h-10 w-10 -translate-x-1/2 rounded-full bg-white"
              style="transform: translateY(-2.8px)"
            >
              <div class="nav-eye absolute h-2 w-2 rounded-full bg-black" style="left: 25%; top: 40%"></div>
              <div class="nav-eye absolute h-2 w-2 rounded-full bg-black" style="right: 25%; top: 40%"></div>
              <div class="absolute h-1.5 w-2 rounded-full bg-pink-300" style="left: 15%; top: 55%; opacity: 0.6"></div>
              <div class="absolute h-1.5 w-2 rounded-full bg-pink-300" style="right: 15%; top: 55%; opacity: 0.6"></div>
              <div
                class="nav-mouth absolute h-2 w-4 rounded-full border-b-2 border-black"
                style="left: 30%; top: 60%"
              ></div>
            </div>
            <div class="absolute -bottom-1 left-1/2 h-4 w-4 -translate-x-1/2" style="transform: translateY(1.4px)">
              <div class="h-full w-full rotate-45 bg-white"></div>
            </div>
          </div>
        </div>

        <a
          v-for="(link, index) in links"
          :key="link.id"
          :ref="(el) => (linkRefs[index] = el)"
          :href="'#' + link.id"
          class="nav-link relative cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 sm:px-4 sm:py-2 sm:text-sm md:px-6 md:py-2.5"
          :class="active === link.id ? 'text-white' : 'text-white/90 hover:text-white'"
          @click.prevent="go(link.id)"
          @mouseenter="onHover(link.id)"
          @mouseleave="onLeave"
          @focus="onHover(link.id)"
          @blur="onLeave"
        >
          <div
            class="nav-active-pill absolute inset-0 -z-10 rounded-full transition-all duration-300"
            :class="active === link.id ? 'scale-100 opacity-100' : 'scale-90 opacity-0'"
          ></div>
          <div
            v-if="hovered && hovered !== active && hovered === link.id"
            class="absolute inset-0 -z-10 rounded-full bg-white/10"
          ></div>
          <span class="relative z-10">{{ link.label }}</span>
        </a>
      </div>
    </div>
  </div>
</template>
