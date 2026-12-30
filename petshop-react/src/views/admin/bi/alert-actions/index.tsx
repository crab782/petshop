import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Download, Eye, CheckCircle2, Undo2 } from 'lucide-react'
import {
  getAlertActions,
  getAlertActionDetail,
  confirmAlertAction,
  undoAlertAction,
  getAlertActionStats,
} from '@/api/bi/realtime'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal, formatDateTime, exportCsv, MapDataTable } from '../components/utils'

export default function BiAlertActionsPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<Record<string, any>>({})
  const [filters, setFilters] = useState({
    actionType: '',
    targetType: '',
    isConfirmed: '',
    isUndone: '',
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detail, setDetail] = useState<Record<string, any> | null>(null)

  const [undoOpen, setUndoOpen] = useState(false)
  const [undoRow, setUndoRow] = useState<any>(null)
  const [undoReason, setUndoReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadStats = useCallback(async () => {
    try {
      const st = await getAlertActionStats()
      setStats(st || {})
    } catch {
      setStats({})
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAlertActions({
        current: page,
        size: pageSize,
        actionType: filters.actionType.trim() || undefined,
        targetType: filters.targetType.trim() || undefined,
        isConfirmed: filters.isConfirmed === '' ? undefined : filters.isConfirmed === 'true',
        isUndone: filters.isUndone === '' ? undefined : filters.isUndone === 'true',
      })
      setList(toList(res))
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('加载预警处置记录失败')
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

  const openDetail = async (row: any) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailLoading(true)
    try {
      const res = await getAlertActionDetail(row.id)
      setDetail((res as Record<string, any>) || {})
    } catch {
      toast.error('加载处置详情失败')
    } finally {
      setDetailLoading(false)
    }
  }

  const confirm = async (row: any) => {
    if (!window.confirm(`确定确认处置记录 #${row.id} 吗？`)) return
    try {
      await confirmAlertAction(row.id, '管理员确认')
      toast.success('确认成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('确认失败')
    }
  }

  const openUndo = (row: any) => {
    setUndoRow(row)
    setUndoReason('')
    setUndoOpen(true)
  }

  const submitUndo = async () => {
    if (!undoRow) return
    if (!undoReason.trim()) {
      toast.warning('请输入撤销原因')
      return
    }
    setSubmitting(true)
    try {
      await undoAlertAction(undoRow.id, undoReason.trim())
      toast.success('撤销成功')
      setUndoOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('撤销失败')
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
      '预警处置记录',
      ['ID', '告警日志ID', '处置类型', '目标类型', '目标ID', '执行人', '执行时间', '已确认', '已撤销', '处置原因'],
      list.map((r) => [
        r.id ?? '',
        r.alertLogId ?? '',
        r.actionType ?? '',
        r.targetType ?? '',
        r.targetId ?? '',
        r.executorName ?? '',
        formatDateTime(r.executeTime),
        r.isConfirmed ? '是' : '否',
        r.isUndone ? '是' : '否',
        r.actionReason ?? '',
      ]),
    )
    toast.success('导出成功')
  }

  const statCards = [
    { key: 'total', label: '处置总数' },
    { key: 'confirmed', label: '已确认' },
    { key: 'unconfirmed', label: '待确认' },
    { key: 'undone', label: '已撤销' },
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
            <Input
              value={filters.actionType}
              onChange={(e) => {
                setFilters({ ...filters, actionType: e.target.value })
                setPage(1)
              }}
              placeholder="处置类型"
            />
            <Input
              value={filters.targetType}
              onChange={(e) => {
                setFilters({ ...filters, targetType: e.target.value })
                setPage(1)
              }}
              placeholder="目标类型"
            />
            <Select
              value={filters.isConfirmed || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, isConfirmed: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="确认状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部确认状态</SelectItem>
                <SelectItem value="true">已确认</SelectItem>
                <SelectItem value="false">未确认</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.isUndone || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, isUndone: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="撤销状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部撤销状态</SelectItem>
                <SelectItem value="true">已撤销</SelectItem>
                <SelectItem value="false">未撤销</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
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
                  setFilters({ actionType: '', targetType: '', isConfirmed: '', isUndone: '' })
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
                  <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">告警日志ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">处置类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">目标类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">目标ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">执行人</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">执行时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">确认</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">撤销</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">处置原因</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  list.map((row, idx) => (
                    <tr key={row.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.alertLogId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.actionType || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.targetType || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.targetId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.executorName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.executeTime)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.isConfirmed ? 'default' : 'secondary'}>
                          {row.isConfirmed ? '已确认' : '未确认'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={row.isUndone ? 'destructive' : 'secondary'}>
                          {row.isUndone ? '已撤销' : '未撤销'}
                        </Badge>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-sm" title={row.actionReason}>
                        {row.actionReason || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Button size="sm" variant="outline" onClick={() => openDetail(row)}>
                            <Eye className="mr-1 h-4 w-4" /> 详情
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={row.isConfirmed || row.isUndone}
                            onClick={() => confirm(row)}
                          >
                            <CheckCircle2 className="mr-1 h-4 w-4" /> 确认
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={row.isUndone}
                            onClick={() => openUndo(row)}
                          >
                            <Undo2 className="mr-1 h-4 w-4" /> 撤销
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>处置详情</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <MapDataTable title="详情数据" data={detail} />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={undoOpen} onOpenChange={setUndoOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>撤销处置</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">处置记录</div>
              <div className="mt-1">
                #{undoRow?.id} · {undoRow?.actionType || '-'} · {undoRow?.targetType || '-'} #
                {undoRow?.targetId ?? '-'}
              </div>
            </div>
            <div className="space-y-2">
              <Label>撤销原因</Label>
              <Input
                value={undoReason}
                onChange={(e) => setUndoReason(e.target.value)}
                placeholder="请输入撤销原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUndoOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={submitUndo} disabled={submitting}>
              确认撤销
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
