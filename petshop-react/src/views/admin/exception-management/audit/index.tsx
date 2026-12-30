import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Download, Loader2, Eye } from 'lucide-react'
import {
  getExceptionAuditLogs,
  getExceptionAuditLogDetail,
  exportAuditLogs,
  type ExceptionAuditLog,
} from '@/api/admin/exception-management'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal, formatDateTime, toDateStart, toDateEnd, downloadExportData } from '../shared'

const ALL = 'ALL'

const operationOptions = [
  { value: 'CREATE', label: '创建' },
  { value: 'UPDATE', label: '更新' },
  { value: 'DELETE', label: '删除' },
  { value: 'ASSIGN', label: '分配' },
  { value: 'ESCALATE', label: '升级' },
  { value: 'RESOLVE', label: '解决' },
  { value: 'CLOSE', label: '关闭' },
  { value: 'NOTIFY', label: '通知' },
  { value: 'COMPENSATE', label: '补偿' },
  { value: 'EXPORT', label: '导出' },
  { value: 'IMPORT', label: '导入' },
  { value: 'APPROVE', label: '审批通过' },
  { value: 'REJECT', label: '审批拒绝' },
]

const resultOptions = [
  { value: 'SUCCESS', label: '成功' },
  { value: 'FAILURE', label: '失败' },
  { value: 'PARTIAL', label: '部分成功' },
]

const riskVariant = (risk?: string) => {
  if (risk === 'CRITICAL' || risk === 'HIGH') return 'destructive' as const
  if (risk === 'MEDIUM') return 'warning' as const
  return 'secondary' as const
}

const operationLabel = (value?: string) =>
  operationOptions.find((opt) => opt.value === value)?.label ?? value ?? '-'

