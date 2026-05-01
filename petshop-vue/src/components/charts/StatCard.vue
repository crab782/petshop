<script setup lang="ts">
import { computed } from 'vue'
import { HelpCircle, TrendingUp, TrendingDown } from 'lucide-vue-next'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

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

<template>
  <Card 
    :class="cn(
      'transition-all duration-300',
      clickable && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg'
    )"
    @click="handleClick"
  >
    <CardContent class="p-5">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm text-muted-foreground">{{ title }}</span>
        <div v-if="tip" class="relative group">
          <HelpCircle class="h-4 w-4 text-muted-foreground/50 cursor-help" />
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-gray-900 text-white rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {{ tip }}
          </div>
        </div>
      </div>
      
      <div class="flex items-baseline gap-1">
        <span class="text-2xl font-semibold text-foreground">{{ formattedValue }}</span>
        <span v-if="unit" class="text-sm text-muted-foreground">{{ unit }}</span>
      </div>
      
      <div 
        v-if="showTrend" 
        :class="cn(
          'flex items-center gap-1 mt-2 text-xs',
          trendDirection === 'up' ? 'text-green-600' : 'text-red-500'
        )"
      >
        <TrendingUp v-if="trendDirection === 'up'" class="h-3 w-3" />
        <TrendingDown v-else-if="trendDirection === 'down'" class="h-3 w-3" />
        <span>{{ trendText }}</span>
      </div>
      
      <div v-if="subtitle" class="mt-2 text-xs text-muted-foreground">
        {{ subtitle }}
      </div>
    </CardContent>
  </Card>
</template>
