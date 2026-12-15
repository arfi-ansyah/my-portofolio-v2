<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { openLightbox } from '../composables/useLightbox'

const props = defineProps({
  folder: { type: Object, required: true }
})
const emit = defineEmits(['explore'])

const root = ref(null)
const entered = ref(false)
const open = ref(false)
const menuOpen = ref(false)
const px = ref(0)
const py = ref(0)
const uid = Math.random().toString(36).slice(2, 8)

const backMask =
  'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20340%20272%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M0%2056A22%2022%200%200%201%2022%2034L146%2034C170%2034%20172%200%20198%200L318%200A22%2022%200%200%201%20340%2022L340%20250A22%2022%200%200%201%20318%20272L22%20272A22%2022%200%200%201%200%20250Z%22%2F%3E%3C%2Fsvg%3E'
const frontMask =
  'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20340%20198%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M0%2022A22%2022%200%200%201%2022%200L118%200C144%200%20146%2032%20172%2032L318%2032A22%2022%200%200%201%20340%2054L340%20176A22%2022%200%200%201%20318%20198L22%20198A22%2022%200%200%201%200%20176Z%22%2F%3E%3C%2Fsvg%3E'

const rootStyle = computed(() => ({
  width: '320px',
  height: '306.824px',
  '--gf-px': px.value,
  '--gf-py': py.value
}))

const sheetStyle = (sheet) => ({
  '--gf-slot': sheet.slot,
  '--gf-depth': sheet.depth,
  '--gf-jx': sheet.jx,
  '--gf-jr': sheet.jr,
  zIndex: 4 - sheet.depth
})

function onMove(event) {
  const el = root.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  px.value = ((event.clientX - rect.left) / rect.width - 0.5) * 2
  py.value = ((event.clientY - rect.top) / rect.height - 0.5) * 2
}

function resetTilt() {
  px.value = 0
  py.value = 0
}

function toggleOpen() {
  open.value = !open.value
  menuOpen.value = false
}

function toggleMenu(event) {
  event.stopPropagation()
  menuOpen.value = !menuOpen.value
}

function explore() {
  menuOpen.value = false
  emit('explore', props.folder.key)
}

function onSheet(index) {
  if (!open.value) {
    open.value = true
    return
  }
  openLightbox(
    props.folder.sheets.map((s) => ({ src: s.img, title: s.alt })),
    index
  )
}

function onDocClick(event) {
  if (!menuOpen.value) return
  if (root.value && !root.value.contains(event.target)) menuOpen.value = false
}

onMounted(() => {
  requestAnimationFrame(() => {
    entered.value = true
  })
  document.addEventListener('pointerdown', onDocClick)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', onDocClick)
})
</script>

<template>
  <div
    ref="root"
    class="gf-root"
    :data-tone="folder.tone || 'dark'"
    data-place="bottom-left"
    :data-entered="entered ? true : undefined"
    :data-open="open ? true : undefined"
    :style="rootStyle"
    @mousemove="onMove"
    @mouseleave="resetTilt"
  >
    <div class="gf-stage" style="transform: translateY(50.8235px) scale(0.941176)">
      <div class="gf-tilt">
        <div class="gf-shadow" aria-hidden="true"></div>

        <div
          class="gf-back"
          aria-hidden="true"
          :style="{ maskImage: `url(${backMask})`, maskSize: '100% 100%', maskRepeat: 'no-repeat' }"
        >
          <div class="gf-back-sheen"></div>
        </div>
        <svg class="gf-rim gf-back-rim" viewBox="0 0 340 272" aria-hidden="true">
          <path
            d="M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z"
          ></path>
        </svg>

        <div
          class="gf-front"
          :style="{ maskImage: `url(${frontMask})`, maskSize: '100% 100%', maskRepeat: 'no-repeat' }"
        >
          <div class="gf-tint" aria-hidden="true"></div>
          <div class="gf-spec" aria-hidden="true"></div>
          <svg class="gf-rim gf-front-rim" viewBox="0 0 340 198" aria-hidden="true">
            <defs>
              <linearGradient :id="'gf-rim-' + uid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity="0.95"></stop>
                <stop offset="0.35" stop-color="#fff" stop-opacity="0.35"></stop>
                <stop offset="1" stop-color="#fff" stop-opacity="0.12"></stop>
              </linearGradient>
            </defs>
            <path
              d="M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z"
              :stroke="`url(#gf-rim-${uid})`"
            ></path>
          </svg>

          <button
            type="button"
            class="gf-hit"
            :aria-expanded="open ? 'true' : 'false'"
            :aria-label="`Open ${folder.label}, ${folder.sheets.length} items`"
            @click="toggleOpen"
          ></button>
          <div class="gf-label">
            <span class="gf-meta">{{ folder.meta }}</span>
            <span class="gf-title">{{ folder.label }}</span>
          </div>
        </div>

        <div class="gf-files" role="list" :aria-label="folder.label + ' contents'" :inert="!open">
          <div v-for="(sheet, index) in folder.sheets" :key="sheet.img" role="listitem" class="gf-sheet-slot">
            <button class="gf-sheet gf-sheet--art" type="button" :style="sheetStyle(sheet)" @click="onSheet(index)">
              <img
                class="gf-sheet-art"
                :src="sheet.img"
                :alt="sheet.alt"
                width="272"
                height="184"
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </button>
          </div>
        </div>

        <button
          type="button"
          class="gf-key gf-key--more"
          :aria-label="'More options for ' + folder.label"
          aria-haspopup="menu"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          @click="toggleMenu"
        >
          <svg class="gf-glyph gf-glyph--more" viewBox="0 0 30 12" aria-hidden="true">
            <rect x="1" y="1.5" width="8" height="9" rx="3.4"></rect>
            <rect x="11" y="1.5" width="8" height="9" rx="3.4"></rect>
            <rect x="21" y="1.5" width="8" height="9" rx="3.4"></rect>
          </svg>
        </button>

        <div
          :id="'gf-menu-' + uid"
          role="menu"
          :aria-label="folder.label + ' options'"
          class="gf-menu"
          :data-open="menuOpen ? true : undefined"
        >
          <button type="button" role="menuitem" class="gf-menu-item" @click="toggleOpen">
            {{ open ? 'Close folder' : 'Open folder' }}
          </button>
          <button type="button" role="menuitem" class="gf-menu-item" @click="explore">
            Explore All {{ folder.title }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
