import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import 'lenis/dist/lenis.css'
import './assets/aos.css'
import './assets/site.css'
import './assets/folder.css'
import './assets/custom.css'

createApp(App).use(router).mount('#app')
