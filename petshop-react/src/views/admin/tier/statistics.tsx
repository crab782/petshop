import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Users, Wallet, TrendingUp, TrendingDown, Edit, Award } from 'lucide-react'
import {
  getTierList,
  getTierRules,
  getTierStatistics,
  adjustTier,
  getTierLevelColor,
  getTierLevelName,
  TIER_LEVELS,
  type MerchantTier,
  type TierRule,
  type TierStatistics,
} from '@/api/merchant/merchant-tier'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const formatGmv = (value?: number) => {
  if (!value) return '0'
  return `${(Number(value) / 10000).toFixed(2)}万`
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN')
}

const CREDIT_REQUIREMENT_LABEL: Record<string, string> = {
  ANY: '不限',
  GOOD: '良好及以上',
  EXCELLENT: '优秀',
}

export function Statistics() {
  const [loading, setLoading] = useState(false)
  const [statistics, setStatistics] = useState<TierStatistics | null>(null)
  const [rules, setRules] = useState<TierRule[]>([])

  const [list, setList] = useState<MerchantTier[]>([])
  const [listLoading, setListLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tierFilter, setTierFilter] = useState('')
  const [tick, setTick] = useState(0)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [current, setCurrent] = useState<MerchantTier | null>(null)
  const [targetTier, setTargetTier] = useState('')
  const [reason, setReason] = useState('')

  const fetchStatistics = useCallback(async () => {
    setLoading(true)
    try {
      const [stats, ruleList] = await Promise.all([getTierStatistics(), getTierRules()])
      setStatistics(stats ?? null)
      setRules(Array.isArray(ruleList) ? ruleList : [])
    } catch {
      toast.error('获取分层统计失败')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchList = useCallback(async () => {
    setListLoading(true)
    try {
      const res = await getTierList({
        tierLevel: tierFilter || undefined,
        pageNum: page,
        pageSize,
      })
      setList(Array.isArray(res?.records) ? res.records : [])
      setTotal(Number(res?.total ?? 0))
    } catch {
      toast.error('获取分层列表失败')
      setList([])
      setTotal(0)
    } finally {
      setListLoading(false)
    }
  }, [tierFilter, page, pageSize])

  useEffect(() => {
    fetchStatistics()
  }, [fetchStatistics])

  useEffect(() => {
    fetchList()
  }, [fetchList, tick])

  const openAdjust = (row: MerchantTier) => {
    setCurrent(row)
    setTargetTier(row.tierLevel)
    setReason('')
    setDialogOpen(true)
  }

  const handleAdjust = async () => {
    if (!current) return
    if (!targetTier) {
      toast.warning('请选择目标分层')
      return
    }
    if (!reason.trim()) {
      toast.warning('请填写调整原因')
      return
    }
    if (targetTier === current.tierLevel) {
      toast.warning('目标分层与当前分层相同')
      return
    }
    setSaving(true)
    try {
      await adjustTier(current.merchantId, {
        merchantId: current.merchantId,
        targetTier,
        reason: reason.trim(),
        changeType: 'MANUAL_ADJUST',
      })
      toast.success('分层调整成功')
      setDialogOpen(false)
      await fetchStatistics()
      setTick((t) => t + 1)
    } catch {
      toast.error('分层调整失败')
    } finally {
      setSaving(false)
    }
  }

  const totalMerchants = statistics?.totalMerchants ?? 0
  const totalGmv = Number(statistics?.totalMonthlyGmv ?? 0)
  const tierCount = statistics?.tierMerchantCount ?? {}
  const tierPercentage = statistics?.tierPercentage ?? {}
  const tierGmvSum = statistics?.tierGmvSum ?? {}

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">分层统计（管理端）</h2>
          <p className="text-sm text-muted-foreground">商户分层分布、GMV 贡献与分层规则</p>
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
          <CardContent className="py-10 text-center text-muted-foreground">暂无分层统计数据</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Users className="h-9 w-9 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">{totalMerchants}</div>
                  <div className="text-sm text-muted-foreground">总商户数</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Wallet className="h-9 w-9 text-emerald-500" />
                <div>
                  <div className="text-2xl font-bold">{formatGmv(totalGmv)}</div>
                  <div className="text-sm text-muted-foreground">总月 GMV</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <TrendingUp className="h-9 w-9 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{statistics.upgradeCountThisMonth ?? 0}</div>
                  <div className="text-sm text-muted-foreground">本月升级</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <TrendingDown className="h-9 w-9 text-red-500" />
                <div>
                  <div className="text-2xl font-bold">{statistics.downgradeCountThisMonth ?? 0}</div>
                  <div className="text-sm text-muted-foreground">本月降级</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Award className="h-9 w-9 text-amber-500" />
                <div>
                  <div className="text-2xl font-bold">{Number(statistics.avgCommissionRate ?? 0).toFixed(2)}%</div>
                  <div className="text-sm text-muted-foreground">平均佣金比例</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>分层商户分布</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {TIER_LEVELS.map((tier) => {
                  const count = Number(tierCount[tier.level] ?? 0)
                  const percentage = Number(tierPercentage[tier.level] ?? 0)
                  return (
                    <div key={tier.level} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex min-w-[48px] justify-center rounded px-2 py-0.5 text-xs font-medium text-white"
                            style={{ backgroundColor: tier.color }}
                          >
                            {tier.name}
                          </span>
                          <span className="text-muted-foreground">{count} 家</span>
                        </div>
                        <span className="font-semibold">{percentage.toFixed(2)}%</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, percentage)}%`, backgroundColor: tier.color }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>分层 GMV 分布</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {TIER_LEVELS.map((tier) => {
                  const gmv = Number(tierGmvSum[tier.level] ?? 0)
                  const percentage = totalGmv > 0 ? (gmv / totalGmv) * 100 : 0
                  return (
                    <div key={tier.level} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{tier.name}</span>
                        <span className="text-muted-foreground">
                          {formatGmv(gmv)} · {percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, percentage)}%`, backgroundColor: tier.color }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>分层规则</CardTitle>
            </CardHeader>
            <CardContent>
              {rules.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">暂无分层规则</div>
              ) : (
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium">分层</th>
                        <th className="px-4 py-2 text-left font-medium">月 GMV 门槛</th>
                        <th className="px-4 py-2 text-left font-medium">信用要求</th>
                        <th className="px-4 py-2 text-left font-medium">流量倾斜</th>
                        <th className="px-4 py-2 text-left font-medium">佣金比例</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {rules.map((rule) => (
                        <tr key={rule.level}>
                          <td className="px-4 py-2">
                            <span
                              className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium text-white"
                              style={{ backgroundColor: getTierLevelColor(rule.level) }}
                            >
                              {rule.name || getTierLevelName(rule.level)}
                            </span>
                          </td>
                          <td className="px-4 py-2">{formatGmv(Number(rule.minGmv ?? 0))}</td>
                          <td className="px-4 py-2">
                            {CREDIT_REQUIREMENT_LABEL[rule.creditRequirement] ?? rule.creditRequirement}
                          </td>
                          <td className="px-4 py-2">{rule.trafficBoost ?? 0}%</td>
                          <td className="px-4 py-2">{Number(rule.commissionRate ?? 0).toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>分层商户列表</CardTitle>
            <div className="flex items-center gap-2">
              <Select
                value={tierFilter}
                onValueChange={(value) => {
                  setTierFilter(value)
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="全部分层" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部分层</SelectItem>
                  {TIER_LEVELS.map((tier) => (
                    <SelectItem key={tier.level} value={tier.level}>
                      {tier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)} disabled={listLoading}>
                <RefreshCw className={`mr-1 h-4 w-4 ${listLoading ? 'animate-spin' : ''}`} /> 刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">商户 ID</th>
                  <th className="px-4 py-2 text-left font-medium">商户名称</th>
                  <th className="px-4 py-2 text-left font-medium">当前分层</th>
                  <th className="px-4 py-2 text-left font-medium">月 GMV</th>
                  <th className="px-4 py-2 text-left font-medium">流量倾斜</th>
                  <th className="px-4 py-2 text-left font-medium">佣金比例</th>
                  <th className="px-4 py-2 text-left font-medium">分层开始时间</th>
                  <th className="px-4 py-2 text-left font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {listLoading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无分层商户
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id ?? row.merchantId}>
                      <td className="px-4 py-2">{row.merchantId}</td>
                      <td className="px-4 py-2">{row.merchantName || '-'}</td>
                      <td className="px-4 py-2">
                        <Badge variant="outline">
                          {row.tierLevelName || getTierLevelName(row.tierLevel)}
                        </Badge>
                      </td>
                      <td className="px-4 py-2">{formatGmv(Number(row.monthlyGmv ?? 0))}</td>
                      <td className="px-4 py-2">{row.trafficBoost ?? 0}%</td>
                      <td className="px-4 py-2">{Number(row.commissionRate ?? 0).toFixed(2)}%</td>
                      <td className="px-4 py-2">{formatDateTime(row.tierStartTime)}</td>
                      <td className="px-4 py-2">
                        <Button size="sm" variant="outline" onClick={() => openAdjust(row)}>
                          <Edit className="mr-1 h-4 w-4" /> 调整分层
                        </Button>
                      </td>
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
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>调整商户分层</DialogTitle>
            <DialogDescription>
              商户 ID：{current?.merchantId ?? '-'}，当前分层：
              {current ? current.tierLevelName || getTierLevelName(current.tierLevel) : '-'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>
                目标分层 <span className="text-red-500">*</span>
              </Label>
              <Select value={targetTier} onValueChange={setTargetTier}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择目标分层" />
                </SelectTrigger>
                <SelectContent>
                  {TIER_LEVELS.map((tier) => (
                    <SelectItem key={tier.level} value={tier.level}>
                      {tier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tierReason">
                调整原因 <span className="text-red-500">*</span>
              </Label>
              <textarea
                id="tierReason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="请输入升级或降级原因"
                className="flex min-h-[90px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              取消
            </Button>
            <Button onClick={handleAdjust} loading={saving} disabled={saving}>
              确认调整
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Statistics
