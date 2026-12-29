import * as React from 'react'
import { HelpCircle, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '../ui/Card'

export interface ChartStatCardProps {
  title: string
  value: number | string
  unit?: string
  trendDirection?: 'up' | 'down' | 'flat'
  trendPercentage?: number
  subtitle?: string
  tip?: string
  clickable?: boolean
  formatter?: (value: number | string) => string
  onClick?: () => void
}

/** 对应 Vue charts/StatCard.vue */
export function StatCard({
  title,
  value,
  unit,
  trendDirection = 'flat',
  trendPercentage,
  subtitle,
  tip,
  clickable = false,
  formatter,
  onClick,
}: ChartStatCardProps) {
  const showTrend = trendDirection !== 'flat' && trendPercentage !== undefined
  const formattedValue = React.useMemo(() => {
    if (formatter) return formatter(value)
    if (typeof value === 'number') {
      return value >= 10000 ? `${(value / 10000).toFixed(1)}万` : value.toLocaleString()
    }
    return value
  }, [formatter, value])
  const trendText = trendPercentage === undefined
    ? ''
    : `${trendPercentage > 0 ? '+' : ''}${trendPercentage}%`

  return (
    <Card
      className={cn('transition-all duration-300', clickable && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg')}
      onClick={() => { if (clickable) onClick?.() }}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-muted-foreground">{title}</span>
          {tip && (
            <div className="relative group">
              <HelpCircle className="h-4 w-4 text-muted-foreground/50 cursor-help" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-gray-900 text-white rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {tip}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-semibold text-foreground">{formattedValue}</span>
          {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
        </div>

        {showTrend && (
          <div className={cn(
            'flex items-center gap-1 mt-2 text-xs',
            trendDirection === 'up' ? 'text-green-600' : 'text-red-500'
          )}>
            {trendDirection === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>{trendText}</span>
          </div>
        )}

        {subtitle && <div className="mt-2 text-xs text-muted-foreground">{subtitle}</div>}
      </CardContent>
    </Card>
  )
}
