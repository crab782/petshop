import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Download, RefreshCw, RotateCcw, Search } from 'lucide-react'
import {
  getOperationLogPage,
  exportOperationLog,
  type OperationLogItem,
  type OperationLogQuery,
} from '@/api/audit'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Textarea } from '@/components/ui/Textarea'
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

interface FilterForm {
  operatorName: string
  operationModule: string
  operationType: string
  status: string
}

const emptyFilters: FilterForm = {
  operatorName: '',
  operationModule: '',
  operationType: '',
  status: '',
}

const moduleOptions = [
  { value: 'USER', label: '用户管理' },
  { value: 'MERCHANT', label: '商家管理' },
  { value: 'PRODUCT', label: '商品管理' },
  { value: 'SERVICE', label: '服务管理' },
  { value: 'ORDER', label: '订单管理' },
]

const typeOptions = [
  { value: 'CREATE', label: '创建' },
  { value: 'UPDATE', label: '修改' },
  { value: 'DELETE', label: '删除' },
  { value: 'QUERY', label: '查询' },
  { value: 'EXPORT', label: '导出' },
]

function extractList(res: any): OperationLogItem[] {
  if (Array.isArray(res)) return res
  return res?.list ?? res?.records ?? res?.rows ?? res?.data ?? []
}

function extractTotal(res: any, fallback: number): number {
  if (Array.isArray(res)) return res.length
  const total = Number(res?.total ?? res?.totalCount ?? fallback)
  return Number.isFinite(total) ? total : fallback
}

function csvCell(value: any): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function downloadCsv(rows: OperationLogItem[]) {
  const headers = [
    'ID',
    '操作人员',
    '操作模块',
    '操作类型',
    '操作描述',
    '请求方法',
    '请求URL',
    'IP地址',
    '状态',
    '耗时(ms)',
    '操作时间',
  ]
  const lines = rows.map((row) =>
    [
      row.id,
      row.operatorName,
      row.operationModule,
      row.operationType,
      row.operationDescription,
      row.requestMethod,
      row.requestUrl,
      row.ipAddress,
      row.status,
      row.executionTime,
      row.createdAt,
    ]
      .map(csvCell)
      .join(',')
  )
  const csv = [headers.map(csvCell).join(','), ...lines].join('\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `操作日志_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminAuditOperationLogPage() {
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [list, setList] = useState<OperationLogItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filters, setFilters] = useState<FilterForm>(emptyFilters)
  const [appliedFilters, setAppliedFilters] = useState<FilterForm>(emptyFilters)
  const [tick, setTick] = useState(0)
  const [detailOpen, setDetailOpen] = useState(false)
  const [currentRow, setCurrentRow] = useState<OperationLogItem | null>(null)

  const buildQuery = useCallback(
    (pageNum = page, size = pageSize, values = appliedFilters): OperationLogQuery => ({
      operatorName: values.operatorName.trim() || undefined,
      operationModule: values.operationModule || undefined,
      operationType: values.operationType || undefined,
      status: values.status || undefined,
      pageNum,
      pageSize: size,
    }),
    [page, pageSize, appliedFilters]
  )

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getOperationLogPage(buildQuery())
      setList(extractList(res))
      setTotal(extractTotal(res, 0))
    } catch {
      toast.error('查询操作日志失败')
    } finally {
      setLoading(false)
    }
  }, [buildQuery, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleQuery = () => {
    setPage(1)
    setAppliedFilters({ ...filters })
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setFilters(emptyFilters)
    setAppliedFilters(emptyFilters)
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await exportOperationLog(buildQuery(1, 1000, filters))
      const rows = extractList(res)
      downloadCsv(rows)
      toast.success(`已导出 ${rows.length} 条操作日志`)
    } catch {
      toast.error('导出操作日志失败')
    } finally {
      setExporting(false)
    }
  }

  const openDetail = (row: OperationLogItem) => {
    setCurrentRow(row)
    setDetailOpen(true)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">操作日志</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button variant="secondary" size="sm" loading={exporting} onClick={handleExport}>
                {!exporting && <Download className="mr-2 h-4 w-4" />} 导出
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label className="whitespace-nowrap">操作人员</Label>
              <Input
                className="w-40"
                value={filters.operatorName}
                onChange={(e) => setFilters({ ...filters, operatorName: e.target.value })}
                placeholder="请输入操作人员"
              />
            </div>
            <div className="space-y-2">
              <Label className="whitespace-nowrap">操作模块</Label>
              <Select
                value={filters.operationModule}
                onValueChange={(v) => setFilters({ ...filters, operationModule: v })}
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  {moduleOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="whitespace-nowrap">操作类型</Label>
              <Select
                value={filters.operationType}
                onValueChange={(v) => setFilters({ ...filters, operationType: v })}
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  {typeOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="whitespace-nowrap">状态</Label>
              <Select
                value={filters.status}
                onValueChange={(v) => setFilters({ ...filters, status: v })}
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  <SelectItem value="success">成功</SelectItem>
                  <SelectItem value="failure">失败</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleQuery}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium w-20">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作人员</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">模块</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">IP 地址</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">耗时 (ms)</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作时间</th>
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
                      暂无操作日志
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id}</td>
                      <td className="px-4 py-3 text-sm">{row.operatorName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.operationModule || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.operationType || '-'}</td>
                      <td
                        className="max-w-64 truncate px-4 py-3 text-sm"
                        title={row.operationDescription}
                      >
                        {row.operationDescription || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.ipAddress || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.status === 'success' ? 'success' : 'destructive'}>
                          {row.status === 'success' ? '成功' : '失败'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{row.executionTime ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.createdAt || '-'}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => openDetail(row)}>
                          详情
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>操作日志详情</DialogTitle>
          </DialogHeader>
          {currentRow ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">操作人员</Label>
                <div className="text-sm">{currentRow.operatorName || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">操作模块</Label>
                <div className="text-sm">{currentRow.operationModule || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">操作类型</Label>
                <div className="text-sm">{currentRow.operationType || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">状态</Label>
                <div className="text-sm">
                  {currentRow.status === 'success' ? '成功' : '失败'}
                  {currentRow.responseCode ? `（${currentRow.responseCode}）` : ''}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">请求 URL</Label>
                <div className="break-all text-sm">{currentRow.requestUrl || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">请求方法</Label>
                <div className="text-sm">{currentRow.requestMethod || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">IP 地址</Label>
                <div className="text-sm">{currentRow.ipAddress || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">耗时</Label>
                <div className="text-sm">{currentRow.executionTime ?? '-'} ms</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">操作时间</Label>
                <div className="text-sm">{currentRow.createdAt || '-'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">操作对象</Label>
                <div className="text-sm">
                  {currentRow.operationTargetName || currentRow.operationTargetId || '-'}
                </div>
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-muted-foreground">操作描述</Label>
                <div className="text-sm">{currentRow.operationDescription || '-'}</div>
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-muted-foreground">请求参数</Label>
                <Textarea
                  className="h-32 resize-none bg-muted"
                  value={currentRow.requestParams || ''}
                  readOnly
                />
              </div>
              {currentRow.errorMessage ? (
                <div className="col-span-2 space-y-1">
                  <Label className="text-muted-foreground">错误信息</Label>
                  <div className="break-all text-sm text-destructive">{currentRow.errorMessage}</div>
                </div>
              ) : null}
            </div>
          ) : null}
          <DialogFooter>
            <Button onClick={() => setDetailOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
