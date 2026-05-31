<script setup lang="ts">
import { Mail, Heart, Coffee } from 'lucide-vue-next'
import logoSrc from '@/assets/ai/logo.png'
import qrcodeUrl from '@/assets/ai/wxqrcode.jpg'
import myWechatSrc from '@/assets/ai/mywechat.jpg'
import alipaySrc from '@/assets/ai/juanzeng/alipay.jpg'
import wxpaySrc from '@/assets/ai/juanzeng/wxpay.jpg'
import { onMounted, onUnmounted, ref } from 'vue'

const version = 'v1.0.0'
const canvasRef = ref<HTMLCanvasElement | null>(null)
const showDonate = ref(false)
let animationId = 0

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const parent = canvas.parentElement!
  const FONT = 14
  let w = 0, h = 0, cols = 0
  let drops: { y: number; speed: number }[] = []

  const init = () => {
    w = Math.min(parent.clientWidth, parent.offsetWidth)
    h = parent.offsetHeight
    canvas.width = w
    canvas.height = h
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    cols = Math.floor(w / FONT)
    drops = Array.from({ length: cols }, () => ({
      y: Math.random() * -50,
      speed: 0.2 + Math.random() * 0.4
    }))
  }

  init()
  const ro = new ResizeObserver(init)
  ro.observe(parent)

  let last = 0

  const tick = (ts: number) => {
    animationId = requestAnimationFrame(tick)
    if (ts - last < 66) return
    last = ts

    ctx.clearRect(0, 0, w, h)
    ctx.font = `bold ${FONT}px "Courier New", monospace`

    for (let i = 0; i < cols; i++) {
      const d = drops[i]
      const x = i * FONT
      const py = d.y * FONT

      ctx.fillStyle = 'rgba(0, 230, 118, 0.35)'
      ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, py)

      for (let t = 1; t <= 8; t++) {
        const ty = py - t * FONT
        if (ty < 0) break
        const a = 0.2 - t * 0.025
        if (a <= 0) break
        ctx.fillStyle = `rgba(0, 230, 118, ${a})`
        ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, ty)
      }

      d.y += d.speed
      if (py > h + FONT * 10) {
        d.y = Math.random() * -30
        d.speed = 0.2 + Math.random() * 0.4
      }
    }
  }

  animationId = requestAnimationFrame(tick)

  onUnmounted(() => {
    cancelAnimationFrame(animationId)
    ro.disconnect()
  })
})
</script>

