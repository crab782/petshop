<script setup lang="ts">
import { computed } from 'vue'
import { TrendingUp, TrendingDown, Minus } from 'lucide-vue-next'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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
  if (props.changeRate > 0) return 'text-green-600'
  if (props.changeRate < 0) return 'text-red-600'
  return 'text-gray-500'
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
  <Card class="realtime-metric-card transition-all hover:-translate-y-1 hover:shadow-lg">
    <CardContent class="p-4">
      <div class="flex justify-between items-center mb-3">
        <span class="text-sm text-gray-500 font-medium">{{ title }}</span>
        <Badge
          v-if="autoRefresh && lastUpdated"
          variant="outline"
          class="text-xs"
        >
          {{ formattedUpdateTime }}
        </Badge>
      </div>
      
      <div class="mb-3">
        <span class="text-3xl font-bold text-gray-900 leading-none">{{ formattedValue }}</span>
        <span v-if="unit" class="text-sm text-gray-400 ml-1">{{ displayUnit }}</span>
      </div>
      
      <div class="flex items-center gap-1">
        <TrendingUp v-if="changeRate > 0" class="w-4 h-4" :class="trendColor" />
        <TrendingDown v-else-if="changeRate < 0" class="w-4 h-4" :class="trendColor" />
        <Minus v-else class="w-4 h-4 text-gray-400" />
        <span class="text-sm font-medium" :class="trendColor">
          {{ formattedChangeRate }}
        </span>
      </div>
    </CardContent>
  </Card>
</template>
