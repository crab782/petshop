<template>
  <div class="stat-card" :class="{ 'is-clickable': clickable }" @click="handleClick">
    <div class="stat-card-header">
      <span class="stat-card-title">{{ title }}</span>
      <el-tooltip v-if="tip" :content="tip" placement="top">
        <el-icon class="stat-card-tip"><QuestionFilled /></el-icon>
      </el-tooltip>
    </div>
    <div class="stat-card-value">
      <span class="value">{{ formattedValue }}</span>
      <span v-if="unit" class="unit">{{ unit }}</span>
    </div>
    <div v-if="showTrend" class="stat-card-trend" :class="trendClass">
      <el-icon v-if="trendDirection === 'up'"><CaretTop /></el-icon>
      <el-icon v-else-if="trendDirection === 'down'"><CaretBottom /></el-icon>
      <span>{{ trendText }}</span>
    </div>
    <div v-if="subtitle" class="stat-card-subtitle">{{ subtitle }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { QuestionFilled, CaretTop, CaretBottom } from '@element-plus/icons-vue'

interface Props {
  title: string
  value: number | string
  unit?: string
  trendDirection?: 'up' | 'down' | 'flat'
  trendPercentage?: number
  subtitle?: string
  tip?: string
  clickable?: boolean
  formatter?: (value: number | string) => string
}

const props = withDefaults(defineProps<Props>(), {
  trendDirection: 'flat',
  clickable: false
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const showTrend = computed(() => props.trendDirection !== 'flat' && props.trendPercentage !== undefined)

const formattedValue = computed(() => {
  if (props.formatter) {
    return props.formatter(props.value)
  }

  if (typeof props.value === 'number') {
    if (props.value >= 10000) {
      return (props.value / 10000).toFixed(1) + '万'
    }
    return props.value.toLocaleString()
  }

  return props.value
})

const trendClass = computed(() => ({
  'trend-up': props.trendDirection === 'up',
  'trend-down': props.trendDirection === 'down'
}))

const trendText = computed(() => {
  if (props.trendPercentage === undefined) return ''
  return `${props.trendPercentage > 0 ? '+' : ''}${props.trendPercentage}%`
})

function handleClick() {
  if (props.clickable) {
    emit('click')
  }
}
</script>

<style scoped>
.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.stat-card.is-clickable {
  cursor: pointer;
}

.stat-card.is-clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1);
}

.stat-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.stat-card-title {
  font-size: 14px;
  color: #909399;
}

.stat-card-tip {
  color: #c0c4cc;
  cursor: help;
}

.stat-card-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.stat-card-value .value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-card-value .unit {
  font-size: 14px;
  color: #909399;
}

.stat-card-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
}

.stat-card-trend.trend-up {
  color: #67c23a;
}

.stat-card-trend.trend-down {
  color: #f56c6c;
}

.stat-card-subtitle {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
</style>
