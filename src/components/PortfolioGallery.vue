<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { Code2, Award, Trophy, ChevronLeft, ChevronRight, ArrowRight, Maximize2 } from 'lucide-vue-next'
import projectsData from '../data/projects.json'
import { certificatesData, awardsData } from '../data/content'
import { useSectionProgress, clamp } from '../composables/useSectionProgress'
import { openLightbox } from '../composables/useLightbox'

const props = defineProps({
  tab: { type: String, default: 'projects' }
})
const emit = defineEmits(['update:tab'])

const sectionRef = ref(null)
const trackRef = ref(null)
const maxOffset = ref(0)
const { progress } = useSectionProgress(sectionRef)

const tabs = [
  { key: 'projects', label: 'Projects', icon: Code2 }
  // { key: 'certificates', label: 'Certificates', icon: Award },
  // { key: 'awards', label: 'Awards', icon: Trophy }
]

const projects = computed(() =>
  projectsData.map((p) => ({
    ...p,
    title: p.title,
    desc: p.text,
    href: p.href,
    img: p.img
  }))
)

const certificates = computed(() =>
  certificatesData.map((c, i) => ({ ...c, title: `Certificate ${i + 1}` }))
)
const awards = computed(() => awardsData.map((a, i) => ({ ...a, title: `Award ${i + 1}` })))

const activeItems = computed(() => {
  if (props.tab === 'certificates') return certificates.value
  if (props.tab === 'awards') return awards.value
  return projects.value
})

const trackStyle = computed(() => ({
  transform: `translate3d(${-progress.value * maxOffset.value}px, 0, 0)`
}))

function measure() {
  const el = trackRef.value
  if (!el) return
  maxOffset.value = Math.max(0, el.scrollWidth - window.innerWidth)
}

function setTab(key) {
  emit('update:tab', key)
}

function isExternalUrl(url = '') {
  return /^https?:\/\//i.test(url)
}

function openCert(index) {
  openLightbox(
    activeItems.value.map((item) => ({ src: item.img, title: item.title })),
    index
  )
}

function scrollByCard(direction) {
  const el = sectionRef.value
  const track = trackRef.value
  if (!el || !track || maxOffset.value <= 0) return
  const cards = track.querySelectorAll('[data-carousel-card]')
  if (cards.length < 2) return
  const step = cards[1].offsetLeft - cards[0].offsetLeft
  const travel = el.offsetHeight - window.innerHeight
  const top = el.getBoundingClientRect().top + window.scrollY
  const target = clamp(progress.value + (direction * step) / maxOffset.value)
  const scrollTop = top + target * travel
  if (window.__lenis) window.__lenis.scrollTo(scrollTop, { duration: 0.9 })
  else window.scrollTo({ top: scrollTop, behavior: 'smooth' })
}

let ro = null

watch(
  () => props.tab,
  async () => {
    await nextTick()
    requestAnimationFrame(measure)
  }
)

onMounted(async () => {
  await nextTick()
  measure()
  if (trackRef.value) {
    ro = new ResizeObserver(measure)
    ro.observe(trackRef.value)
  }
  window.addEventListener('resize', measure)
})