export default function ExceptionAuditPage() {
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<ExceptionAuditLog[]>([])
  const [total, setTotal] = useState(0)
  const [pageNum, setPageNum] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [tick, setTick] = useState(0)

  const [exceptionId, setExceptionId] = useState('')
  const [operation, setOperation] = useState('')
  const [result, setResult] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [exporting, setExporting] = useState(false)
  const [detail, setDetail] = useState<ExceptionAuditLog | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadLogs = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getExceptionAuditLogs({
        pageNum,
        pageSize,
        exceptionId: exceptionId.trim() && /^\d+$/.test(exceptionId.trim()) ? Number(exceptionId.trim()) : undefined,
        operation: operation || undefined,
        result: result || undefined,
        startTime: toDateStart(startDate),
        endTime: toDateEnd(endDate),
      })
      setLogs(toList(res) as ExceptionAuditLog[])
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('获取审计日志失败')
      setLogs([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [pageNum, pageSize, exceptionId, operation, result, startDate, endDate, tick])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  const handleSearch = () => {
    setPageNum(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setExceptionId('')
    setOperation('')
    setResult('')
    setStartDate('')
    setEndDate('')
    setPageNum(1)
    setTick((t) => t + 1)
  }

  const handleExport = async () => {
    const ids = logs.map((item) => item.id).filter((id) => id != null)
    if (ids.length === 0) {
      toast.warning('当前没有可导出的审计日志')
      return
    }
    setExporting(true)
    try {
      const data = await exportAuditLogs(ids, 'csv')
      downloadExportData(data, `异常审计日志_${new Date().toISOString().slice(0, 10)}.csv`)
      toast.success('导出成功')
    } catch {
      toast.error('导出失败')
    } finally {
      setExporting(false)
    }
  }

  const openDetail = async (row: ExceptionAuditLog) => {
    setDetail(row)
    setDetailOpen(true)
    setDetailLoading(true)
    try {
      const res: any = await getExceptionAuditLogDetail(row.id)
      if (res && typeof res === 'object') setDetail(res as ExceptionAuditLog)
    } catch {
      toast.error('获取日志详情失败')
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="exception-audit-page space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">审计日志搜索</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-2">
              <Label>异常 ID</Label>
              <Input
                className="w-[140px]"
                type="number"
                placeholder="异常 ID"
                value={exceptionId}
                onChange={(e) => setExceptionId(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>操作类型</Label>
              <Select value={operation || ALL} onValueChange={(v) => setOperation(v === ALL ? '' : v)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {operationOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>操作结果</Label>
              <Select value={result || ALL} onValueChange={(v) => setResult(v === ALL ? '' : v)}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {resultOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>开始日期</Label>
              <Input
                className="w-[160px]"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>结束日期</Label>
              <Input
                className="w-[160px]"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">审计日志列表</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" loading={exporting} onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> 导出
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b">
                  <th className="h-12 px-4 text-left align-middle font-medium">日志编号</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">异常 ID</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作人</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作类型</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作模块</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作结果</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">风险等级</th>
                  <th className="h-12 min-w-[200px] px-4 text-left align-middle font-medium">操作说明</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">IP 地址</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作时间</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> 加载中...
                      </span>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">
                      暂无审计日志
                    </td>
                  </tr>
                ) : (
                  logs.map((row) => (
                    <tr key={row.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 font-mono text-xs">{row.logNo || row.id}</td>
                      <td className="p-4">{row.exceptionId ?? '-'}</td>
                      <td className="p-4">
                        {row.operatorName || '-'}
                        {row.operatorRole && (
                          <span className="ml-1 text-xs text-muted-foreground">({row.operatorRole})</span>
                        )}
                      </td>
                      <td className="p-4">
                        <Badge variant="outline">{operationLabel(row.auditOperation)}</Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{row.operationModule || '-'}</td>
                      <td className="p-4">
                        <Badge variant={row.operationResult === 'FAILURE' ? 'destructive' : 'success'}>
                          {resultOptions.find((opt) => opt.value === row.operationResult)?.label ??
                            row.operationResult ??
                            '-'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {row.riskLevel ? (
                          <Badge variant={riskVariant(row.riskLevel)}>{row.riskLevel}</Badge>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td
                        className="max-w-[220px] truncate p-4 text-muted-foreground"
                        title={row.operationRemark}
                      >
                        {row.operationRemark || '-'}
                      </td>
                      <td className="p-4 font-mono text-xs">{row.operatorIp || '-'}</td>
                      <td className="p-4 text-muted-foreground">{formatDateTime(row.operationTime ?? row.createTime)}</td>
                      <td className="p-4">
                        <Button variant="outline" size="sm" onClick={() => openDetail(row)}>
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
              currentPage={pageNum}
              pageSize={pageSize}
              total={total}
              onPageChange={setPageNum}
              onSizeChange={(size) => {
                setPageSize(size)
                setPageNum(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>审计日志详情 · {detail?.logNo || detail?.id || ''}</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            {detailLoading ? (
              <div className="py-8 text-center text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> 加载中...
                </span>
              </div>
            ) : detail ? (
              <dl className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">日志编号</dt>
                  <dd className="font-mono text-sm">{detail.logNo || '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">异常 ID</dt>
                  <dd>{detail.exceptionId ?? '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">异常编号</dt>
                  <dd className="font-mono text-sm">{detail.exceptionNo || '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作类型</dt>
                  <dd>{operationLabel(detail.auditOperation)}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作人</dt>
                  <dd>
                    {detail.operatorName || '-'}
                    {detail.operatorId ? ` (${detail.operatorId})` : ''}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作模块</dt>
                  <dd>{detail.operationModule || '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作结果</dt>
                  <dd>{detail.operationResult || '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作时间</dt>
                  <dd>{formatDateTime(detail.operationTime ?? detail.createTime)}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作耗时（毫秒）</dt>
                  <dd>{detail.operationDuration ?? '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">是否敏感操作</dt>
                  <dd>{detail.isSensitive ? '是' : '否'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">风险等级</dt>
                  <dd>{detail.riskLevel || '-'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作人 IP</dt>
                  <dd className="font-mono text-sm">{detail.operatorIp || '-'}</dd>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <dt className="text-sm text-muted-foreground">操作说明</dt>
                  <dd className="whitespace-pre-wrap break-all">{detail.operationRemark || '-'}</dd>
                </div>
                {detail.errorMessage && (
                  <div className="space-y-1 md:col-span-2">
                    <dt className="text-sm text-muted-foreground">错误信息</dt>
                    <dd className="whitespace-pre-wrap break-all text-destructive">{detail.errorMessage}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <div className="py-8 text-center text-muted-foreground">暂无日志详情</div>
            )}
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