<template>
  <div class="h-full overflow-y-auto overflow-x-hidden p-6 relative">
    <canvas ref="canvasRef" class="absolute inset-0 pointer-events-none z-0" style="width: 100%; height: 100%;" />
    <div class="max-w-6xl mx-auto space-y-8 relative z-10 w-full">
      <div class="text-center py-8">
        <div class="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-blue-600 mb-4 shadow-lg">
          <img :src="logoSrc" alt="猿人AI" class="w-14 h-14 rounded-xl object-contain" />
        </div>
        <h1 class="text-3xl font-bold text-[var(--color-text-primary)] mb-2">AI资产管理系统</h1>
        <p class="text-[var(--color-text-secondary)]">让AI创作更简单，希望它能成为你的创作外脑，让AI伙伴真正为你所用。</p>
        <span class="inline-block mt-2 px-3 py-1 text-xs font-medium text-[var(--color-primary)] bg-[var(--color-primary-light)] rounded-full">
          {{ version }}
        </span>
      </div>

      <!-- <div class="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden">
        <div class="px-6 py-4 border-b border-[var(--color-border)]">
          <h2 class="text-lg font-semibold text-[var(--color-text-primary)]">软件展示</h2>
        </div>
        <div class="p-4">
          <div class="aspect-video rounded-lg overflow-hidden bg-[var(--color-bg)]">
            <img :src="showcaseImage" alt="软件展示" class="w-full h-full object-cover" />
          </div>
        </div>
      </div> -->

      <div class="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
        <h2 class="text-lg font-semibold text-[var(--color-text-primary)] mb-4">关于我</h2>
        <div class="space-y-3 text-[var(--color-text-secondary)] leading-relaxed">
          <p>
            程序员 ｜ AIGC创作者
            🌇 白天和Bug过招，晚上与AI共舞 ⌨️
            专注分享内容创作心得与一线实战经验，欢迎关注 🥰
          </p>
          <p>
            我相信，AI正在重塑内容创作的底层逻辑。为此，我打造了 AI资产管理系统——一套完整的工具链，帮你高效管理提示词、模板、生成结果等核心AI资产。
          </p>
          <p>
            无论你是独立创作者还是团队协作，我都希望它能帮你释放创造力，让AI成为你最得力的创作伙伴。
          </p>
        </div>
      </div>

      <div class="flex justify-center">
        <button
          @click="showDonate = true"
          class="group flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <Coffee class="w-5 h-5 group-hover:animate-bounce" />
          <span>请我喝杯咖啡</span>
          <Heart class="w-4 h-4" />
        </button>
      </div>

      <Teleport to="body">
        <Transition name="overlay">
          <div v-if="showDonate" class="fixed inset-0 z-[9999] flex items-center justify-center" @click.self="showDonate = false">
            <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showDonate = false" />
            <div class="relative bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-2xl max-w-3xl w-full mx-4 p-10 animate-in">
              <button
                @click="showDonate = false"
                class="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg)] transition-colors text-xl"
              >
                ✕
              </button>

              <div class="text-center mb-8">
                <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 mb-4">
                  <Coffee class="w-8 h-8 text-white" />
                </div>
                <h3 class="text-2xl font-bold text-[var(--color-text-primary)] mb-3">支持开发者</h3>
                <p class="text-[var(--color-text-secondary)] text-base leading-relaxed">
                  如果觉得软件用的不错，可以请我喝杯咖啡<br />开源不易，感谢 ☕
                </p>
              </div>

              <div class="grid grid-cols-2 gap-8">
                <div class="flex flex-col items-center">
                  <div class="w-64 h-64 rounded-xl bg-white p-3 shadow-md mb-3">
                    <img :src="alipaySrc" alt="支付宝" class="w-full h-full object-contain" />
                  </div>
                  <span class="text-base font-medium text-[var(--color-text-secondary)]">支付宝</span>
                </div>
                <div class="flex flex-col items-center">
                  <div class="w-64 h-64 rounded-xl bg-white p-3 shadow-md mb-3">
                    <img :src="wxpaySrc" alt="微信" class="w-full h-full object-contain" />
                  </div>
                  <span class="text-base font-medium text-[var(--color-text-secondary)]">微信</span>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
          <h2 class="text-lg font-semibold text-[var(--color-text-primary)] mb-4">关注公众号</h2>
          <div class="flex flex-col items-center">
            <div class="w-48 h-48 rounded-xl bg-white p-2 shadow-md mb-3">
              <img :src="qrcodeUrl" alt="公众号二维码" class="w-full h-full object-contain" />
            </div>
            <p class="text-sm text-[var(--color-text-secondary)] text-center">
              扫码关注公众号<br />获取更多AI创作技巧
            </p>
          </div>
        </div>

        <div class="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
          <h2 class="text-lg font-semibold text-[var(--color-text-primary)] mb-4">联系我</h2>
          <div class="space-y-4 items-center flex flex-col">
            <div class="w-48 h-48 rounded-xl bg-white p-2 shadow-md mb-3">
              <img :src="myWechatSrc" alt="公众号二维码" class="w-full h-full object-contain" />
            </div>
            <p class="text-sm text-[var(--color-text-secondary)] text-center">
              定制软件开发、定制agent开发，如有需要，可以加我微信
            </p>
            <a href="mailto:rockapeai2026@gmail.com" class="flex items-center gap-3 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors">
              <Mail class="w-5 h-5" />
              <span>rockapeai2026@gmail.com</span>
            </a>            
          </div>        
        </div>
      </div>

      <div class="text-center py-6 text-sm text-[var(--color-text-tertiary)]">
        <p class="flex items-center justify-center gap-1">
          Made with <Heart class="w-4 h-4 text-red-500" /> by 猿人AI
        </p>
        <p class="mt-1">Copyright 2026 猿人AI. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.3s ease;
}
.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}

.animate-in {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>