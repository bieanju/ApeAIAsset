<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import logoSrc from '@/assets/ai/logo.png'
import qrcodeUrl from '@/assets/ai/wxqrcode.jpg'
import { KeyRound, Loader2, CheckCircle2, ShieldCheck, X } from 'lucide-vue-next'

const router = useRouter()
const rawCode = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')
const isSuccess = ref(false)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let animationId = 0

onMounted(() => {
  const api = (window as any).api
  if (api && api.activation) {
    api.activation.checkStatus().then((result: any) => {
      if (result && result.success && result.data?.activated) {
        router.push('/')
      }
    }).catch(() => {})
  }

  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const parent = canvas.parentElement!
  let w = 0
  let h = 0
  const particles: Array<{ x: number; y: number; vx: number; vy: number; r: number; alpha: number }> = []

  const init = () => {
    w = parent.clientWidth
    h = parent.clientHeight
    canvas.width = w
    canvas.height = h
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    particles.length = 0
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.1,
      })
    }
  }

  init()
  const ro = new ResizeObserver(init)
  ro.observe(parent)

  let last = 0

  const tick = (ts: number) => {
    animationId = requestAnimationFrame(tick)
    if (ts - last < 50) return
    last = ts

    ctx.clearRect(0, 0, w, h)

    for (const p of particles) {
      p.x += p.vx
      p.y += p.vy

      if (p.x < 0) p.x = w
      if (p.x > w) p.x = 0
      if (p.y < 0) p.y = h
      if (p.y > h) p.y = 0

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`
      ctx.fill()
    }

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x
        const dy = particles[i].y - particles[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 120) {
          ctx.beginPath()
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(particles[j].x, particles[j].y)
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 120)})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }
    }
  }

  animationId = requestAnimationFrame(tick)

  onUnmounted(() => {
    cancelAnimationFrame(animationId)
    ro.disconnect()
  })
})

function handleInput(e: Event) {
  const target = e.target as HTMLInputElement
  const cleaned = target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 12)
  rawCode.value = cleaned
  target.value = cleaned
  errorMessage.value = ''
}

function clearCode() {
  rawCode.value = ''
  if (inputRef.value) {
    inputRef.value.value = ''
    inputRef.value.focus()
  }
  errorMessage.value = ''
}

const formattedChunks = computed(() => {
  const chunks: string[] = []
  for (let i = 0; i < rawCode.value.length; i += 4) {
    chunks.push(rawCode.value.slice(i, i + 4))
  }
  while (chunks.length < 3) {
    chunks.push('')
  }
  return chunks
})

const displayCode = computed(() => {
  if (!rawCode.value) return ''
  return 'APE-' + formattedChunks.value.filter(c => c).join('-')
})

const isCodeComplete = computed(() => {
  return rawCode.value.length >= 12
})

async function handleActivate() {
  if (!isCodeComplete.value || isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''

  try {
    const api = (window as any).api
    if (!api || !api.activation) {
      throw new Error('系统未初始化完成')
    }

    const result = await api.activation.verifyCode(displayCode.value)

    if (result && result.success && result.data?.success) {
      isSuccess.value = true
      setTimeout(() => {
        router.push('/')
      }, 1500)
    } else if (result && !result.success) {
      errorMessage.value = result.error?.message || '激活失败，请重试'
    }
  } catch (error: any) {
    const message = error?.error?.message || error?.message || error || '激活失败，请重试'
    errorMessage.value = message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 bg-[#0F172A] flex items-center justify-center overflow-hidden">
    <canvas ref="canvasRef" class="absolute inset-0 pointer-events-none z-0" />

    <div class="relative z-10 w-full max-w-md mx-auto px-6 pt-10">
      <div v-if="isSuccess" class="animate-fade-in text-center space-y-6">
        <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/10">
          <CheckCircle2 class="w-10 h-10 text-green-400" />
        </div>
        <h2 class="text-2xl font-bold text-white">激活成功</h2>
        <p class="text-slate-400">正在进入系统...</p>
      </div>

      <div v-else class="space-y-8 animate-fade-in">
        <div class="text-center space-y-3">
          <div class="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <img :src="logoSrc" alt="猿人AI" class="w-14 h-14 rounded-xl object-contain" />
          </div>
          <h1 class="text-2xl font-bold text-white tracking-tight">AI资产管理系统</h1>
          <p class="text-sm text-slate-500">所有数据均保存在本地，不会上传到服务器，请放心使用！</p>
        </div>

        <div class="bg-[#111122]/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
          <div class="flex flex-col items-center">
            <div class="w-40 h-40 rounded-xl bg-white p-2 shadow-lg mb-3 ring-1 ring-slate-200">
              <img :src="qrcodeUrl" alt="公众号二维码" class="w-full h-full object-contain" />
            </div>
            <p class="text-xs text-slate-500 text-center leading-relaxed">
              扫码关注公众号<br />
              回复「<span class="text-indigo-400 font-medium">激活码</span>」获取
            </p>
          </div>

          <div class="relative">
            <div
              class="flex items-center justify-center gap-1 font-mono text-xl tracking-wider select-none cursor-text"
              :class="rawCode ? 'text-white' : 'text-slate-600'"
              @click="inputRef?.focus()"
            >
              <span class="text-indigo-400">APE</span>
              <span class="text-slate-600">-</span>
              <template v-for="i in 3" :key="i">
                <span
                  :class="formattedChunks[i - 1] ? 'text-white' : 'text-slate-600'"
                >
                  {{ formattedChunks[i - 1] || '____' }}
                </span>
                <span v-if="i < 3" class="text-slate-600">-</span>
              </template>
              <span v-if="rawCode && rawCode.length < 12" class="w-0.5 h-5 bg-indigo-400 animate-pulse ml-1" />
            </div>

            <button
              v-if="rawCode"
              class="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-700/50 flex items-center justify-center hover:bg-slate-600 transition-colors"
              @click.stop="clearCode"
            >
              <X class="w-3 h-3 text-slate-400" />
            </button>

            <input
              ref="inputRef"
              type="text"
              class="absolute inset-0 opacity-0 cursor-text w-full"
              maxlength="12"
              autocomplete="off"
              @input="handleInput"
            />
          </div>

          <div v-if="errorMessage" class="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
            <ShieldCheck class="w-4 h-4 text-red-400 shrink-0" />
            <p class="text-xs text-red-400">{{ errorMessage }}</p>
          </div>

          <button
            class="relative w-full h-11 rounded-xl font-medium text-sm transition-all duration-300 overflow-hidden group"
            :class="
              isCodeComplete && !isLoading
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:scale-[0.98]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            "
            :disabled="!isCodeComplete || isLoading"
            @click="handleActivate"
          >
            <span v-if="isLoading" class="flex items-center justify-center gap-2">
              <Loader2 class="w-4 h-4 animate-spin" />
              验证中...
            </span>
            <span v-else class="flex items-center justify-center gap-2">
              <KeyRound class="w-4 h-4" />
              立即激活
            </span>
            <div
              v-if="isCodeComplete && !isLoading"
              class="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"
            />
          </button>
        </div>

        <p class="text-center text-xs text-slate-600">
          &copy; 2026 猿人AI · AI资产管理系统
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fade-in 400ms ease-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>