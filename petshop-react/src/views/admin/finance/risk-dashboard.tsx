import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { AlertTriangle, Gauge, RefreshCw, ShieldAlert, Wallet } from 'lucide-react'
import {
  getFinanceOverview,
  getHighRiskUsers,
  getRiskStats,
  type FinanceOverview,
  type HighRiskUser,
  type RiskStats,
} from '@/api/finance'
import { getStatistics, type CollectionStatistics } from '@/api/finance/collection'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const riskLevelLabels: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  very_high: '极高风险',
}

const riskLevelColors: Record<string, string> = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500',
  very_high: 'bg-red-800',
}

const riskVariant = (level: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (level === 'very_high' || level === 'high') return 'destructive'
  if (level === 'medium') return 'secondary'
  return 'default'
}

const formatAmount = (amount: number) => `¥${Number(amount || 0).toLocaleString()}`
const formatPercent = (rate: number) => `${Number(rate || 0).toFixed(2)}%`
const formatDate = (value?: string) => {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('zh-CN', { hour12: false })
}

export function RiskDashboard() {
  const [loading, setLoading] = useState(false)
  const [riskStats, setRiskStats] = useState<RiskStats | null>(null)
  const [overview, setOverview] = useState<FinanceOverview | null>(null)
  const [highRiskUsers, setHighRiskUsers] = useState<HighRiskUser[]>([])
  const [collectionStats, setCollectionStats] = useState<CollectionStatistics | null>(null)
  const [tick, setTick] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [riskData, overviewData, usersData, collectionData] = await Promise.all([
        getRiskStats(),
        getFinanceOverview(),
        getHighRiskUsers(),
        getStatistics(),
      ])
      setRiskStats(riskData)
      setOverview(overviewData)
      setHighRiskUsers(Array.isArray(usersData) ? usersData : [])
      setCollectionStats(collectionData)
    } catch {
      toast.error('获取风控数据失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const riskLevelTotal = useMemo(
    () => (riskStats?.byRiskLevel || []).reduce((sum, item) => sum + Number(item.count || 0), 0),
    [riskStats]
  )

  const userPageData = useMemo(() => {
    const start = (page - 1) * pageSize
    return highRiskUsers.slice(start, start + pageSize)
  }, [highRiskUsers, page, pageSize])

  const collectionPending =
    Number(collectionStats?.pendingCount ?? 0) + Number(collectionStats?.statusCounts?.in_progress ?? 0)

  const summaryCards = [
    {
      title: '平均信用分',
      value: overview?.risk.avgCreditScore ?? 0,
      subtitle: '全平台信用评估均值',
      icon: Gauge,
    },
    {
      title: '高风险用户',
      value: overview?.risk.highRiskCount ?? 0,
      subtitle: '风险等级 high / very_high',
      icon: AlertTriangle,
    },
    {
      title: '待处理催收',
      value: collectionPending,
      subtitle: `总记录 ${collectionStats?.totalRecords ?? 0} 条`,
      icon: Wallet,
    },
    {
      title: '逾期金额合计',
      value: formatAmount(Number(collectionStats?.totalOverdueAmount ?? 0)),
      subtitle: `平均逾期 ${Number(collectionStats?.averageOverdueDays ?? 0).toFixed(1)} 天`,
      icon: ShieldAlert,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">风控看板</h1>
          <p className="mt-1 text-sm text-muted-foreground">信用风险分布与催收风险监控</p>
        </div>
        <Button variant="outline" onClick={() => setTick((t) => t + 1)} disabled={loading}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.title}>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <card.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{card.value}</div>
                  <div className="text-sm text-muted-foreground">{card.title}</div>
                  <div className="text-xs text-muted-foreground">{card.subtitle}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">风险等级分布</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && !riskStats ? (
              <div className="py-8 text-center text-muted-foreground">加载中...</div>
            ) : (riskStats?.byRiskLevel?.length || 0) === 0 ? (
              <div className="py-8 text-center text-muted-foreground">暂无数据</div>
            ) : (
              <div className="space-y-4">
                {riskStats?.byRiskLevel.map((item) => {
                  const percent = riskLevelTotal > 0 ? (Number(item.count) / riskLevelTotal) * 100 : 0
                  return (
                    <div key={item.level}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span>{riskLevelLabels[item.level] || item.level}</span>
                        <span className="text-muted-foreground">
                          {item.count} 人 · {percent.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${riskLevelColors[item.level] || 'bg-gray-400'}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">信用等级分布</CardTitle>
          </CardHeader>
          <CardContent>
            {(riskStats?.byCreditLevel?.length || 0) === 0 ? (
              <div className="py-8 text-center text-muted-foreground">暂无数据</div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                {riskStats?.byCreditLevel.map((item) => (
                  <div key={item.level} className="rounded-lg border p-3 text-center">
                    <div className="text-lg font-semibold">{item.count}</div>
                    <div className="text-xs text-muted-foreground">{item.level}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">催收状态分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-lg border p-4 text-center">
                <div className="text-2xl font-bold text-yellow-500">
                  {riskStats?.collection.pending ?? 0}
                </div>
                <div className="text-xs text-muted-foreground">待处理</div>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <div className="text-2xl font-bold text-blue-500">
                  {riskStats?.collection.inProgress ?? 0}
                </div>
                <div className="text-xs text-muted-foreground">进行中</div>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <div className="text-2xl font-bold text-green-500">
                  {riskStats?.collection.completed ?? 0}
                </div>
                <div className="text-xs text-muted-foreground">已完成</div>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <div className="text-2xl font-bold">
                  {formatPercent(Number(overview?.installment.overdueRate ?? 0))}
                </div>
                <div className="text-xs text-muted-foreground">分期逾期率</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">逾期与赔付概况</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border p-4">
                <div className="text-xs text-muted-foreground">贷款逾期率</div>
                <div className="mt-1 text-2xl font-bold">
                  {formatPercent(Number(overview?.loan.overdueRate ?? 0))}
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-xs text-muted-foreground">待处理理赔</div>
                <div className="mt-1 text-2xl font-bold">{overview?.insurance.pendingClaims ?? 0}</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-xs text-muted-foreground">待处理逾期金额</div>
                <div className="mt-1 text-lg font-bold">
                  {formatAmount(Number(collectionStats?.pendingAmount ?? 0))}
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-xs text-muted-foreground">已完成回收金额</div>
                <div className="mt-1 text-lg font-bold">
                  {formatAmount(Number(collectionStats?.completedAmount ?? 0))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">高风险用户列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">记录ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">信用分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">信用等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">风险等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评估时间</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : userPageData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      暂无高风险用户
                    </td>
                  </tr>
                ) : (
                  userPageData.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id}</td>
                      <td className="px-4 py-3 text-sm">{row.userId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.merchantId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.creditScore}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline">{row.creditLevel}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={riskVariant(row.riskLevel)}>
                          {riskLevelLabels[row.riskLevel] || row.riskLevel}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDate(row.assessedAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={highRiskUsers.length}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default RiskDashboard
