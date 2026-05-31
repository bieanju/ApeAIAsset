<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import type { AggregatedTrendData } from '@/types'

const props = defineProps<{
  data: AggregatedTrendData[]
}>()

const emit = defineEmits<{
  (e: 'change-interval', interval: string): void
}>()

const chartContainer = ref<HTMLDivElement>()
const chartInstance = ref<echarts.ECharts>()
const activeInterval = ref<'day' | 'month' | 'year'>('day')

const intervals = [
  { key: 'day', label: '日' },
  { key: 'month', label: '月' },
  { key: 'year', label: '年' },
] as const

function getTextColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--color-text-secondary').trim() || '#94A3B8'
}

function getBorderColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--color-border').trim() || '#334155'
}

function getPrimaryColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#6366F1'
}

function initChart() {
  if (!chartContainer.value) return
  if (chartInstance.value) {
    chartInstance.value.dispose()
  }

  const textColor = getTextColor()
  const borderColor = getBorderColor()

  chartInstance.value = echarts.init(chartContainer.value)
  chartInstance.value.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      textStyle: { color: '#f8fafc', fontSize: 12 },
      appendToBody: true,
      formatter: (params: any[]) => {
        const period = params[0].axisValue || params[0].name
        let html = `<div style="font-weight:600;margin-bottom:4px">${period}</div>`
        params.forEach((p: any) => {
          html += `<div style="display:flex;align-items:center;gap:6px;margin:2px 0">
            <span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${p.color}"></span>
            <span>${p.seriesName}：<b>${p.value}</b></span>
          </div>`
        })
        return html
      }
    },
    legend: {
      data: ['提示词', '资产总数', '图片', '视频'],
      bottom: 0,
      textStyle: { color: textColor, fontSize: 12 }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '12%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: props.data.map(d => d.period),
      axisLine: { lineStyle: { color: borderColor } },
      axisTick: { show: false },
      axisLabel: { color: textColor, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: borderColor, type: 'dashed' } },
      axisLabel: { color: textColor, fontSize: 11 }
    },
    series: [
      {
        name: '提示词',
        type: 'bar',
        data: props.data.map(d => d.promptCount),
        itemStyle: { color: getPrimaryColor(), borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 32
      },
      {
        name: '资产总数',
        type: 'bar',
        data: props.data.map(d => d.assetCount),
        itemStyle: { color: '#10B981', borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 32
      },
      {
        name: '图片',
        type: 'bar',
        data: props.data.map(d => d.imageCount),
        itemStyle: { color: '#EC4899', borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 32
      },
      {
        name: '视频',
        type: 'bar',
        data: props.data.map(d => d.videoCount),
        itemStyle: { color: '#8B5CF6', borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 32
      }
    ]
  })
}

function handleResize() {
  chartInstance.value?.resize()
}

function switchInterval(key: 'day' | 'month' | 'year') {
  activeInterval.value = key
  emit('change-interval', key)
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
  <div>
    <div class="flex items-center gap-1 mb-3">
      <button
        v-for="item in intervals"
        :key="item.key"
        class="px-3 py-1 text-xs rounded-md font-medium transition-colors"
        :class="activeInterval === item.key
          ? 'bg-[var(--color-primary)] text-white'
          : 'bg-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-text-tertiary)]'"
        @click="switchInterval(item.key)"
      >
        {{ item.label }}
      </button>
    </div>
    <div ref="chartContainer" class="w-full h-[320px]" />
  </div>
</template>
