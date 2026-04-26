import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import 'vant/lib/index.css'
import Lazyload from 'vant/lazyload'

const app = createApp(App)

app.use(router)
app.use(Lazyload)

app.mount('#app')