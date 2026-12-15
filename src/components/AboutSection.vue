<script setup>
import { ref } from 'vue'
import { FileText, Code2 } from 'lucide-vue-next'
import TopographyBg from './TopographyBg.vue'
import FolderCard from './FolderCard.vue'
import { education, experience, folders } from '../data/content'

const emit = defineEmits(['explore'])

// Efek "reveal" mengikuti kursor hanya bermakna di perangkat dengan mouse.
// Di HP, foto kedua (foto-spiderman.png) tidak perlu diunduh sama sekali.
const canHover =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
const activeEducation = ref(0)
const activeExperience = ref(0)

const revealX = ref(-9999)
const revealY = ref(-9999)
const revealActive = ref(false)

function onRevealMove(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  revealX.value = event.clientX - rect.left
  revealY.value = event.clientY - rect.top
  revealActive.value = true
}

function onRevealLeave() {
  revealActive.value = false
  revealX.value = -9999
  revealY.value = -9999
}

function explore(key) {
  emit('explore', key)
}
</script>

<template>
  <div
    id="About"
    class="relative z-10 h-auto bg-[#030712] px-[5%] pb-16 pt-16 text-white sm:px-[5%] sm:pt-20 lg:px-[10%] lg:pb-[10%] lg:pt-16"
    itemscope
    itemtype="https://schema.org/Person"
  >
    <div class="pointer-events-none absolute inset-0 z-0 overflow-clip" aria-hidden="true">
      <div class="sticky top-0 h-screen w-full">
        <TopographyBg variant="dark" :opacity="0.95" />
      </div>
      <div class="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#030712] to-transparent"></div>
      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#030712] via-[#030712]/90 to-transparent"
      ></div>
    </div>

    <div class="relative z-10">
      <div class="mb-4 px-[5%] text-center sm:mb-8 lg:mb-10">
        <div data-aos="fade-up" data-aos-duration="600">
          <h2 class="section-label mx-auto" style="font-family: var(--font-display)">About Me</h2>
        </div>
      </div>

      <div class="relative mx-auto w-full pt-4 sm:pt-10 lg:pt-12">
        <div class="flex flex-col items-start gap-6">
          <div class="flex w-full justify-center">
            <div class="mx-auto flex w-full max-w-md items-center justify-center lg:max-w-none">
              <div class="group relative flex-shrink-0" data-aos="fade-up" data-aos-duration="1000">
                <div class="relative z-10" style="mask-image: linear-gradient(black 75%, transparent 100%); isolation: isolate">
                  <div
                    class="about-portrait relative h-[min(320px,82vw)] w-[min(320px,82vw)] cursor-none sm:h-[460px] sm:w-[460px] lg:h-[700px] lg:w-[700px]"
                    @mousemove="onRevealMove"
                    @mouseenter="revealActive = true"
                    @mouseleave="onRevealLeave"
                  >
                    <img
                      src="/foto.png"
                      alt="Profile"
                      decoding="async"
                      class="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom"
                      loading="lazy"
                    />
                    <div
                      v-if="canHover"
                      class="pointer-events-none absolute inset-0 z-10"
                      :style="{
                        maskRepeat: 'no-repeat',
                        maskImage: `radial-gradient(115px at ${revealX}px ${revealY}px, black 58%, transparent 100%)`
                      }"
                    >
                      <img
                        src="/foto-spiderman.png"
                        alt="Reveal"
                        decoding="async"
                        loading="lazy"
                        class="about-reveal-image h-full w-full object-contain object-bottom"
                      />
                    </div>
                    <div
                      v-if="canHover"
                      class="pointer-events-none absolute left-0 top-0 z-50 h-2.5 w-2.5 rounded-full bg-white"
                      :style="{
                        marginLeft: '-0.3125rem',
                        marginTop: '-0.3125rem',
                        boxShadow: '0 0 0 1.5px rgba(0, 0, 0, 0.55)',
                        opacity: revealActive ? 1 : 0,
                        transform: `translateX(${revealX}px) translateY(${revealY}px)`
                      }"
                      aria-hidden="true"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <h3
            class="w-full text-left text-3xl font-bold leading-tight tracking-tight sm:text-5xl"
            data-aos="fade-up"
            data-aos-duration="1000"
            style="font-family: var(--font-display)"
          >
            <span class="grad-vi block">Hi, I'm</span>
            <span class="mt-1 block text-white">Arfiansyah</span>
          </h3>

          <div class="w-full text-left text-base leading-relaxed sm:text-lg" style="color: var(--col-muted)">
            <p>
              Sebagai mahasiswa lulusan dari STMIK AMIKOM SURAKARTA, Saya berfokus pada pengembangan teknologi
              yang tidak hanya fungsional, tetapi juga menghadirkan pengalaman digital yang menarik dan berdampak.
            </p>
          </div>

          <div class="flex w-full flex-col gap-3">
            <a
              href="https://drive.google.com/file/d/1lELHcBTNVctnNbxwYdw1phRNE6StfZvM/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full"
            >
              <button
                class="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2c67ed] px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-[#1d4ed8]"
                style="font-family: var(--font-display)"
              >
                <FileText class="h-4 w-4" /> View CV
              </button>
            </a>
            <a
              href="#Portofolio-Gallery"
              class="w-full"
              @click.prevent="explore('projects')"
            >
              <button
                type="button"
                class="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2c67ed] px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-[#1d4ed8]"
                style="font-family: var(--font-display)"
              >
                <Code2 class="h-4 w-4" /> View Projects
              </button>
            </a>
          </div>
        </div>

        <!-- Education & Experience -->
        <div class="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12" data-aos="fade-up" data-aos-duration="900">
          <div class="flex flex-col justify-between">
            <div>
              <h4 class="mb-6 text-xl font-bold text-white" style="font-family: var(--font-display)">Education</h4>
              <div class="relative px-2 py-2">
                <div
                  v-for="(item, index) in education"
                  :key="item.id"
                  class="timeline-item group relative flex cursor-pointer items-start pb-1 transition-all duration-300"
                  :class="activeEducation === index ? 'opacity-100' : 'opacity-45 hover:opacity-90'"
                  @mouseenter="activeEducation = index"
                  @click="activeEducation = index"
                >
                  <div
                    v-if="index < education.length - 1"
                    class="absolute left-[17px] bottom-0 top-9 z-0 w-[2px] bg-white/15"
                    aria-hidden="true"
                  ></div>
                  <div class="relative z-10 mr-4 flex-shrink-0 sm:mr-5">
                    <div
                      class="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 sm:text-sm"
                      :class="
                        activeEducation === index
                          ? 'timeline-node-active scale-105 bg-white text-zinc-950'
                          : 'border border-white/20 bg-zinc-900/90 text-zinc-400 group-hover:border-white/40 group-hover:text-zinc-200'
                      "
                    >
                      {{ index + 1 }}
                    </div>
                  </div>
                  <div class="min-w-0 flex-1 pt-0.5">
                    <div class="flex items-center gap-3">
                      <div
                        class="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5 p-1"
                      >
                        <img
                          :src="item.logo"
                          :alt="item.school"
                          width="40"
                          height="40"
                          loading="lazy"
                          class="h-full w-full rounded-lg object-contain"
                        />
                      </div>
                      <span class="truncate text-sm font-semibold text-zinc-200 sm:text-base">{{ item.school }}</span>
                      <span
                        class="ml-auto flex-shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-zinc-400"
                      >
                        {{ item.period }}
                      </span>
                    </div>
                    <div class="mt-2 flex items-center">
                      <h5 class="text-base font-bold tracking-tight text-white sm:text-lg">{{ item.program }}</h5>
                    </div>
                    <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span>{{ item.place }}</span>
                      <span class="text-zinc-600">•</span>
                      <span class="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-medium text-zinc-300">
                        {{ item.badge }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-col justify-between">
            <div>
              <h4 class="mb-6 text-xl font-bold text-white" style="font-family: var(--font-display)">Experience</h4>
              <!--
                Card scroll sendiri. Sengaja TANPA overscroll-contain: begitu isi card mentok
                (atas/bawah), gesture berikutnya otomatis diteruskan ke halaman.
                data-lenis-prevent hanya supaya Lenis (desktop) tidak membajak wheel di dalam card.
              -->
              <div
                data-lenis-prevent="true"
                class="exp-scroll relative overflow-y-auto px-2 pb-2 pt-3.5"
                style="max-height: min(360px, 60svh); scrollbar-width: none"
              >
                <div
                  v-for="(item, index) in experience"
                  :key="item.id"
                  class="timeline-item group relative flex cursor-pointer items-start pb-6 transition-all duration-300 sm:pb-7"
                  :class="activeExperience === index ? 'opacity-100' : 'opacity-45 hover:opacity-90'"
                  @mouseenter="activeExperience = index"
                  @click="activeExperience = index"
                >
                  <div
                    v-if="index < experience.length - 1"
                    class="absolute left-[17px] bottom-0 top-9 z-0 w-[2px] bg-white/15"
                    aria-hidden="true"
                  ></div>
                  <div class="relative z-10 mr-4 flex-shrink-0 sm:mr-5">
                    <div
                      class="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 sm:text-sm"
                      :class="
                        activeExperience === index
                          ? 'timeline-node-active scale-105 bg-white text-zinc-950'
                          : 'border border-white/20 bg-zinc-900/90 text-zinc-400 group-hover:border-white/40 group-hover:text-zinc-200'
                      "
                    >
                      {{ index + 1 }}
                    </div>
                  </div>
                  <div class="min-w-0 flex-1 pt-0.5">
                    <div class="flex items-center gap-3">
                      <span class="min-w-0 break-words text-sm font-semibold text-zinc-200 sm:text-base">{{ item.company }}</span>
                      <span
                        class="ml-auto flex-shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-zinc-400"
                      >
                        {{ item.period }}
                      </span>
                    </div>
                    <div class="mt-2 flex items-center">
                      <h5 class="text-base font-bold tracking-tight text-white sm:text-lg">{{ item.role }}</h5>
                    </div>
                    <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span v-if="item.place">{{ item.place }}</span>
                      <span v-if="item.place" class="text-zinc-600">•</span>
                      <span class="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-medium text-zinc-300">
                        {{ item.badge }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Folders -->
        <div class="mt-10 grid grid-cols-1 justify-items-center gap-x-8 gap-y-10 sm:mt-16 sm:gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="(folder, index) in folders"
            :key="folder.key"
            class="flex flex-col items-center"
            :data-aos="index === 0 ? 'fade-right' : index === 1 ? 'fade-up' : 'fade-left'"
            data-aos-duration="800"
          >
            <FolderCard :folder="folder" @explore="explore" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
