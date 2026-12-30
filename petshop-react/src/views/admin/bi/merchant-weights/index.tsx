import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Settings2, TrendingDown, RotateCcw, Layers } from 'lucide-react'
import {
  getMerchantWeights,
  getMerchantWeightStats,
  updateMerchantWeight,
  demoteMerchantWeight,
  restoreMerchantWeight,
  batchUpdateMerchantWeights,
} from '@/api/bi/realtime'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, formatDateTime } from '../components/utils'

const levelValues = ['S', 'A', 'B', 'C', 'D']

export default function BiMerchantWeightsPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<Record<string, any>>({})
  const [filters, setFilters] = useState({ merchantName: '', weightLevel: '', isDemoted: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  // 调整权重
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [adjustRow, setAdjustRow] = useState<any>(null)
  const [adjustForm, setAdjustForm] = useState({ weightScore: '', reason: '' })

  // 降权
  const [demoteOpen, setDemoteOpen] = useState(false)
  const [demoteRow, setDemoteRow] = useState<any>(null)
  const [demoteForm, setDemoteForm] = useState({ rate: '', reason: '', days: '' })

  // 批量调整
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchForm, setBatchForm] = useState({ merchantIds: '', adjustment: '', reason: '' })

  const [submitting, setSubmitting] = useState(false)

  const loadStats = useCallback(async () => {
    try {
      const st = await getMerchantWeightStats()
      setStats((st as Record<string, any>) || {})
    } catch {
      setStats({})
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMerchantWeights()
      setList(toList(res))
    } catch {
      toast.error('加载商家权重失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    loadStats()
  }, [loadStats, tick])

  const filtered = useMemo(() => {
    const keyword = filters.merchantName.trim().toLowerCase()
    return list.filter((row) => {
      if (keyword) {
        const name = String(row.merchantName ?? '').toLowerCase()
        const id = String(row.merchantId ?? '')
        if (!name.includes(keyword) && !id.includes(keyword)) return false
      }
      if (filters.weightLevel && row.weightLevel !== filters.weightLevel) return false
      if (filters.isDemoted !== '') {
        const want = filters.isDemoted === 'true'
        if (Boolean(row.isDemoted) !== want) return false
      }
      return true
    })
  }, [list, filters])

  const pagedList = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  )

  const openAdjust = (row: any) => {
    setAdjustRow(row)
    setAdjustForm({ weightScore: String(row.baseWeight ?? row.weightScore ?? ''), reason: '' })
    setAdjustOpen(true)
  }

  const submitAdjust = async () => {
    if (!adjustRow) return
    const score = Number(adjustForm.weightScore)
    if (adjustForm.weightScore === '' || !Number.isFinite(score)) {
      toast.warning('请输入有效的权重分数')
      return
    }
    setSubmitting(true)
    try {
      await updateMerchantWeight(Number(adjustRow.merchantId), score, adjustForm.reason.trim() || undefined)
      toast.success('权重调整成功')
      setAdjustOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('权重调整失败')
    } finally {
      setSubmitting(false)
    }
  }

  const openDemote = (row: any) => {
    setDemoteRow(row)
    setDemoteForm({ rate: '0.1', reason: '', days: '' })
    setDemoteOpen(true)
  }

  const submitDemote = async () => {
    if (!demoteRow) return
    const rate = Number(demoteForm.rate)
    if (demoteForm.rate === '' || !Number.isFinite(rate) || rate < 0 || rate > 1) {
      toast.warning('降权比例需在 0 到 1 之间')
      return
    }
    if (!demoteForm.reason.trim()) {
      toast.warning('请输入降权原因')
      return
    }
    let days: number | undefined
    if (demoteForm.days !== '') {
      const d = Number(demoteForm.days)
      if (!Number.isFinite(d) || d <= 0) {
        toast.warning('请输入有效的降权天数')
        return
      }
      days = d
    }
    setSubmitting(true)
    try {
      await demoteMerchantWeight(Number(demoteRow.merchantId), rate, demoteForm.reason.trim(), days)
      toast.success('降权成功')
      setDemoteOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('降权失败')
    } finally {
      setSubmitting(false)
    }
  }

  const restore = async (row: any) => {
    if (!window.confirm(`确定恢复商家 #${row.merchantId} 的权重吗？`)) return
    try {
      await restoreMerchantWeight(Number(row.merchantId))
      toast.success('权重已恢复')
      setTick((t) => t + 1)
    } catch {
      toast.error('恢复失败')
    }
  }

  const submitBatch = async () => {
    const ids = batchForm.merchantIds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (ids.length === 0) {
      toast.warning('请输入商家 ID')
      return
    }
    if (ids.some((s) => !/^\d+$/.test(s))) {
      toast.warning('商家 ID 需为数字，多个用逗号分隔')
      return
    }
    const adjustment = Number(batchForm.adjustment)
    if (batchForm.adjustment === '' || !Number.isFinite(adjustment)) {
      toast.warning('请输入有效的调整值')
      return
    }
    if (!batchForm.reason.trim()) {
      toast.warning('请输入调整原因')
      return
    }
    setSubmitting(true)
    try {
      await batchUpdateMerchantWeights({
        merchantIds: ids.join(','),
        adjustment,
        reason: batchForm.reason.trim(),
      })
      toast.success('批量调整成功')
      setBatchOpen(false)
      setBatchForm({ merchantIds: '', adjustment: '', reason: '' })
      setTick((t) => t + 1)
    } catch {
      toast.error('批量调整失败')
    } finally {
      setSubmitting(false)
    }
  }

  const statCards = [
    { key: 'total', label: '商家总数' },
    { key: 'active', label: '活跃商家' },
    { key: 'demoted', label: '已降权' },
    { key: 'level_S', label: 'S 级商家' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.key}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-bold">{stats[s.key] ?? '-'}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.merchantName}
                onChange={(e) => {
                  setFilters({ ...filters, merchantName: e.target.value })
                  setPage(1)
                }}
                placeholder="商家名称/ID"
                className="pl-9"
              />
            </div>
            <Select
              value={filters.weightLevel || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, weightLevel: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部权重等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部权重等级</SelectItem>
                {levelValues.map((v) => (
                  <SelectItem key={v} value={v}>
                    {v} 级
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.isDemoted || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, isDemoted: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="是否降权" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="true">已降权</SelectItem>
                <SelectItem value="false">未降权</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-1 h-4 w-4" /> 刷新
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ merchantName: '', weightLevel: '', isDemoted: '' })
                  setPage(1)
                }}
              >
                重置
              </Button>
            </div>
          </div>

          <div className="mb-4 flex justify-end">
            <Button onClick={() => setBatchOpen(true)}>
              <Layers className="mr-2 h-4 w-4" /> 批量调整权重
            </Button>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">基础权重</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">动态权重</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">总权重</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">权重等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">服务分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">满意度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">履约率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">投诉率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">违规次数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">是否降权</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">降权原因</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">更新时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={15} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : pagedList.length === 0 ? (
                  <tr>
                    <td colSpan={15} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  pagedList.map((row, idx) => (
                    <tr key={row.merchantId ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.merchantId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.baseWeight ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.dynamicWeight ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.totalWeight ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.weightLevel === 'D' || row.weightLevel === 'C' ? 'destructive' : 'default'}>
                          {row.weightLevel || '-'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{row.serviceScore ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.satisfactionScore ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.fulfillmentRate ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.complaintRate ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.violationCount ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.isDemoted ? 'destructive' : 'secondary'}>
                          {row.isDemoted ? '已降权' : '正常'}
                        </Badge>
                      </td>
                      <td className="max-w-[160px] truncate px-4 py-3 text-sm" title={row.demoteReason}>
                        {row.demoteReason || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.updateTime)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Button size="sm" variant="outline" onClick={() => openAdjust(row)}>
                            <Settings2 className="mr-1 h-4 w-4" /> 调整
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openDemote(row)}>
                            <TrendingDown className="mr-1 h-4 w-4" /> 降权
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!row.isDemoted}
                            onClick={() => restore(row)}
                          >
                            <RotateCcw className="mr-1 h-4 w-4" /> 恢复
                          </Button>
                        </div>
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
              total={filtered.length}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>调整权重</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">商家</div>
              <div className="mt-1">
                #{adjustRow?.merchantId} · {adjustRow?.merchantName || '-'}
              </div>
            </div>
            <div className="space-y-2">
              <Label>权重分数</Label>
              <Input
                type="number"
                value={adjustForm.weightScore}
                onChange={(e) => setAdjustForm({ ...adjustForm, weightScore: e.target.value })}
                placeholder="0-100"
              />
            </div>
            <div className="space-y-2">
              <Label>调整原因</Label>
              <Input
                value={adjustForm.reason}
                onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                placeholder="请输入调整原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustOpen(false)}>
              取消
            </Button>
            <Button onClick={submitAdjust} disabled={submitting}>
              确认调整
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={demoteOpen} onOpenChange={setDemoteOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>商家降权</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">商家</div>
              <div className="mt-1">
                #{demoteRow?.merchantId} · {demoteRow?.merchantName || '-'}
              </div>
            </div>
            <div className="space-y-2">
              <Label>降权比例（0-1）</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={demoteForm.rate}
                onChange={(e) => setDemoteForm({ ...demoteForm, rate: e.target.value })}
                placeholder="如 0.2"
              />
            </div>
            <div className="space-y-2">
              <Label>降权原因</Label>
              <Input
                value={demoteForm.reason}
                onChange={(e) => setDemoteForm({ ...demoteForm, reason: e.target.value })}
                placeholder="请输入降权原因"
              />
            </div>
            <div className="space-y-2">
              <Label>降权天数（可选）</Label>
              <Input
                type="number"
                value={demoteForm.days}
                onChange={(e) => setDemoteForm({ ...demoteForm, days: e.target.value })}
                placeholder="如 7"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDemoteOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={submitDemote} disabled={submitting}>
              确认降权
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={batchOpen} onOpenChange={setBatchOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>批量调整权重</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>商家 ID（逗号分隔）</Label>
              <Input
                value={batchForm.merchantIds}
                onChange={(e) => setBatchForm({ ...batchForm, merchantIds: e.target.value })}
                placeholder="如 1,2,3"
              />
            </div>
            <div className="space-y-2">
              <Label>调整值（可正可负）</Label>
              <Input
                type="number"
                value={batchForm.adjustment}
                onChange={(e) => setBatchForm({ ...batchForm, adjustment: e.target.value })}
                placeholder="如 5 或 -5"
              />
            </div>
            <div className="space-y-2">
              <Label>调整原因</Label>
              <Input
                value={batchForm.reason}
                onChange={(e) => setBatchForm({ ...batchForm, reason: e.target.value })}
                placeholder="请输入调整原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchOpen(false)}>
              取消
            </Button>
            <Button onClick={submitBatch} disabled={submitting}>
              确认调整
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
