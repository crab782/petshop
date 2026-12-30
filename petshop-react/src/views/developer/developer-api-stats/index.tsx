import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Activity, AlertTriangle, CheckCircle2, Clock, Loader2, RefreshCw, Timer } from 'lucide-react'
import {
  getDeveloperApiStats,
  getDeveloperApplications,
  resolveDeveloperId,
  type DeveloperApiStats,
  type DeveloperApplication,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

interface TrendItem {
  date: string
  calls: number
  successRate: number
  avgResponseTime: number
}

const formatDateInput = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseTrend = (raw?: string): TrendItem[] => {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => {
        const record = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
        return {
          date: String(record.date ?? '-'),
          calls: Number(record.calls ?? 0),
          successRate: Number(record.successRate ?? 0),
          avgResponseTime: Number(record.avgResponseTime ?? 0),
        }
      })
      .filter((item) => item.date !== '-')
  } catch {
    return []
  }
}

export function DeveloperApiStats() {
  const [apps, setApps] = useState<DeveloperApplication[]>([])
  const [appId, setAppId] = useState('')
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 6)
    return formatDateInput(date)
  })
  const [endDate, setEndDate] = useState(() => formatDateInput(new Date()))
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<DeveloperApiStats | null>(null)

  const loadApps = useCallback(async () => {
    try {
      const developerId = await resolveDeveloperId()
      const list = await getDeveloperApplications(developerId, 'user')
      const safeApps = Array.isArray(list) ? list : []
      setApps(safeApps)
      if (safeApps.length > 0) {
        setAppId(String(safeApps[0].id))
      }
    } catch {
      toast.error('加载应用列表失败')
      setApps([])
    }
  }, [])

  useEffect(() => {
    void loadApps()
  }, [loadApps])

  const loadStats = useCallback(async () => {
    const numericAppId = Number(appId)
    if (!Number.isFinite(numericAppId) || numericAppId <= 0) {
      setStats(null)
      return
    }
    if (startDate && endDate && startDate > endDate) {
      toast.warning('开始日期不能晚于结束日期')
      return
    }
    setLoading(true)
    try {
      const data = await getDeveloperApiStats(numericAppId, {
        startTime: startDate ? `${startDate} 00:00:00` : undefined,
        endTime: endDate ? `${endDate} 23:59:59` : undefined,
      })
      setStats(data || null)
    } catch {
      toast.error('加载调用统计失败')
      setStats(null)
    } finally {
      setLoading(false)
    }
  }, [appId, startDate, endDate])

  useEffect(() => {
    if (appId) {
      void loadStats()
    }
  }, [appId, loadStats])

  const trend = useMemo(() => parseTrend(stats?.callTrend), [stats])
  const maxCalls = useMemo(() => {
    if (trend.length === 0) return 1
    return Math.max(...trend.map((item) => item.calls), 1)
  }, [trend])

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API 调用统计</CardTitle>
            <Button variant="outline" size="sm" onClick={loadStats} disabled={loading || !appId}>
              <RefreshCw className="mr-1 h-4 w-4" />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>应用</Label>
              <Select value={appId} onValueChange={setAppId}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="请选择应用" />
                </SelectTrigger>
                <SelectContent>
                  {apps.map((app) => (
                    <SelectItem key={app.id} value={String(app.id)}>
                      {app.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input
                type="date"
                className="w-[160px]"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input
                type="date"
                className="w-[160px]"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>
            <Button onClick={loadStats} loading={loading} disabled={!appId}>
              查询
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : apps.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无应用，请先创建应用</div>
          ) : !stats ? (
            <div className="py-10 text-center text-muted-foreground">暂无统计数据</div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                      <Activity className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">总调用次数</div>
                      <div className="text-2xl font-bold">{Number(stats.totalCalls || 0).toLocaleString()}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="rounded-full bg-green-100 p-3 text-green-600">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">成功调用</div>
                      <div className="text-2xl font-bold">{Number(stats.successCalls || 0).toLocaleString()}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="rounded-full bg-red-100 p-3 text-red-600">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">失败调用</div>
                      <div className="text-2xl font-bold">{Number(stats.failedCalls || 0).toLocaleString()}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="rounded-full bg-purple-100 p-3 text-purple-600">
                      <Timer className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">成功率</div>
                      <div className="text-2xl font-bold">{Number(stats.successRate || 0).toFixed(2)}%</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="rounded-full bg-orange-100 p-3 text-orange-600">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">平均响应时间</div>
                      <div className="text-2xl font-bold">{Number(stats.avgResponseTime || 0)} ms</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6">
                <h3 className="mb-3 text-base font-medium">每日调用趋势</h3>
                {trend.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">该时间段内暂无调用记录</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="w-32 p-3 text-left text-sm font-medium">日期</th>
                          <th className="min-w-[240px] p-3 text-left text-sm font-medium">调用量</th>
                          <th className="w-32 p-3 text-left text-sm font-medium">成功率</th>
                          <th className="w-36 p-3 text-left text-sm font-medium">平均响应(ms)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trend.map((item) => (
                          <tr key={item.date} className="border-b hover:bg-muted/50">
                            <td className="p-3 text-sm">{item.date}</td>
                            <td className="p-3">
                              <div className="flex items-center gap-3">
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                  <div
                                    className="h-full rounded-full bg-green-500"
                                    style={{ width: `${Math.min(100, (item.calls / maxCalls) * 100)}%` }}
                                  />
                                </div>
                                <span className="w-12 text-right text-sm">{item.calls}</span>
                              </div>
                            </td>
                            <td className="p-3 text-sm">{item.successRate.toFixed(2)}%</td>
                            <td className="p-3 text-sm">{item.avgResponseTime} ms</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default DeveloperApiStats
