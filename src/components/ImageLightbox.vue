<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { lightbox, closeLightbox, nextLightbox } from '../composables/useLightbox'

const current = computed(() => lightbox.items[lightbox.index] || null)
const hasMany = computed(() => lightbox.items.length > 1)
const zoomed = ref(false)

function onKey(e) {
  if (!lightbox.open) return
  if (e.key === 'Escape') closeLightbox()
  if (e.key === 'ArrowRight') nextLightbox(1)
  if (e.key === 'ArrowLeft') nextLightbox(-1)
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="lb">
    <div
      v-if="lightbox.open && current"
      class="lightbox-backdrop fixed inset-0 flex items-center justify-center p-4 sm:p-8"
      style="z-index: 100000"
      role="dialog"
      aria-modal="true"
      @click.self="closeLightbox"
    >
      <button
        class="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        aria-label="Tutup"
        @click="closeLightbox"
      >
        <X class="h-5 w-5" />
      </button>

      <button
        v-if="hasMany"
        class="group absolute left-4 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#1d4ed8]"
        aria-label="Sebelumnya"
        @click.stop="nextLightbox(-1)"
      >
        <ChevronLeft class="h-6 w-6 transition group-hover:-translate-x-1" />
      </button>

      <div class="flex max-w-6xl flex-col items-center gap-4" style="max-height: 100%" @click.stop>
        <img
          :src="current.src"
          :alt="current.alt || current.title || 'Gallery image'"
          class="lightbox-image cursor-pointer rounded-2xl object-contain shadow-2xl transition duration-300"
          :class="zoomed ? 'scale-105' : ''"
          @click="zoomed = !zoomed"
        />
        <div class="text-center">
          <p v-if="current.title" class="text-sm font-semibold text-white sm:text-base">
            {{ current.title }}
          </p>
          <p v-if="hasMany" class="mt-1 font-mono text-xs tracking-wider text-white/50">
            {{ lightbox.index + 1 }} / {{ lightbox.items.length }}
          </p>
        </div>
      </div>

      <button
        v-if="hasMany"
        class="group absolute right-4 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#1d4ed8]"
        aria-label="Berikutnya"
        @click.stop="nextLightbox(1)"
      >
        <ChevronRight class="h-6 w-6 transition group-hover:translate-x-0.5" />
      </button>
    </div>
  </Transition>
</template>
