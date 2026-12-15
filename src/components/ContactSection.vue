<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  User,
  Mail,
  MessageSquare,
  Send,
  ExternalLink,
  MessageCircle,
  ImagePlus,
  CircleUserRound,
  Loader2,
  X
} from 'lucide-vue-next'
import commentsData from '../data/comments.json'
import { showToast } from '../composables/useToast'

const socials = [
  {
    name: "Let's Connect",
    handle: 'on LinkedIn',
    href: 'https://www.linkedin.com/in/habib-arfi-069041292/',
    img: '/linkedin-logo-linkedin-icon-transparent-free-png.webp',
    imgClass: 'scale-[1.7] group-hover:scale-[1.85]'
  },
  {
    name: 'Instagram',
    handle: '@arfiians_',
    href: 'https://www.instagram.com/arfiians_',
    img: '/Instagram_icon.webp',
    imgClass: 'group-hover:scale-105'
  },
  {
    name: 'GitHub',
    handle: '@arfi-ansyah',
    href: 'https://github.com/arfi-ansyah',
    img: '/github.png',
    imgClass: 'group-hover:scale-105'
  },
  {
    name: 'TikTok',
    handle: '@arfiansyah006',
    href: 'https://www.tiktok.com/@arfiansyah006',
    img: '/tiktok.svg',
    imgClass: 'group-hover:scale-105'
  }
]

const contact = ref({ name: '', email: '', message: '' })
const contactLoading = ref(false)

function submitContact() {
  if (contactLoading.value) return

  const name = contact.value.name.trim()
  const email = contact.value.email.trim()
  const message = contact.value.message.trim()
  if (!name || !email || !message) return

  contactLoading.value = true

  const subject = 'Hubungi dari web portofolio'
  const body = [
    `Nama: ${name}`,
    `Email: ${email}`,
    '',
    'Pesan:',
    message
  ].join('\n')
  const mailto =
    `mailto:arfia5700@gmail.com?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`

  window.location.href = mailto
  contactLoading.value = false
  showToast('Email siap dikirim. Silakan kirim dari aplikasi email kamu.')
}

const savedComments = ref([])
const comments = computed(() => [...savedComments.value, ...commentsData])

const commentName = ref('')
const commentText = ref('')
const avatarPreview = ref('')
const avatarName = ref('')
const commentLoading = ref(false)
const fileInput = ref(null)

function loadSaved() {
  try {
    const raw = localStorage.getItem('Arfiansyah-portfolio-comments')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) savedComments.value = parsed
    }
  } catch {
    savedComments.value = []
  }
}

function pickFile() {
  fileInput.value?.click()
}

function processImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar.'))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Ukuran file maksimal 5MB.'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Gagal memproses gambar.'))
      img.onload = () => {
        const size = 128
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        const ratio = Math.max(size / img.width, size / img.height)
        const w = img.width * ratio
        const h = img.height * ratio
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

async function onFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    avatarPreview.value = await processImage(file)
    avatarName.value = file.name
    showToast('Foto profil siap digunakan.')
  } catch (error) {
    avatarPreview.value = ''
    avatarName.value = ''
    showToast(error.message || 'Gagal memilih foto.', 'error')
  } finally {
    event.target.value = ''
  }
}

function clearAvatar() {
  avatarPreview.value = ''
  avatarName.value = ''
}

function submitComment() {
  if (commentLoading.value) return
  const name = commentName.value.trim()
  const text = commentText.value.trim()
  if (!name || !text) {
    showToast('Nama dan komentar wajib diisi.', 'error')
    return
  }
  commentLoading.value = true
  window.setTimeout(() => {
    savedComments.value = [
      {
        name,
        text,
        time: 'Baru saja',
        avatar: avatarPreview.value || null,
        custom: true
      },
      ...savedComments.value
    ]
    try {
      localStorage.setItem(
        'Arfiansyah-portfolio-comments',
        JSON.stringify(savedComments.value.filter((c) => c.custom))
      )
    } catch {
      showToast('Komentar tampil, tetapi gagal disimpan permanen.', 'error')
    }
    commentName.value = ''
    commentText.value = ''
    clearAvatar()
    commentLoading.value = false
    showToast('Komentar berhasil dikirim!')
  }, 650)
}

onMounted(loadSaved)
</script>

