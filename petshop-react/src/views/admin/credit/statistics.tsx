import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Users, Star, Wallet, TrendingUp, AlertCircle } from 'lucide-react'
import {
  getCreditStatistics,
  CREDIT_LEVELS,
  type CreditStatistics,
} from '@/api/merchant/merchant-credit'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const LEVEL_DESC: Record<string, string> = {
  EXCELLENT: '信用极好，享受最高权益',
  GOOD: '信用良好，享受较多权益',
  AVERAGE: '信用一般，基础权益',
  POOR: '信用较差，部分功能受限',
  BAD: '信用差，功能严重受限',
}

const formatAmount = (value?: number) => {
  if (!value) return '¥0.00'
  return `¥${Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function Statistics() {
  const [loading, setLoading] = useState(false)
  const [statistics, setStatistics] = useState<CreditStatistics | null>(null)

  const fetchStatistics = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getCreditStatistics()
      setStatistics(res ?? null)
    } catch {
      toast.error('获取信用统计失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatistics()
  }, [fetchStatistics])

  const totalMerchants = statistics?.totalMerchants ?? 0
  const averageScore = Number(statistics?.averageScore ?? 0)
  const levelDistribution = CREDIT_LEVELS.map((item) => {
    const count = Number(statistics?.levelDistribution?.[item.level] ?? 0)
    return {
      ...item,
      count,
      percentage: totalMerchants > 0 ? Math.round((count / totalMerchants) * 100) : 0,
    }
  })
  const scoreDistribution = statistics?.scoreDistribution ?? []
  const trend = statistics?.trend ?? []
  const maxScoreCount = Math.max(1, ...scoreDistribution.map((item) => item.count))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">信用统计（管理端）</h2>
          <p className="text-sm text-muted-foreground">商户信用分数、等级分布与额度概览</p>
        </div>
        <Button variant="outline" onClick={fetchStatistics} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> 刷新
        </Button>
      </div>

      {loading && !statistics ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">加载中...</CardContent>
        </Card>
      ) : !statistics ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">暂无信用统计数据</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Users className="h-10 w-10 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">{totalMerchants}</div>
                  <div className="text-sm text-muted-foreground">商户总数</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Star className="h-10 w-10 text-amber-500" />
                <div>
                  <div className="text-2xl font-bold">{averageScore.toFixed(2)}</div>
                  <div className="text-sm text-muted-foreground">平均信用分</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Wallet className="h-10 w-10 text-emerald-500" />
                <div>
                  <div className="text-2xl font-bold">{formatAmount(statistics.totalCreditAmount)}</div>
                  <div className="text-sm text-muted-foreground">信用总额度</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <TrendingUp className="h-10 w-10 text-purple-500" />
                <div>
                  <div className="text-2xl font-bold">{formatAmount(statistics.totalAvailableAmount)}</div>
                  <div className="text-sm text-muted-foreground">可用总额度</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" /> 信用等级分布
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {levelDistribution.map((item) => (
                  <div key={item.level} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-medium" style={{ color: item.color }}>
                          {item.name}
                        </span>
                        <span className="text-muted-foreground">{item.count} 个商户</span>
                      </div>
                      <span className="font-semibold">{item.percentage}%</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" /> 信用分数分布
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {scoreDistribution.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">暂无分数分布数据</div>
                ) : (
                  scoreDistribution.map((item) => (
                    <div key={item.range} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{item.range} 分</span>
                        <span className="font-semibold">{item.count} 个商户</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.round((item.count / maxScoreCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>信用等级说明</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium">信用等级</th>
                        <th className="px-4 py-2 text-left font-medium">分数范围</th>
                        <th className="px-4 py-2 text-left font-medium">等级描述</th>
                        <th className="px-4 py-2 text-left font-medium">商户数</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {levelDistribution.map((item) => (
                        <tr key={item.level}>
                          <td className="px-4 py-2">
                            <span
                              className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium text-white"
                              style={{ backgroundColor: item.color }}
                            >
                              {item.name}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-muted-foreground">
                            {item.min} - {item.max}
                          </td>
                          <td className="px-4 py-2">{LEVEL_DESC[item.level] ?? '-'}</td>
                          <td className="px-4 py-2">{item.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>信用分变化趋势</CardTitle>
              </CardHeader>
              <CardContent>
                {trend.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">暂无趋势数据</div>
                ) : (
                  <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="px-4 py-2 text-left font-medium">日期</th>
                          <th className="px-4 py-2 text-left font-medium">调整次数</th>
                          <th className="px-4 py-2 text-left font-medium">平均信用分</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {trend.slice(-10).reverse().map((item) => (
                          <tr key={item.date}>
                            <td className="px-4 py-2">{item.date}</td>
                            <td className="px-4 py-2">{item.count}</td>
                            <td className="px-4 py-2">{Number(item.averageScore).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

export default Statistics
