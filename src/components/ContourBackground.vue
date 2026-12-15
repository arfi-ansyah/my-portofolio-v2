<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { isLiteDevice } from '../composables/useSectionProgress'

const props = defineProps({
  lineColor: { type: String, default: 'rgba(15, 23, 42, 0.11)' },
  lineWidth: { type: Number, default: 1 },
  cell: { type: Number, default: 14 }, // ukuran grid (px). Makin kecil makin halus tapi makin berat
  radius: { type: Number, default: 190 }, // jangkauan pengaruh kursor (px)
  strength: { type: Number, default: 1.1 }, // kekuatan "tonjolan" di sekitar kursor
  levels: { type: Number, default: 16 }, // jumlah garis kontur
  scrollParallax: { type: Number, default: 0.45 } // seberapa jauh garis bergeser saat scroll (0 = diam)
})

const canvasRef = ref(null)

let ctx = null
let parent = null
let ro = null
let io = null
let raf = 0
let running = false
let visible = true
let reduceMotion = false
let lite = false // HP / layar kecil: grid lebih kasar, 30 fps, tanpa DPR tinggi
let cellSize = 14
let levelCount = 16
let lastDraw = 0

let width = 0
let height = 0
let cols = 0
let rows = 0
let field = new Float32Array(0)

// posisi kursor (target) & posisi yang sudah di-smooth
const mouse = { x: 0, y: 0, active: 0 }
const eased = { x: 0, y: 0, amp: 0 }
let time = 0

// Medan dasar: gabungan gelombang sinus berfrekuensi rendah, hasilnya mirip peta topografi
function base(x, y, t) {
  return (
    Math.sin(x * 0.0042 + 1.3 + t * 0.00006) * Math.cos(y * 0.0051 - t * 0.00005) * 0.55 +
    Math.sin((x + y) * 0.0031 + 2.0) * 0.32 +
    Math.sin(x * 0.0093 - y * 0.0071 + 0.7) * 0.2 +
    Math.cos(y * 0.0123 + x * 0.002 + 4.1) * 0.12
  )
}

function resize() {
  if (!parent || !canvasRef.value) return
  const nextW = Math.max(1, Math.round(parent.clientWidth))
  const nextH = Math.max(1, Math.round(window.innerHeight))
  // Di HP, address bar yang naik-turun saat scroll mengubah innerHeight sedikit-sedikit.
  // Jangan alokasi ulang canvas untuk perubahan kecil seperti itu (penyebab patah-patah).
  if (ctx && nextW === width && Math.abs(nextH - height) < 160) return

  const dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  width = nextW
  height = nextH
  canvasRef.value.width = Math.round(width * dpr)
  canvasRef.value.height = Math.round(height * dpr)
  canvasRef.value.style.width = width + 'px'
  canvasRef.value.style.height = height + 'px'
  ctx = canvasRef.value.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  cols = Math.ceil(width / cellSize) + 1
  rows = Math.ceil(height / cellSize) + 1
  field = new Float32Array(cols * rows)
  kick()
}

function buildField() {
  const c = cellSize
  const sigma2 = 2 * props.radius * props.radius
  const amp = eased.amp * props.strength
  const scrollShift = window.scrollY * props.scrollParallax
  for (let j = 0; j < rows; j++) {
    const y = j * c
    for (let i = 0; i < cols; i++) {
      const x = i * c
      let v = base(x, y + scrollShift, time)
      if (amp > 0.001) {
        const dx = x - eased.x
        const dy = y - eased.y
        v += amp * Math.exp(-(dx * dx + dy * dy) / sigma2)
      }
      field[j * cols + i] = v
    }
  }
}

