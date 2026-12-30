import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Download } from 'lucide-react'
import { getAlertLogsPage, getAlertStatistics, handleAlertLog } from '@/api/bi/alerts'
import type { AlertLog } from '@/api/bi/alerts'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal, formatDateTime, exportCsv } from '../components/utils'

const levelOptions = [
  { label: '信息', value: 'info' },
  { label: '警告', value: 'warning' },
  { label: '严重', value: 'critical' },
]

const levelLabel = (v?: string) => levelOptions.find((o) => o.value === v)?.label ?? v ?? '-'

export default function BiAlertsLogsPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<AlertLog[]>([])
  const [stats, setStats] = useState<Record<string, any>>({})
  const [filters, setFilters] = useState({ startDate: '', endDate: '', alertLevel: '', isHandled: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [handleOpen, setHandleOpen] = useState(false)
  const [handleRow, setHandleRow] = useState<AlertLog | null>(null)
  const [remark, setRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadStats = useCallback(async () => {
    try {
      const st = await getAlertStatistics({
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      })
      setStats(st || {})
    } catch {
      setStats({})
    }
  }, [filters.startDate, filters.endDate])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAlertLogsPage({
        current: page,
        size: pageSize,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        alertLevel: filters.alertLevel || undefined,
        isHandled: filters.isHandled === '' ? undefined : filters.isHandled === 'true',
      })
      setList(toList(res))
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('加载告警日志失败')
      setList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, filters, tick])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    loadStats()
  }, [loadStats, tick])

  const openHandle = (row: AlertLog) => {
    setHandleRow(row)
    setRemark('')
    setHandleOpen(true)
  }

  const submitHandle = async () => {
    if (!handleRow) return
    if (!remark.trim()) {
      toast.warning('请输入处理备注')
      return
    }
    setSubmitting(true)
    try {
      await handleAlertLog(handleRow.id, remark.trim())
      toast.success('处理成功')
      setHandleOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('处理失败')
    } finally {
      setSubmitting(false)
    }
  }

  const doExport = () => {
    if (list.length === 0) {
      toast.warning('暂无可导出的数据')
      return
    }
    exportCsv(
      '告警日志',
      ['告警级别', '告警内容', '指标编码', '指标值', '处理状态', '触发时间'],
      list.map((r) => [
        levelLabel(r.alertLevel),
        r.alertContent ?? '',
        r.metricCode ?? '',
        r.metricValue ?? '',
        r.isProcessed ? '已处理' : '未处理',
        formatDateTime(r.triggeredAt),
      ]),
    )
    toast.success('导出成功')
  }

  const statCards = [
    { key: 'total', label: '告警总数' },
    { key: 'critical', label: '严重告警' },
    { key: 'handled', label: '已处理' },
    { key: 'unhandled', label: '待处理' },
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
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="space-y-1">
              <Label>开始日期</Label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => {
                  setFilters({ ...filters, startDate: e.target.value })
                  setPage(1)
                }}
              />
            </div>
            <div className="space-y-1">
              <Label>结束日期</Label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => {
                  setFilters({ ...filters, endDate: e.target.value })
                  setPage(1)
                }}
              />
            </div>
            <Select
              value={filters.alertLevel || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, alertLevel: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger className="self-end">
                <SelectValue placeholder="全部级别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部级别</SelectItem>
                {levelOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.isHandled || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, isHandled: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger className="self-end">
                <SelectValue placeholder="处理状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="true">已处理</SelectItem>
                <SelectItem value="false">未处理</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-end gap-2">
              <Button
                onClick={() => {
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <Search className="mr-1 h-4 w-4" /> 搜索
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ startDate: '', endDate: '', alertLevel: '', isHandled: '' })
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="mb-4 flex justify-end">
            <Button variant="outline" onClick={doExport}>
              <Download className="mr-2 h-4 w-4" /> 导出 CSV
            </Button>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">告警级别</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">告警内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">指标编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">指标值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">处理状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">触发时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  list.map((row, idx) => (
                    <tr key={row.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <Badge variant={row.alertLevel === 'critical' ? 'destructive' : 'secondary'}>
                          {levelLabel(row.alertLevel)}
                        </Badge>
                      </td>
                      <td className="max-w-[320px] truncate px-4 py-3 text-sm" title={row.alertContent}>
                        {row.alertContent || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.metricCode || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row.metricValue !== undefined && row.metricValue !== null
                          ? String(row.metricValue)
                          : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={row.isProcessed ? 'default' : 'destructive'}>
                          {row.isProcessed ? '已处理' : '未处理'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.triggeredAt)}</td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={row.isProcessed}
                          onClick={() => openHandle(row)}
                        >
                          处理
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
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={handleOpen} onOpenChange={setHandleOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>处理告警</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">告警内容</div>
              <div className="mt-1 break-all">{handleRow?.alertContent || '-'}</div>
            </div>
            <div className="space-y-2">
              <Label>处理备注</Label>
              <Input
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="请输入处理说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHandleOpen(false)}>
              取消
            </Button>
            <Button onClick={submitHandle} disabled={submitting}>
              确认处理
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
