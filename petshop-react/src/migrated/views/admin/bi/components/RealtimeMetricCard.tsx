// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/components/RealtimeMetricCard.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { TrendingUp, TrendingDown, Minus } from '@/migration/compat/icons'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { withDefaults, defineProps } from '@/migration/compat'
const title: any = undefined
const autoRefresh: any = undefined
const lastUpdated: any = undefined
const unit: any = undefined
const changeRate: any = undefined



export const RealtimeMetricCard = RealtimeMetricCardPage
export default function RealtimeMetricCardPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<Card className={"vs-bu1cn0 realtime-metric-card transition-all hover:-translate-y-1 hover:shadow-lg"}><CardContent className={"p-4"}><div className={"flex justify-between items-center mb-3"}><span className={"text-sm text-gray-500 font-medium"}>{title}</span>
{autoRefresh && lastUpdated ? (<Badge className={"text-xs"} variant={"outline"}>{formattedUpdateTime.value}</Badge>) : null}</div>
<div className={"mb-3"}><span className={"text-3xl font-bold text-gray-900 leading-none"}>{formattedValue.value}</span>
{unit ? (<span className={"text-sm text-gray-400 ml-1"}>{displayUnit.value}</span>) : null}</div>
<div className={"flex items-center gap-1"}>{changeRate > 0 ? (<TrendingUp className={cn("w-4 h-4", trendColor.value)} />) : ((changeRate < 0 ? (<TrendingDown className={cn("w-4 h-4", trendColor.value)} />) : (<Minus className={"w-4 h-4 text-gray-400"} />)))}
{changeRate < 0 ? (<TrendingDown className={cn("w-4 h-4", trendColor.value)} />) : (<Minus className={"w-4 h-4 text-gray-400"} />)}
null
<span className={cn("text-sm font-medium", trendColor.value)}>{formattedChangeRate.value}</span></div></CardContent></Card>
    ) }
  })
  return __vm.__jsx()
}
