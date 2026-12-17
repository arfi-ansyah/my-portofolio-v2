import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import 'lenis/dist/lenis.css'
import './assets/aos.css'
import './assets/site.css'
import './assets/folder.css'
import './assets/custom.css'

// Saat refresh, selalu mulai dari atas (Home), bukan restore posisi scroll terakhir.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createApp(App).use(router).mount('#app')
