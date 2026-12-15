<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  CodeXml,
  Code2,
  Package,
  Palette,
  Terminal,
  ArrowUpRight
} from 'lucide-vue-next'
import projectsData from '../data/projects.json'
import detailsData from '../data/details.json'

const props = defineProps({
  slug: { type: String, required: true }
})

const router = useRouter()
const expanded = ref(false)

const project = computed(() => projectsData.find((p) => p.href === `/project/${props.slug}`) || null)
const detail = computed(() => detailsData.find((d) => d.slug === props.slug) || null)

const title = computed(() => project.value?.title || detail.value?.title || 'Project')
const image = computed(() => detail.value?.imgs?.[0] || project.value?.img || '')
const description = computed(() => (detail.value?.desc || project.value?.text || '').trim())
const technologies = computed(() => detail.value?.tech || [])

function techIcon(tech) {
  const t = tech.toLowerCase()
  if (t.includes('figma') || t.includes('illustrator') || t.includes('design')) return Palette
  if (t.includes('vs code') || t.includes('vscode') || t.includes('node')) return Terminal
  if (t.includes('figma')) return Palette
  if (t.includes('html') || t.includes('css') || t.includes('javascript') || t.includes('react')) return Code2
  return Package
}

function goBack() {
  if (window.history.length > 2) router.back()
  else router.push('/')
}

watchEffect(() => {
  document.title = `${title.value} — Arfiansyah`
})
</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-[#030014] px-[2%] text-white sm:px-0">
    <div class="pointer-events-none fixed inset-0">
      <div class="absolute -inset-[10px] opacity-20">
        <div
          class="animate-blob absolute -left-4 top-0 h-72 w-72 rounded-full bg-cyan-500 opacity-70 mix-blend-multiply blur-3xl md:h-96 md:w-96"
        ></div>
        <div
          class="animate-blob animation-delay-2000 absolute -right-4 top-0 h-72 w-72 rounded-full bg-blue-500 opacity-70 mix-blend-multiply blur-3xl md:h-96 md:w-96"
        ></div>
        <div
          class="animate-blob animation-delay-4000 absolute -bottom-8 left-20 h-72 w-72 rounded-full bg-cyan-400 opacity-70 mix-blend-multiply blur-3xl md:h-96 md:w-96"
        ></div>
      </div>
      <div class="project-aura absolute inset-0"></div>
    </div>

    <div v-if="project" class="relative">
      <div class="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-16">
        <div class="mb-8 flex items-center space-x-2 md:mb-12 md:space-x-4">
          <button
            type="button"
            class="group inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:bg-white/10 md:space-x-2 md:px-5 md:py-2.5 md:text-base"
            @click="goBack"
          >
            <ArrowLeft class="h-4 w-4 transition-transform group-hover:-translate-x-1 md:h-5 md:w-5" />
            <span>Back</span>
          </button>
          <div class="flex min-w-0 items-center space-x-1 text-sm text-white/50 md:space-x-2 md:text-base">
            <router-link to="/" class="transition-colors hover:text-white">Projects</router-link>
            <ChevronRight class="h-4 w-4 flex-shrink-0" />
            <span class="truncate text-white/90">{{ title }}</span>
          </div>
        </div>

        <div class="grid gap-8 md:gap-16 lg:grid-cols-2">
          <div class="space-y-6 md:space-y-10" data-aos="fade-up" data-aos-duration="800">
            <div class="space-y-4 md:space-y-6">
              <p class="font-mono text-xs uppercase tracking-widest text-blue-400">Case Study</p>
              <h1 class="text-3xl font-bold leading-tight text-white md:text-6xl">{{ title }}</h1>
            </div>

            <div class="max-w-none">
              <p
                class="whitespace-pre-line text-base leading-relaxed text-gray-300/90 md:text-lg"
                :class="expanded ? '' : 'line-clamp-4 md:line-clamp-6'"
              >
                {{ description }}
              </p>
              <button
                type="button"
                class="group/btn mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 transition-colors duration-200 hover:text-blue-300 focus:outline-none md:text-base"
                @click="expanded = !expanded"
              >
                <span>{{ expanded ? 'Tampilkan lebih sedikit' : 'Lihat selengkapnya' }}</span>
                <ChevronDown
                  class="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-y-0.5"
                  :class="expanded ? 'rotate-180' : ''"
                />
              </button>
            </div>

            <div v-if="technologies.length" class="space-y-4 md:space-y-6">
              <h3 class="flex items-center gap-2 text-lg font-semibold text-white/90 md:gap-3 md:text-xl">
                <CodeXml class="h-4 w-4 text-white/60 md:h-5 md:w-5" />
                Technologies Used
              </h3>
              <div class="flex flex-wrap gap-2 md:gap-3">
                <div
                  v-for="tech in technologies"
                  :key="tech"
                  class="group relative cursor-default overflow-hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-all duration-300 hover:border-white/25 hover:bg-white/10 md:px-4 md:py-2.5"
                >
                  <div class="relative flex items-center gap-1.5 md:gap-2">
                    <component
                      :is="techIcon(tech)"
                      class="h-3.5 w-3.5 text-white/60 transition-colors group-hover:text-white md:h-4 md:w-4"
                    />
                    <span class="text-xs font-medium text-white/80 transition-colors group-hover:text-white md:text-sm">
                      {{ tech }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              <router-link
                to="/#Portofolio"
                class="inline-flex items-center gap-2 rounded-xl bg-[#2c67ed] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
                style="font-family: var(--font-display)"
              >
                Lihat Project Lain
                <ArrowUpRight class="h-4 w-4" />
              </router-link>
            </div>
          </div>

          <div class="space-y-6 md:space-y-10" data-aos="fade-left" data-aos-duration="900">
            <div class="group relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
              <img
                :src="image"
                :alt="title"
                class="w-full transform object-cover transition-transform duration-700 will-change-transform group-hover:scale-105"
              />
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p class="font-mono text-xs uppercase tracking-widest text-white/50">Project</p>
              <p class="mt-2 text-lg font-semibold text-white">{{ title }}</p>
              <p class="mt-1 text-sm leading-relaxed text-white/60">
                Dirancang dan dikembangkan sebagai bagian dari perjalanan belajar di bidang teknologi dan desain
                pengalaman digital.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="project-404 relative flex items-center justify-center px-6">
      <div class="text-center">
        <p class="font-mono text-xs uppercase tracking-widest text-blue-400">404</p>
        <h1 class="mt-3 text-3xl font-bold text-white md:text-5xl">Project tidak ditemukan</h1>
        <p class="mt-4 text-white/60">Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.</p>
        <router-link
          to="/"
          class="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2c67ed] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          <ArrowLeft class="h-4 w-4" /> Kembali ke Home
        </router-link>
      </div>
    </div>

    <footer class="relative z-10 mt-10">
      <div class="text-center">
        <hr class="mx-auto my-3 max-w-7xl border-gray-400 opacity-15 lg:my-6" />
        <span class="block pb-4 text-center text-sm text-gray-500 dark:text-gray-400">
          © 2026
          <a
            href="https://Arfiansyah.vercel.app"
            class="hover:underline"
            >Arfiansyah™</a
          >. All Rights Reserved.
        </span>
      </div>
    </footer>
  </div>
</template>
