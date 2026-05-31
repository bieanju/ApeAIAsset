<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { MessageSquare, Brain, Image, Video } from 'lucide-vue-next'

const currentOutput = ref<'image' | 'video'>('image')
let intervalId: ReturnType<typeof setInterval>

onMounted(() => {
  intervalId = setInterval(() => {
    currentOutput.value = currentOutput.value === 'image' ? 'video' : 'image'
  }, 2000)
})

onUnmounted(() => {
  clearInterval(intervalId)
})
</script>

<template>
  <div class="header-animation">
    <div class="flow-item">
      <div class="icon-wrapper prompt-icon">
        <MessageSquare class="w-5 h-5" />
      </div>
      <span class="label">提示词</span>
    </div>
    
    <div class="arrow">
      <div class="arrow-line"></div>
      <div class="arrow-head"></div>
    </div>
    
    <div class="flow-item">
      <div class="icon-wrapper ai-icon">
        <Brain class="w-5 h-5" />
        <div class="pulse-ring"></div>
      </div>
      <span class="label">AI处理</span>
    </div>
    
    <div class="arrow">
      <div class="arrow-line"></div>
      <div class="arrow-head"></div>
    </div>
    
    <div class="flow-item">
      <div class="icon-wrapper output-icon">
        <Image v-if="currentOutput === 'image'" class="w-5 h-5" />
        <Video v-else class="w-5 h-5" />
      </div>
      <span class="label">产出</span>
    </div>
  </div>
</template>

<style scoped>
.header-animation {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--color-surface);
  border-radius: 8px;
  margin-top: 12px;
}

.flow-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.icon-wrapper {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  position: relative;
}

.prompt-icon {
  background: linear-gradient(135deg, #6366F1, #8B5CF6);
}

.ai-icon {
  background: linear-gradient(135deg, #EC4899, #F97316);
  animation: aiPulse 2s ease-in-out infinite;
}

.ai-icon .pulse-ring {
  position: absolute;
  inset: -4px;
  border: 2px solid rgba(236, 72, 153, 0.4);
  border-radius: 50%;
  animation: ringPulse 1.5s ease-out infinite;
}

.output-icon {
  background: linear-gradient(135deg, #10B981, #3B82F6);
  transition: transform 0.3s ease;
}

.label {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.arrow-line {
  width: 24px;
  height: 2px;
  background: linear-gradient(90deg, var(--color-primary), var(--color-text-tertiary));
  border-radius: 1px;
  position: relative;
}

.arrow-line::after {
  content: '';
  position: absolute;
  right: -4px;
  top: -3px;
  width: 8px;
  height: 8px;
  border-right: 2px solid var(--color-text-tertiary);
  border-top: 2px solid var(--color-text-tertiary);
  transform: rotate(45deg);
}

.arrow-head {
  width: 0;
  height: 0;
  border-left: 6px solid var(--color-primary);
  border-top: 4px solid transparent;
  border-bottom: 4px solid transparent;
  animation: arrowBounce 1s ease-in-out infinite;
}

@keyframes aiPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

@keyframes ringPulse {
  0% {
    transform: scale(1);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.4);
    opacity: 0;
  }
}

@keyframes arrowBounce {
  0%, 100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(4px);
  }
}
</style>