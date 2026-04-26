<script setup lang="ts">
import { computed } from 'vue'
import { ElCard, ElTag, ElIcon } from 'element-plus'
import { TrendCharts } from '@element-plus/icons-vue'

interface Props {
  title: string
  value: string | number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  changeRate?: number
  autoRefresh?: boolean
  lastUpdated?: Date
}

const props = withDefaults(defineProps<Props>(), {
  unit: '',
  trend: 'stable',
  changeRate: 0,
  autoRefresh: false,
  lastUpdated: undefined
})

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString()
  }
  return props.value
})

const formattedChangeRate = computed(() => {
  const rate = (props.changeRate * 100).toFixed(2)
  return props.changeRate >= 0 ? `+${rate}%` : `${rate}%`
})

const trendColor = computed(() => {
  if (props.changeRate > 0) return '#67C23A'
  if (props.changeRate < 0) return '#F56C6C'
  return '#909399'
})

const trendIconRotation = computed(() => {
  if (props.trend === 'down') return 'rotate(180deg)'
  return 'rotate(0deg)'
})

const displayUnit = computed(() => {
  return props.unit ? ` ${props.unit}` : ''
})

const formattedUpdateTime = computed(() => {
  if (!props.lastUpdated) return ''
  return new Date(props.lastUpdated).toLocaleTimeString()
})
</script>

<template>
  <ElCard class="realtime-metric-card" shadow="hover">
    <div class="metric-content">
      <div class="metric-header">
        <span class="metric-title">{{ title }}</span>
        <ElTag
          v-if="autoRefresh && lastUpdated"
          type="success"
          size="small"
          effect="plain"
        >
          {{ formattedUpdateTime }}
        </ElTag>
      </div>
      
      <div class="metric-value">
        <span class="value-number">{{ formattedValue }}</span>
        <span v-if="unit" class="value-unit">{{ displayUnit }}</span>
      </div>
      
      <div class="metric-footer">
        <div
          class="trend-indicator"
          :style="{ color: trendColor }"
        >
          <ElIcon :style="{ transform: trendIconRotation, transition: 'transform 0.3s' }">
            <TrendCharts />
          </ElIcon>
          <span class="trend-text">{{ formattedChangeRate }}</span>
        </div>
      </div>
    </div>
  </ElCard>
</template>

<style scoped>
.realtime-metric-card {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.realtime-metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.metric-content {
  padding: 16px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.metric-title {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.metric-value {
  margin-bottom: 12px;
}

.value-number {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.value-unit {
  font-size: 14px;
  color: #909399;
  margin-left: 4px;
}

.metric-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.trend-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
}

.trend-text {
  line-height: 1;
}
</style>