function drawContours() {
  ctx.clearRect(0, 0, width, height)
  ctx.strokeStyle = props.lineColor
  ctx.lineWidth = props.lineWidth
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  const c = cellSize
  const min = -0.95
  const max = 1.9
  const step = (max - min) / levelCount

  for (let l = 0; l <= levelCount; l++) {
    const L = min + l * step
    ctx.beginPath()
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i] // kiri-atas
        const b = field[j * cols + i + 1] // kanan-atas
        const cc = field[(j + 1) * cols + i + 1] // kanan-bawah
        const d = field[(j + 1) * cols + i] // kiri-bawah
        const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (cc > L ? 2 : 0) | (d > L ? 1 : 0)
        if (idx === 0 || idx === 15) continue

        const x0 = i * c
        const y0 = j * c
        const x1 = x0 + c
        const y1 = y0 + c

        // titik potong di tiap sisi sel (interpolasi linear)
        const tx = x0 + c * ((L - a) / (b - a)) // atas
        const ry = y0 + c * ((L - b) / (cc - b)) // kanan
        const bx = x0 + c * ((L - d) / (cc - d)) // bawah
        const ly = y0 + c * ((L - a) / (d - a)) // kiri

        switch (idx) {
          case 1:
          case 14:
            ctx.moveTo(x0, ly)
            ctx.lineTo(bx, y1)
            break
          case 2:
          case 13:
            ctx.moveTo(bx, y1)
            ctx.lineTo(x1, ry)
            break
          case 3:
          case 12:
            ctx.moveTo(x0, ly)
            ctx.lineTo(x1, ry)
            break
          case 4:
          case 11:
            ctx.moveTo(tx, y0)
            ctx.lineTo(x1, ry)
            break
          case 5:
            ctx.moveTo(tx, y0)
            ctx.lineTo(x1, ry)
            ctx.moveTo(x0, ly)
            ctx.lineTo(bx, y1)
            break
          case 6:
          case 9:
            ctx.moveTo(tx, y0)
            ctx.lineTo(bx, y1)
            break
          case 7:
          case 8:
            ctx.moveTo(tx, y0)
            ctx.lineTo(x0, ly)
            break
          case 10:
            ctx.moveTo(tx, y0)
            ctx.lineTo(x0, ly)
            ctx.moveTo(bx, y1)
            ctx.lineTo(x1, ry)
            break
        }
      }
    }
    ctx.stroke()
  }
}

function frame(now) {
  raf = 0
  if (!ctx || !visible || document.hidden) {
    running = false
    return
  }
  // HP: batasi ~30 fps, mata hampir tidak bisa bedakan untuk garis yang bergerak pelan
  if (lite && now - lastDraw < 32) {
    raf = requestAnimationFrame(frame)
    return
  }
  lastDraw = now
  time = now

  // kursor mengejar target dengan halus
  eased.x += (mouse.x - eased.x) * 0.12
  eased.y += (mouse.y - eased.y) * 0.12
  eased.amp += (mouse.active - eased.amp) * 0.08

  buildField()
  drawContours()

  const settled =
    Math.abs(mouse.x - eased.x) < 0.5 &&
    Math.abs(mouse.y - eased.y) < 0.5 &&
    Math.abs(mouse.active - eased.amp) < 0.004

  // medan dasar bergeser sangat pelan, jadi loop tetap jalan selama section terlihat
  if (reduceMotion && settled) {
    running = false
    return
  }
  raf = requestAnimationFrame(frame)
}

function kick() {
  if (running || !visible) return
  running = true
  raf = requestAnimationFrame(frame)
}

function onMove(e) {
  if (!parent || !canvasRef.value || !visible) return
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height
  if (inside) {
    if (mouse.active < 0.05) {
      // muncul pertama kali: mulai dari posisi kursor, bukan meluncur dari pojok
      eased.x = x
      eased.y = y
    }
    mouse.x = x
    mouse.y = y
    mouse.active = 1
  } else {
    mouse.active = 0
  }
  kick()
}

function onLeave() {
  mouse.active = 0
  kick()
}

onMounted(() => {
  parent = canvasRef.value?.parentElement
  if (!parent) return
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  lite = isLiteDevice()
  cellSize = lite ? Math.max(props.cell, 22) : props.cell
  levelCount = lite ? Math.min(props.levels, 10) : props.levels

  resize()
  ro = new ResizeObserver(resize)
  ro.observe(parent)

  io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) kick()
  })
  io.observe(parent)

  if (!lite) window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', kick, { passive: true })
  document.addEventListener('visibilitychange', kick)
  window.addEventListener('resize', resize)
  document.documentElement.addEventListener('pointerleave', onLeave)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
  io?.disconnect()
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('scroll', kick)
  document.removeEventListener('visibilitychange', kick)
  window.removeEventListener('resize', resize)
  document.documentElement.removeEventListener('pointerleave', onLeave)
})
</script>

<template>
  <canvas ref="canvasRef" class="contour-bg" aria-hidden="true"></canvas>
</template>

<style scoped>
.contour-bg {
  position: sticky;
  top: 0;
  display: block;
  width: 100%;
  height: 100svh;
  margin-bottom: -100svh;
  z-index: 0;
  pointer-events: none;
}
</style>