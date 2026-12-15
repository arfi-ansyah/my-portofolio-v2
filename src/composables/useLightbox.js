import { reactive } from 'vue'

export const lightbox = reactive({
  open: false,
  items: [],
  index: 0
})

export function openLightbox(items, index = 0) {
  lightbox.items = items.map((item) => (typeof item === 'string' ? { src: item } : item))
  lightbox.index = index
  lightbox.open = true
}

export function closeLightbox() {
  lightbox.open = false
}

export function nextLightbox(delta = 1) {
  if (!lightbox.items.length) return
  lightbox.index = (lightbox.index + delta + lightbox.items.length) % lightbox.items.length
}
