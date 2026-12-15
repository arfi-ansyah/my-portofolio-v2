<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { isLiteDevice } from '../composables/useSectionProgress'

const props = defineProps({
  variant: { type: String, default: 'dark' },
  opacity: { type: Number, default: 1 },
  speed: { type: Number, default: 1 }
})

const canvasRef = ref(null)
let ctx = null
let raf = 0
let visible = true
let ro = null
let io = null
let w = 0
let h = 0
let dpr = 1
let start = 0
let lite = false
let lastDraw = 0

const dark = () => props.variant === 'dark'

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  dpr = lite ? 1 : Math.min(2, window.devicePixelRatio || 1)
  w = Math.max(1, rect.width)
  h = Math.max(1, rect.height)
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function draw(time) {
  if (!ctx) return
  const t = time * 0.00006 * props.speed
  ctx.clearRect(0, 0, w, h)

  const rows = Math.max(14, Math.round(h / 34))
  const step = h / rows
  const amp = Math.min(56, h * 0.1)
  const baseStroke = dark() ? 'rgba(125, 211, 252, 0.085)' : 'rgba(15, 23, 42, 0.065)'
  const accentStroke = dark() ? 'rgba(44, 103, 237, 0.22)' : 'rgba(44, 103, 237, 0.13)'

  for (let row = 0; row < rows; row++) {
    const baseY = step * row + step * 0.55
    const phase = row * 0.65 + t * 2.2
    ctx.beginPath()
    const xStep = lite ? 18 : 9
    for (let x = -20; x <= w + 20; x += xStep) {
      const nx = x / Math.max(w, 1)
      const y =
        baseY +
        Math.sin(nx * 7.2 + phase) * amp * 0.55 +
        Math.sin(nx * 3.1 - phase * 0.7 + row * 0.4) * amp * 0.4 +
        Math.cos(nx * 13.5 + phase * 0.55 + row) * amp * 0.12
      if (x === -20) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = row % 7 === 3 ? accentStroke : baseStroke
    ctx.lineWidth = row % 7 === 3 ? 1.25 : 0.9
    ctx.stroke()
  }

  const g = ctx.createRadialGradient(w * 0.65, h * 0.2, 10, w * 0.65, h * 0.2, Math.max(w, h) * 0.65)
  if (dark()) {
    g.addColorStop(0, 'rgba(44, 103, 237, 0.12)')
    g.addColorStop(0.55, 'rgba(16, 185, 129, 0.035)')
    g.addColorStop(1, 'rgba(3, 7, 18, 0)')
  } else {
    g.addColorStop(0, 'rgba(44, 103, 237, 0.07)')
    g.addColorStop(0.55, 'rgba(16, 185, 129, 0.03)')
    g.addColorStop(1, 'rgba(250, 250, 250, 0)')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

function loop(time) {
  raf = requestAnimationFrame(loop)
  if (!visible || document.hidden) return
  // HP: ~30 fps cukup untuk garis yang bergerak pelan
  if (lite && time - lastDraw < 32) return
  lastDraw = time
  if (!start) start = time
  draw(time - start)
}

onMounted(() => {
  lite = isLiteDevice()
  resize()
  ro = new ResizeObserver(resize)
  ro.observe(canvasRef.value)
  io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true
    },
    { rootMargin: '160px' }
  )
  io.observe(canvasRef.value)
  raf = requestAnimationFrame(loop)
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
  io?.disconnect()
})
</script>

<template>
  <div class="relative h-full w-full overflow-hidden" :style="{ opacity }">
    <canvas ref="canvasRef" aria-hidden="true" class="pointer-events-none absolute inset-0 h-full w-full"></canvas>
  </div>
</template>
