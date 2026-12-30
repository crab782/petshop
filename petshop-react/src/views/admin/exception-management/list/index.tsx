import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  ArrowUpCircle,
  UserPlus,
  Download,
  Loader2,
} from 'lucide-react'
import {
  getExceptionList,
  assignException,
  resolveException,
  closeException,
  escalateException,
  exportExceptions,
  type ExceptionRecord,
} from '@/api/admin/exception-management'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'
import {
  toList,
  toTotal,
  formatDateTime,
  toDateStart,
  toDateEnd,
  exceptionStatusOptions,
  exceptionStatusLabel,
  exceptionStatusVariant,
  exceptionLevelOptions,
  exceptionLevelLabel,
  exceptionLevelVariant,
  exceptionTypeOptions,
  exceptionTypeLabel,
  downloadExportData,
} from '../shared'

type ActionType = 'assign' | 'resolve' | 'close' | 'escalate'

const ALL = 'ALL'

const actionMeta: Record<ActionType, { title: string; confirm: string; placeholder: string }> = {
  assign: { title: '分配异常', confirm: '确认分配', placeholder: '请输入分配说明' },
  resolve: { title: '解决异常', confirm: '确认解决', placeholder: '请输入解决方案' },
  close: { title: '关闭异常', confirm: '确认关闭', placeholder: '请输入关闭说明' },
  escalate: { title: '升级异常', confirm: '确认升级', placeholder: '请输入升级原因' },
}

