import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import { routes } from './router'
import './assets/styles/main.css'

const pinia = createPinia()
const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach(async (to, _from) => {
  console.log('[Router Guard] 导航到:', to.name || to.path)

  if (to.name === 'activation') {
    return true
  }

  try {
    const api = (window as any).api
    if (api && api.activation) {
      const result = await api.activation.checkStatus()
      console.log('[Router Guard] 激活状态:', result)
      if (result && result.success && !result.data?.activated) {
        return { name: 'activation' }
      }
    }
  } catch (err: any) {
    console.error('[Router Guard] 检查激活状态失败:', err?.message || err)
  }

  return true
})

const app = createApp(App)
app.use(pinia)
app.use(router)
app.mount('#app')
