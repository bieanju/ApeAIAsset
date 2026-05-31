<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import type { CategoryDistribution } from '@/types'

const props = defineProps<{
  data: CategoryDistribution[]
}>()

const chartContainer = ref<HTMLDivElement>()
const chartInstance = ref<echarts.ECharts>()

const typeConfig: Record<string, { label: string; color: string }> = {
  video: { label: 'AI视频', color: '#8B5CF6' },
  image: { label: 'AI绘图', color: '#EC4899' },
  music: { label: 'AI音乐', color: '#14B8A6' },
  novel: { label: 'AI小说', color: '#F97316' },
}

function getTextColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--color-text-secondary').trim() || '#94A3B8'
}

function initChart() {
  if (!chartContainer.value) return
  if (chartInstance.value) {
    chartInstance.value.dispose()
  }

  const textColor = getTextColor()
  const pieData = props.data.map(d => ({
    name: typeConfig[d.contentType]?.label || d.contentType,
    value: d.count,
    itemStyle: { color: typeConfig[d.contentType]?.color || '#94a3b8' }
  }))

  chartInstance.value = echarts.init(chartContainer.value)
  chartInstance.value.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      textStyle: { color: '#f8fafc', fontSize: 12 }
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: textColor, fontSize: 12 }
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '75%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: 'transparent',
          borderWidth: 3
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          color: textColor,
          fontSize: 12
        },
        emphasis: {
          label: { show: true, fontSize: 16, fontWeight: 'bold' },
          scaleSize: 8
        },
        data: pieData
      }
    ]
  })
}

function handleResize() {
  chartInstance.value?.resize()
}

onMounted(() => {
  nextTick(() => initChart())
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance.value?.dispose()
})

watch(() => props.data, () => {
  nextTick(() => initChart())
}, { deep: true })
</script>

<template>
  <div ref="chartContainer" class="w-full h-[320px]" />
</template>
