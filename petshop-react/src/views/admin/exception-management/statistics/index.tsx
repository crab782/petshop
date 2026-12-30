import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Search,
  RefreshCw,
  AlertTriangle,
  Clock,
  Loader2,
  CheckCircle,
  TrendingUp,
  Hourglass,
  AlertCircle,
  PieChart,
  BarChart3,
} from 'lucide-react'
import { getExceptionStatistics, type ExceptionStatistics } from '@/api/admin/exception-management'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { toDateStart, toDateEnd, exceptionLevelLabel, exceptionTypeLabel } from '../shared'

const defaultRange = () => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 30)
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  }
}

export default function ExceptionStatisticsPage() {
  const [loading, setLoading] = useState(false)
  const [statistics, setStatistics] = useState<ExceptionStatistics | null>(null)
  const [startDate, setStartDate] = useState(() => defaultRange().startDate)
  const [endDate, setEndDate] = useState(() => defaultRange().endDate)
  const [tick, setTick] = useState(0)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getExceptionStatistics({
        startTime: toDateStart(startDate),
        endTime: toDateEnd(endDate),
      })
      setStatistics((res ?? null) as ExceptionStatistics | null)
    } catch {
      toast.error('获取统计数据失败')
      setStatistics(null)
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const stats = statistics ?? {}
  const statCards = [
    { title: '异常总数', value: Number(stats.totalCount ?? 0), suffix: '个', icon: AlertTriangle, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    { title: '待处理', value: Number(stats.pendingCount ?? 0), suffix: '个', icon: Clock, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { title: '处理中', value: Number(stats.processingCount ?? 0), suffix: '个', icon: Loader2, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    { title: '已解决', value: Number(stats.resolvedCount ?? 0), suffix: '个', icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-100' },
    { title: '解决率', value: Number(stats.resolutionRate ?? 0), suffix: '%', icon: TrendingUp, color: 'text-gray-600', bgColor: 'bg-gray-100' },
    { title: '平均解决时长', value: Number(stats.avgResolutionTime ?? 0), suffix: '小时', icon: Hourglass, color: 'text-red-600', bgColor: 'bg-red-100' },
  ]

  const extraCards = [
    { title: '已关闭', value: Number(stats.closedCount ?? 0) },
    { title: '已升级', value: Number(stats.escalatedCount ?? 0) },
    { title: '已超时', value: Number(stats.overdueCount ?? 0) },
  ]

  const byLevel = stats.byLevel ?? []
  const byType = stats.byType ?? []
  const byBusinessType = stats.byBusinessType ?? []

  const levelMax = Math.max(1, ...byLevel.map((item) => Number(item.count ?? 0)))
  const typeMax = Math.max(1, ...byType.map((item) => Number(item.count ?? 0)))
  const businessMax = Math.max(1, ...byBusinessType.map((item) => Number(item.count ?? 0)))

  return (
    <div className="exception-statistics-page space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">数据筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-2">
              <Label>开始日期</Label>
              <Input
                className="w-[180px]"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>结束日期</Label>
              <Input
                className="w-[180px]"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setTick((t) => t + 1)}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const range = defaultRange()
                  setStartDate(range.startDate)
                  setEndDate(range.endDate)
                  setTick((t) => t + 1)
                }}
              >
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="relative">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/50">
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> 加载中...
            </span>
          </div>
        )}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {statCards.map((card) => {
              const Icon = card.icon
              return (
                <Card key={card.title}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className={`rounded-full p-3 ${card.bgColor}`}>
                        <Icon className={`h-6 w-6 ${card.color}`} />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">{card.title}</div>
                        <div className="text-2xl font-bold">
                          {card.value}
                          <span className="ml-1 text-sm font-normal text-muted-foreground">{card.suffix}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {extraCards.map((card) => (
              <Card key={card.title}>
                <CardContent className="pt-6">
                  <div className="text-sm text-muted-foreground">{card.title}</div>
                  <div className="mt-1 text-2xl font-bold">{card.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                <AlertCircle className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">异常级别分布</CardTitle>
              </CardHeader>
              <CardContent>
                {byLevel.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">暂无数据</div>
                ) : (
                  <div className="space-y-4">
                    {byLevel.map((item) => (
                      <div key={item.level} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{item.levelName || exceptionLevelLabel(item.level)}</span>
                          <span className="text-muted-foreground">{item.count} 个</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary"
                            style={{ width: `${(Number(item.count ?? 0) / levelMax) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                <PieChart className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">异常类型分布</CardTitle>
              </CardHeader>
              <CardContent>
                {byType.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">暂无数据</div>
                ) : (
                  <div className="space-y-4">
                    {byType.map((item) => (
                      <div key={item.type} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{item.typeName || exceptionTypeLabel(item.type)}</span>
                          <span className="text-muted-foreground">{item.count} 个</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-blue-500"
                            style={{ width: `${(Number(item.count ?? 0) / typeMax) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 space-y-0">
              <BarChart3 className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">异常业务类型分布</CardTitle>
            </CardHeader>
            <CardContent>
              {byBusinessType.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">暂无数据</div>
              ) : (
                <div className="space-y-4">
                  {byBusinessType.map((item) => (
                    <div key={item.businessType} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{item.businessType || '未知'}</span>
                        <span className="text-muted-foreground">{item.count} 个</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{ width: `${(Number(item.count ?? 0) / businessMax) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