<template>
  <section id="Contact" class="relative z-20 w-full bg-transparent px-[5%] pb-16 pt-10 sm:px-[5%] lg:px-[10%]">
    <div data-aos="fade-up" data-aos-duration="900">
      <div class="mb-6 px-[5%] text-center sm:px-0">
        <h2 class="section-label" style="font-family: var(--font-display); color: rgb(9, 9, 11)">Hubungi Saya</h2>
      </div>

      <div class="flex h-auto items-center justify-center py-6 md:px-0 lg:pr-[3.8%] 2xl:pr-[3.1%]">
        <div class="container grid grid-cols-1 gap-6 px-[1%] sm:gap-8 lg:grid-cols-[36%_64%] 2xl:grid-cols-[35%_65%]">
          <!-- Find Me: kiri -->
          <div class="h-full">
            <div class="soft-card-shadow flex flex-1 flex-col rounded-3xl bg-white p-6 py-8 sm:p-10">
              <div class="flex h-full w-full flex-col justify-between">
                <div>
                  <h3 class="mb-2 text-xl font-bold text-zinc-900" style="font-family: var(--font-display)">Find Me</h3>
                  <div class="flex flex-col divide-y divide-zinc-200/80">
                    <a
                      v-for="social in socials"
                      :key="social.name"
                      :href="social.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="group flex items-center gap-4 px-1 py-3.5 transition-colors duration-200"
                    >
                      <div
                        class="relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden"
                        :class="social.name === 'TikTok' ? 'rounded-lg bg-zinc-900 p-1.5' : ''"
                      >
                        <img
                          :src="social.img"
                          :alt="social.name"
                          loading="lazy"
                          decoding="async"
                          class="h-full w-full object-contain transition-transform duration-300"
                          :class="social.imgClass"
                        />
                      </div>
                      <div class="flex min-w-0 flex-1 flex-col">
                        <span
                          class="text-sm font-bold leading-snug text-zinc-900 transition-colors duration-200 group-hover:text-[#2c67ed]"
                        >
                          {{ social.name }}
                        </span>
                        <span class="truncate text-xs text-zinc-600 transition-colors duration-200 group-hover:text-zinc-900">
                          {{ social.handle }}
                        </span>
                      </div>
                      <ExternalLink
                        class="h-4 w-4 flex-shrink-0 text-zinc-400 transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-[#2c67ed]"
                      />
                    </a>
                  </div>
                </div>

                <div class="mt-5 pt-1">
                  <div class="group relative w-full overflow-hidden rounded-2xl border border-zinc-200/80 shadow-sm">
                    <img
                      src="/fotolast.jpg"
                      alt="Event Activity"
                      class="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Hubungi: kanan -->
          <div class="h-full">
            <div class="soft-card-shadow flex flex-col rounded-3xl bg-white p-6 py-8 sm:p-10">
              <div class="mb-8 flex items-start justify-between">
                <div>
                  <h2 class="mb-3 text-3xl font-bold" style="font-family: var(--font-display); color: rgb(44, 103, 237)">
                    Hubungi
                  </h2>
                  <p class="text-sm leading-relaxed text-zinc-600 sm:text-base">
                    Ada yang mau didiskusikan? Langsung kirim pesan aja ya..!
                  </p>
                </div>
              </div>

              <form class="space-y-5" @submit.prevent="submitContact">
                <div class="group relative">
                  <User class="absolute left-4 top-4 h-5 w-5 text-zinc-500 transition-colors group-focus-within:text-[#2c67ed]" />
                  <input
                    v-model="contact.name"
                    type="text"
                    name="name"
                    placeholder="Nama Anda"
                    class="w-full rounded-xl border border-transparent bg-zinc-100/80 p-4 pl-12 text-zinc-900 placeholder-zinc-500 transition-colors duration-200 focus:border-[#2c67ed] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c67ed]/20 disabled:opacity-50"
                    required
                    :disabled="contactLoading"
                  />
                </div>
                <div class="group relative">
                  <Mail class="absolute left-4 top-4 h-5 w-5 text-zinc-500 transition-colors group-focus-within:text-[#2c67ed]" />
                  <input
                    v-model="contact.email"
                    type="email"
                    name="email"
                    placeholder="Email Anda"
                    class="w-full rounded-xl border border-transparent bg-zinc-100/80 p-4 pl-12 text-zinc-900 placeholder-zinc-500 transition-colors duration-200 focus:border-[#2c67ed] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c67ed]/20 disabled:opacity-50"
                    required
                    :disabled="contactLoading"
                  />
                </div>
                <div class="group relative">
                  <MessageSquare class="absolute left-4 top-4 h-5 w-5 text-zinc-500 transition-colors group-focus-within:text-[#2c67ed]" />
                  <textarea
                    v-model="contact.message"
                    name="message"
                    placeholder="Pesan Anda"
                    class="h-[8.5rem] w-full resize-none rounded-xl border border-transparent bg-zinc-100/80 p-4 pl-12 text-zinc-900 placeholder-zinc-500 transition-colors duration-200 focus:border-[#2c67ed] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c67ed]/20 disabled:opacity-50"
                    required
                    :disabled="contactLoading"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  class="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2c67ed] py-4 font-semibold text-white shadow-sm transition-[transform,background-color] duration-200 hover:scale-[1.01] hover:bg-[#1d4ed8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                  style="font-family: var(--font-display)"
                  :disabled="contactLoading"
                >
                  <Loader2 v-if="contactLoading" class="h-5 w-5 animate-spin" />
                  <Send v-else class="h-5 w-5" />
                  {{ contactLoading ? 'Mengirim...' : 'Kirim Pesan' }}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