onUnmounted(() => {
  ro?.disconnect()
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <section
    ref="sectionRef"
    id="Portofolio-Gallery"
    class="relative z-10 w-full bg-transparent text-zinc-900"
    style="height: calc(1800px + 100svh)"
  >
    <div class="sticky top-0 z-10 flex h-[100svh] w-full flex-col justify-center overflow-x-clip bg-transparent">
      <div class="z-20 w-full flex-shrink-0 px-[5%] pb-1 pt-24 sm:pb-2 sm:pt-28 md:px-[10%]">
        <div class="pb-6 text-center">
          <h2
            class="section-label text-3xl font-black tracking-tight sm:text-4xl md:text-5xl"
            style="font-family: var(--font-display); color: rgb(9, 9, 11)"
          >
            Portofolio
          </h2>
        </div>

        <!-- Projects tab hidden for now
        <div class="soft-tabbar-shadow relative mx-auto flex w-full max-w-3xl rounded-2xl bg-white p-1.5 sm:p-2">
          <button
            v-for="t in tabs"
            :key="t.key"
            class="mx-0.5 flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-xs font-semibold transition-[transform,background-color,color,box-shadow] duration-200 sm:gap-1.5 sm:px-3 sm:py-3 sm:text-sm md:py-3.5 md:text-[0.95rem]"
            :class="
              tab === t.key
                ? 'text-white shadow-[0_8px_18px_rgba(44,103,237,0.28),0_2px_6px_rgba(44,103,237,0.16)]'
                : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900'
            "
            :style="{
              background: tab === t.key ? 'rgb(44, 103, 237)' : undefined,
              fontFamily: 'var(--font-display)'
            }"
            @click="setTab(t.key)"
          >
            <component :is="t.icon" class="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{{ t.label }}</span>
          </button>
        </div>
        -->
      </div>

      <div class="relative z-10 flex w-full shrink-0 items-start overflow-visible pt-1 sm:pt-2 md:pt-0">
        <button
          class="absolute left-6 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white shadow-md transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-[#1d4ed8] active:scale-95 lg:flex"
          aria-label="Previous card"
          style="background: rgb(44, 103, 237)"
          @click="scrollByCard(-1)"
        >
          <ChevronLeft class="h-6 w-6 stroke-[2.5]" />
        </button>
        <button
          class="absolute right-6 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white shadow-md transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-[#1d4ed8] active:scale-95 lg:flex"
          aria-label="Next card"
          style="background: rgb(44, 103, 237)"
          @click="scrollByCard(1)"
        >
          <ChevronRight class="h-6 w-6 stroke-[2.5]" />
        </button>

        <div
          ref="trackRef"
          class="flex w-max flex-nowrap items-stretch gap-5 px-[5%] py-3 will-change-transform sm:gap-6 sm:py-5 md:gap-8 md:px-[10%] md:py-2.5"
          :style="trackStyle"
        >
          <template v-if="tab === 'projects'">
            <div
              v-for="(project, index) in projects"
              :key="project.title + '-' + index"
              data-carousel-card
              class="w-[82vw] max-w-[340px] flex-shrink-0 transition-transform duration-300 hover:-translate-y-1 sm:w-[380px] sm:max-w-none md:w-[440px] lg:w-[470px]"
            >
              <div class="group relative h-full w-full">
                <div class="soft-card-shadow relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-white">
                  <div class="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
                    <div class="relative overflow-hidden rounded-xl bg-zinc-100">
                      <div v-if="project.img" class="h-full w-full transition-transform duration-500 group-hover:scale-105">
                        <img
                          :src="project.img"
                          :alt="project.title"
                          loading="lazy"
                          decoding="async"
                          class="aspect-[16/10] h-full w-full object-cover md:aspect-[16/8]"
                        />
                      </div>
                      <div
                        v-else
                        class="aspect-[16/10] h-full w-full bg-zinc-100 md:aspect-[16/8]"
                        aria-hidden="true"
                      ></div>
                    </div>
                    <div class="mt-4 space-y-2.5">
                      <h3
                        class="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl"
                        style="font-family: var(--font-display)"
                      >
                        {{ project.title }}
                      </h3>
                      <p class="line-clamp-3 text-sm leading-relaxed text-zinc-600 md:line-clamp-2">
                        {{ project.desc }}
                      </p>
                      <div class="flex items-center justify-between gap-3 pt-3">
                        <a
                          v-if="project.href && isExternalUrl(project.href)"
                          :href="project.href"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center gap-2 rounded-xl bg-[#2c67ed] px-5 py-2.5 font-semibold text-white shadow-sm transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-[#1d4ed8] focus:outline-none active:scale-95"
                          style="font-family: var(--font-display)"
                        >
                          <span class="text-sm">Details</span>
                          <ArrowRight class="h-4 w-4" />
                        </a>
                        <router-link
                          v-else-if="project.href"
                          :to="project.href"
                          class="inline-flex items-center gap-2 rounded-xl bg-[#2c67ed] px-5 py-2.5 font-semibold text-white shadow-sm transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-[#1d4ed8] focus:outline-none active:scale-95"
                          style="font-family: var(--font-display)"
                        >
                          <span class="text-sm">Details</span>
                          <ArrowRight class="h-4 w-4" />
                        </router-link>
                        <span class="font-mono text-xs uppercase tracking-widest text-zinc-400">
                          0{{ index + 1 }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- Certificates & Awards hidden for now
          <template v-else>
            <div
              v-for="(item, index) in activeItems"
              :key="item.img"
              data-carousel-card
              class="w-[82vw] max-w-[340px] flex-shrink-0 cursor-pointer transition-transform duration-300 hover:-translate-y-1 sm:w-[380px] sm:max-w-none md:w-[440px] lg:w-[470px]"
              @click="openCert(index)"
            >
              <div class="soft-card-shadow flex h-full flex-col justify-between rounded-2xl bg-white p-3.5 sm:p-4">
                <div class="w-full">
                  <div class="group relative cursor-pointer overflow-hidden rounded-xl bg-zinc-100">
                    <div class="flex w-full items-center justify-center overflow-hidden bg-zinc-100" style="aspect-ratio: 4 / 3">
                      <div class="h-full w-full transition-transform duration-500 group-hover:scale-105">
                        <img
                          :src="item.img"
                          :alt="tab === 'certificates' ? 'Certificate' : 'Award'"
                          loading="lazy"
                          class="certificate-image h-full w-full object-cover"
                        />
                      </div>
                    </div>
                    <div
                      class="absolute inset-0 z-10 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    >
                      <div
                        class="flex translate-y-2 items-center gap-2 rounded-xl px-4 py-2 font-semibold text-white shadow-md transition-transform duration-300 group-hover:translate-y-0"
                        style="background: rgb(44, 103, 237); font-family: var(--font-display)"
                      >
                        <Maximize2 class="h-4 w-4" />
                        <span class="text-sm">View Certificate</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="mt-3 flex items-center justify-between px-1 pb-1">
                  <span class="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    {{ tab === 'certificates' ? 'Certificate' : 'Award' }}
                  </span>
                  <span class="font-mono text-xs text-zinc-400">0{{ index + 1 }}</span>
                </div>
              </div>
            </div>
          </template>
          -->
        </div>
      </div>

      <div class="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex items-center justify-between px-[5%] md:px-[10%]">
        <span class="font-mono text-xs uppercase tracking-widest text-zinc-500"> Scroll to slide </span>
        <div class="h-px w-24 overflow-hidden bg-zinc-300">
          <div class="h-full bg-[#2c67ed]" :style="{ width: Math.round(progress * 100) + '%' }"></div>
        </div>
      </div>
    </div>
  </section>
</template>
