// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/charts/StatCard.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { HelpCircle, TrendingUp, TrendingDown } from '@/migration/compat/icons'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const clickable: any = undefined
const title: any = undefined
const tip: any = undefined
const unit: any = undefined
const trendDirection: any = undefined
const subtitle: any = undefined



export const StatCard = StatCardPage
export default function StatCardPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<Card onClick={handleClick} className={cn("vs-z9rmro", cn(
      'transition-all duration-300',
      clickable && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg'
    ))}><CardContent className={"p-5"}><div className={"flex items-center justify-between mb-3"}><span className={"text-sm text-muted-foreground"}>{title}</span>
{tip ? (<div className={"relative group"}><HelpCircle className={"h-4 w-4 text-muted-foreground/50 cursor-help"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-gray-900 text-white rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"}>{tip}</div></div>) : null}</div>
<div className={"flex items-baseline gap-1"}><span className={"text-2xl font-semibold text-foreground"}>{formattedValue.value}</span>
{unit ? (<span className={"text-sm text-muted-foreground"}>{unit}</span>) : null}</div>
{showTrend.value ? (<div className={cn("", cn(
          'flex items-center gap-1 mt-2 text-xs',
          trendDirection === 'up' ? 'text-green-600' : 'text-red-500'
        ))}>{trendDirection === 'up' ? (<TrendingUp className={"h-3 w-3"} />) : ((trendDirection === 'down' ? (<TrendingDown className={"h-3 w-3"} />) : null))}
{trendDirection === 'down' ? (<TrendingDown className={"h-3 w-3"} />) : null}
<span >{trendText.value}</span></div>) : null}
{subtitle ? (<div className={"mt-2 text-xs text-muted-foreground"}>{subtitle}</div>) : null}</CardContent></Card>
    ) }
  })
  return __vm.__jsx()
}
