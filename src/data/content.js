export const education = [
  {
    id: 1,
    school: 'STMIK AMIKOM SURAKARTA',
    period: '2021-2025',
    program: 'S1 Informatics Engineering',
    place: 'Faculty of Computer Science',
    badge: 'Bachelor Degree',
    logo: '/amikom.png'
  }
]

export const experience = [
  {
    id: 1,
    company: 'Kelurahan Paras, Cepogo, Boyolali',
    period: 'Februari - Maret 2025',
    role: 'Web Developer Intern',
    place: 'Boyolali',
    badge: 'Internship'
  },
  {
    id: 2,
    company: 'Bengkel Polanharjo',
    period: 'Mei - September 2025',
    role: 'Website Development Project',
    place: 'Klaten',
    badge: 'Project'
  },
  {
    id: 3,
    company: 'Akar Makna',
    period: 'November 2025 - Januari 2026',
    role: 'Front End Developer',
    place: 'Yogyakarta',
    badge: 'Part-time'
  },
  {
    id: 4,
    company: 'PT Berkat Hijau Makmur Abadi',
    period: 'Februari 2026 — Present',
    role: 'Fullstack Developer',
    place: 'Jakarta',
    badge: 'Full-time'
  }
]

const sheetLayout = [
  { slot: -1, depth: 3, jx: '1.11px', jr: '-0.02deg' },
  { slot: -0.33333333333333337, depth: 2, jx: '-3.27px', jr: '-1.07deg' },
  { slot: 0.33333333333333326, depth: 1, jx: '0.09px', jr: '-0.37deg' },
  { slot: 1, depth: 0, jx: '-4.55px', jr: '1.51deg' }
]

const projects = [
  { img: '/uploads/proj-hology.jpg', title: 'Hology 9.0' },
  { img: '/uploads/proj-rujukcepat.png', title: 'RujukCepat Website' },
  { img: '/uploads/proj-risetin.png', title: 'RisetIn' },
  { img: '/uploads/proj-luma.png', title: 'Luma APPS' },
  { img: '/uploads/proj-oceancart.png', title: 'OceanCart' },
  { img: '/uploads/proj-meetra.png', title: 'MEETRA' }
].map((p, i) => ({ ...p, ...sheetLayout[i % 4] }))

const certificates = [
  '/uploads/cert-15-gcloud.webp',
  '/uploads/cert-14-055815.png',
  '/uploads/cert-13-061803.png',
  '/uploads/cert-12-061646.png',
  '/uploads/cert-11-061435.png',
  '/uploads/cert-10-061109.png'
].map((img, i) => ({ img, title: 'Certificate', index: i + 1 }))

const awards = [
  '/uploads/cert-16-prestasi.jpeg',
  '/uploads/cert-8-rauiux.jpg',
  '/uploads/cert-7-finalis.jpg',
  '/uploads/cert-6-bronze.jpg',
  '/uploads/cert-5-favposter.jpg'
].map((img, i) => ({ img, title: 'Award', index: i + 1 }))

export const folders = [
  // {
  //   key: 'projects',
  //   title: 'Projects',
  //   meta: '6',
  //   label: 'Projects',
  //   tone: 'dark',
  //   sheets: projects.slice(0, 4).map((p) => ({ img: p.img, alt: p.title, ...p })),
  //   menu: ['Open folder', 'Explore All Projects']
  // },
  // {
  //   key: 'certificates',
  //   title: 'Certificates',
  //   meta: '6',
  //   label: 'Certificates',
  //   tone: 'dark',
  //   sheets: certificates.slice(0, 4).map((c) => ({ img: c.img, alt: 'Certificate', ...c })),
  //   menu: ['Open folder', 'Explore All Certificates']
  // },
  // {
  //   key: 'awards',
  //   title: 'Awards',
  //   meta: '5',
  //   label: 'Awards',
  //   tone: 'dark',
  //   sheets: awards.slice(0, 4).map((a) => ({ img: a.img, alt: 'Award', ...a })),
  //   menu: ['Open folder', 'Explore All Awards']
  // }
]

export const certificatesData = certificates
export const awardsData = awards
export const galleryImages = [9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => `/uploads/gal-${n}.jpg`)
