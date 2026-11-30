import { createApp } from 'vue'
import 'wash-ui/style.css'
import { createUi } from 'wash-ui'
import App from './App.vue'
import { createDocsRouter } from './router.js'

const app = createApp(App)
const router = createDocsRouter()

app.use(createUi({ theme: 'auto' }))
app.use(router)

// ! 必须挂载到 body，禁止改回 #app（用户明确要求）
router.isReady().then(() => app.mount('body'))

// 生产环境注册离线缓存；开发环境不注册，避免干扰 HMR
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const register = () => {
        navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => {
            console.warn('Service worker 注册失败', error)
        })
    }

    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register, { once: true })
}
