import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Download, Search, Eye } from 'lucide-react'
import { getCollectionLogs } from '@/api/bi/collection'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'
import {
  toList,
  toTotal,
  safeNumber,
  formatNumber,
  formatDateTime,
  exportCsv,
  StatusBadge,
} from '../components/utils'

const statusOptions = [
  { value: 'success', label: '成功' },
  { value: 'partial', label: '部分成功' },
  { value: 'failed', label: '失败' },
]

export default function BiCollectionLogsPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [filters, setFilters] = useState({
    taskType: '',
    status: '',
    startTime: '',
    endTime: '',
  })
  const [query, setQuery] = useState({
    taskType: '',
    status: '',
    startTime: '',
    endTime: '',
  })
  const [detailOpen, setDetailOpen] = useState(false)
  const [current, setCurrent] = useState<any>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getCollectionLogs({
        current: page,
        size: pageSize,
        taskType: query.taskType || undefined,
        status: query.status || undefined,
        startTime: query.startTime || undefined,
        endTime: query.endTime || undefined,
      })
      setList(toList(res))
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('加载采集日志失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, query, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const stats = useMemo(() => {
    const recordCount = list.reduce((sum, r) => sum + safeNumber(r?.recordCount), 0)
    const successCount = list.reduce((sum, r) => sum + safeNumber(r?.successCount), 0)
    const failedCount = list.reduce((sum, r) => sum + safeNumber(r?.failedCount), 0)
    const successLogs = list.filter((r) => /success/i.test(String(r?.collectionStatus ?? ''))).length
    const failedLogs = list.filter((r) => /fail|error/i.test(String(r?.collectionStatus ?? ''))).length
    return [
      { label: '日志总数', value: formatNumber(total) },
      { label: '采集记录总数', value: formatNumber(recordCount) },
      { label: '成功条数', value: formatNumber(successCount) },
      { label: '失败条数', value: formatNumber(failedCount) },
      { label: '成功日志', value: formatNumber(successLogs) },
      { label: '失败日志', value: formatNumber(failedLogs) },
    ]
  }, [list, total])

  const handleSearch = () => {
    setPage(1)
    setQuery({ ...filters })
  }

  const handleReset = () => {
    const empty = { taskType: '', status: '', startTime: '', endTime: '' }
    setFilters(empty)
    setQuery(empty)
    setPage(1)
  }

  const handleExport = () => {
    const headers = [
      '日志ID',
      '任务ID',
      '采集类型',
      '数据源类型',
      '记录数',
      '成功数',
      '失败数',
      '状态',
      '错误信息',
      '开始时间',
      '结束时间',
      '创建时间',
    ]
    const rows = list.map((r: any) => [
      r?.id ?? '',
      r?.taskId ?? '',
      r?.collectionType ?? '',
      r?.sourceType ?? '',
      r?.recordCount ?? 0,
      r?.successCount ?? 0,
      r?.failedCount ?? 0,
      r?.collectionStatus ?? '',
      r?.errorMessage ?? '',
      formatDateTime(r?.collectionStartTime),
      formatDateTime(r?.collectionEndTime),
      formatDateTime(r?.createdAt),
    ])
    exportCsv('采集日志', headers, rows)
    toast.success('导出成功')
  }

  const openDetail = (row: any) => {
    setCurrent(row)
    setDetailOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="mt-1 text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
            <div className="space-y-2">
              <Label>任务类型</Label>
              <Input
                value={filters.taskType}
                onChange={(e) => setFilters({ ...filters, taskType: e.target.value })}
                placeholder="请输入任务类型"
              />
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={filters.status || 'all'}
                onValueChange={(v) => setFilters({ ...filters, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {statusOptions.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>开始时间</Label>
              <Input
                type="datetime-local"
                value={filters.startTime}
                onChange={(e) => setFilters({ ...filters, startTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>结束时间</Label>
              <Input
                type="datetime-local"
                value={filters.endTime}
                onChange={(e) => setFilters({ ...filters, endTime: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                刷新
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> 导出 CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">任务 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">采集类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">数据源类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">记录数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">成功数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">失败数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">开始时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">结束时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      暂无采集日志
                    </td>
                  </tr>
                ) : (
                  list.map((row: any, idx: number) => (
                    <tr key={row?.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row?.taskId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.collectionType ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.sourceType ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.recordCount)}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.successCount)}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.failedCount)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge value={row?.collectionStatus ?? '-'} />
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row?.collectionStartTime)}</td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row?.collectionEndTime)}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => openDetail(row)}>
                          <Eye className="mr-1 h-4 w-4" /> 详情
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>采集日志详情</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            {[
              { label: '日志 ID', value: current?.id ?? '-' },
              { label: '任务 ID', value: current?.taskId ?? '-' },
              { label: '采集类型', value: current?.collectionType ?? '-' },
              { label: '数据源类型', value: current?.sourceType ?? '-' },
              { label: '记录数', value: formatNumber(current?.recordCount) },
              { label: '成功数', value: formatNumber(current?.successCount) },
              { label: '失败数', value: formatNumber(current?.failedCount) },
              { label: '状态', value: <StatusBadge value={current?.collectionStatus ?? '-'} /> },
              { label: '开始时间', value: formatDateTime(current?.collectionStartTime) },
              { label: '结束时间', value: formatDateTime(current?.collectionEndTime) },
              { label: '创建时间', value: formatDateTime(current?.createdAt) },
            ].map((item, idx) => (
              <div key={item.label ?? idx} className="rounded-lg border p-3">
                <div className="text-xs text-muted-foreground">{item.label}</div>
                <div className="mt-1 break-all text-sm">{item.value}</div>
              </div>
            ))}
            {current?.errorMessage ? (
              <div className="rounded-lg border p-3 md:col-span-2">
                <div className="text-xs text-muted-foreground">错误信息</div>
                <div className="mt-1 break-all text-sm text-destructive">{current.errorMessage}</div>
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