export default function ExceptionListPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<ExceptionRecord[]>([])
  const [total, setTotal] = useState(0)
  const [pageNum, setPageNum] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [tick, setTick] = useState(0)

  const [keyword, setKeyword] = useState('')
  const [exceptionType, setExceptionType] = useState('')
  const [exceptionLevel, setExceptionLevel] = useState('')
  const [status, setStatus] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [actionType, setActionType] = useState<ActionType | null>(null)
  const [actionRow, setActionRow] = useState<ExceptionRecord | null>(null)
  const [actionRemark, setActionRemark] = useState('')
  const [handlerId, setHandlerId] = useState('')
  const [handlerName, setHandlerName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [exporting, setExporting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getExceptionList({
        pageNum,
        pageSize,
        keyword: keyword.trim() || undefined,
        exceptionType: exceptionType ? Number(exceptionType) : undefined,
        exceptionLevel: exceptionLevel ? Number(exceptionLevel) : undefined,
        status: status || undefined,
        businessType: businessType.trim() || undefined,
        startTime: toDateStart(startDate),
        endTime: toDateEnd(endDate),
      })
      setList(toList(res) as ExceptionRecord[])
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('获取异常列表失败')
    } finally {
      setLoading(false)
    }
  }, [pageNum, pageSize, keyword, exceptionType, exceptionLevel, status, businessType, startDate, endDate, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSearch = () => {
    setPageNum(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setKeyword('')
    setExceptionType('')
    setExceptionLevel('')
    setStatus('')
    setBusinessType('')
    setStartDate('')
    setEndDate('')
    setPageNum(1)
    setTick((t) => t + 1)
  }

  const openAction = (type: ActionType, row: ExceptionRecord) => {
    setActionType(type)
    setActionRow(row)
    setActionRemark('')
    setHandlerId(row.handlerId ? String(row.handlerId) : '')
    setHandlerName(row.handlerName ?? '')
  }

  const handleActionConfirm = async () => {
    if (!actionType || !actionRow) return
    const needHandler = actionType === 'assign' || actionType === 'resolve'
    const needHandlerId = needHandler || actionType === 'close'
    if (needHandlerId && (!handlerId.trim() || !/^\d+$/.test(handlerId.trim()))) {
      toast.warning('请输入有效的处理人 ID')
      return
    }
    if (needHandler && !handlerName.trim()) {
      toast.warning('请输入处理人姓名')
      return
    }
    if (!actionRemark.trim()) {
      toast.warning(actionMeta[actionType].placeholder)
      return
    }
    setSubmitting(true)
    try {
      if (actionType === 'assign') {
        await assignException(actionRow.id, {
          handlerId: Number(handlerId),
          handlerName: handlerName.trim(),
          remark: actionRemark.trim(),
        })
        toast.success('分配成功')
      } else if (actionType === 'resolve') {
        await resolveException(actionRow.id, {
          solution: actionRemark.trim(),
          handlerId: Number(handlerId),
          handlerName: handlerName.trim(),
        })
        toast.success('解决成功')
      } else if (actionType === 'close') {
        await closeException(actionRow.id, {
          remark: actionRemark.trim(),
          handlerId: Number(handlerId),
        })
        toast.success('关闭成功')
      } else {
        await escalateException(actionRow.id, { reason: actionRemark.trim() })
        toast.success('升级成功')
      }
      setActionType(null)
      setActionRow(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = async () => {
    const ids = selectedIds.length > 0 ? selectedIds : list.map((row) => row.id).filter((id) => id != null)
    if (ids.length === 0) {
      toast.warning('当前没有可导出的异常记录')
      return
    }
    setExporting(true)
    try {
      const data = await exportExceptions(ids, 'csv')
      downloadExportData(data, `异常数据_${new Date().toISOString().slice(0, 10)}.csv`)
      toast.success('导出成功')
    } catch {
      toast.error('导出失败')
    } finally {
      setExporting(false)
    }
  }

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const toggleSelectAll = () => {
    const pageIds = list.map((row) => row.id)
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))
    setSelectedIds(allSelected ? selectedIds.filter((id) => !pageIds.includes(id)) : Array.from(new Set([...selectedIds, ...pageIds])))
  }

  const allSelected = list.length > 0 && list.every((row) => selectedIds.includes(row.id))

  return (
    <div className="space-y-6 exception-list-page">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">异常搜索</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-2">
              <Label>关键字</Label>
              <Input
                className="w-[220px]"
                placeholder="异常标题 / 编号 / 描述"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>异常类型</Label>
              <Select
                value={exceptionType || ALL}
                onValueChange={(v) => setExceptionType(v === ALL ? '' : v)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {exceptionTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>异常等级</Label>
              <Select
                value={exceptionLevel || ALL}
                onValueChange={(v) => setExceptionLevel(v === ALL ? '' : v)}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {exceptionLevelOptions.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>状态</Label>
              <Select value={status || ALL} onValueChange={(v) => setStatus(v === ALL ? '' : v)}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {exceptionStatusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>业务类型</Label>
              <Input
                className="w-[140px]"
                placeholder="order / service"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
              />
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
            <CardTitle className="text-lg">异常列表</CardTitle>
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
                  <th className="h-12 w-[50px] px-4 text-left align-middle font-medium">
                    <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} />
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">异常编号</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">异常类型</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">等级</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">状态</th>
                  <th className="h-12 min-w-[200px] px-4 text-left align-middle font-medium">标题</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">业务类型</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">发生时间</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">处理人</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> 加载中...
                      </span>
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      暂无异常记录
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4">
                        <Checkbox
                          checked={selectedIds.includes(row.id)}
                          onCheckedChange={() => toggleSelect(row.id)}
                        />
                      </td>
                      <td className="p-4 font-mono text-xs">{row.exceptionNo || row.id}</td>
                      <td className="p-4">{exceptionTypeLabel(row.exceptionType)}</td>
                      <td className="p-4">
                        <Badge variant={exceptionLevelVariant(row.exceptionLevel)}>
                          {exceptionLevelLabel(row.exceptionLevel)}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant={exceptionStatusVariant(row.exceptionStatus)}>
                          {exceptionStatusLabel(row.exceptionStatus)}
                        </Badge>
                      </td>
                      <td className="max-w-[240px] truncate p-4 font-medium" title={row.title}>
                        {row.title || '-'}
                      </td>
                      <td className="p-4 text-muted-foreground">{row.businessType || '-'}</td>
                      <td className="p-4 text-muted-foreground">{formatDateTime(row.occurTime)}</td>
                      <td className="p-4 text-muted-foreground">{row.handlerName || '-'}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button variant="outline" size="sm" onClick={() => navigate(`/admin/exceptions/${row.id}`)}>
                            <Eye className="mr-1 h-4 w-4" /> 详情
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => openAction('assign', row)}>
                            <UserPlus className="mr-1 h-4 w-4" /> 分配
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => openAction('resolve', row)}>
                            <CheckCircle className="mr-1 h-4 w-4" /> 解决
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => openAction('close', row)}>
                            <XCircle className="mr-1 h-4 w-4" /> 关闭
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => openAction('escalate', row)}>
                            <ArrowUpCircle className="mr-1 h-4 w-4" /> 升级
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

      <Dialog open={actionType !== null} onOpenChange={(open) => !open && setActionType(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{actionType ? `${actionMeta[actionType].title}${actionRow?.exceptionNo ? ` · ${actionRow.exceptionNo}` : ''}` : ''}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {(actionType === 'assign' || actionType === 'resolve') && (
              <>
                <div className="space-y-2">
                  <Label>处理人 ID</Label>
                  <Input
                    type="number"
                    placeholder="请输入处理人 ID"
                    value={handlerId}
                    onChange={(e) => setHandlerId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>处理人姓名</Label>
                  <Input
                    placeholder="请输入处理人姓名"
                    value={handlerName}
                    onChange={(e) => setHandlerName(e.target.value)}
                  />
                </div>
              </>
            )}
            {actionType === 'close' && (
              <div className="space-y-2">
                <Label>处理人 ID</Label>
                <Input
                  type="number"
                  placeholder="请输入处理人 ID"
                  value={handlerId}
                  onChange={(e) => setHandlerId(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>{actionType === 'escalate' ? '升级原因' : '处理说明'}</Label>
              <textarea
                className="flex min-h-[110px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder={actionType ? actionMeta[actionType].placeholder : ''}
                value={actionRemark}
                onChange={(e) => setActionRemark(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionType(null)}>
              取消
            </Button>
            <Button loading={submitting} onClick={handleActionConfirm}>
              {actionType ? actionMeta[actionType].confirm : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
