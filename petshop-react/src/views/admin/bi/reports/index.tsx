import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Eye, Trash2, Clock, Share2, Download } from 'lucide-react'
import { getReports, deleteReport, exportReport, shareReport } from '@/api/bi/reports'
import type { Report } from '@/api/bi/reports'
import { downloadBlob, formatDateTime, StatusBadge, toList, toTotal } from '../components/utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const reportTypeLabel: Record<string, string> = {
  daily: '日报',
  weekly: '周报',
  monthly: '月报',
  quarterly: '季报',
  yearly: '年报',
  custom: '自定义',
}

const domainOptions = [
  { value: 'sales', label: '销售' },
  { value: 'user', label: '用户' },
  { value: 'product', label: '商品' },
  { value: 'operation', label: '运营' },
  { value: 'finance', label: '财务' },
]

const exportExt: Record<string, string> = { excel: 'xlsx', pdf: 'pdf', csv: 'csv' }

export default function BiReportsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Report[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filters, setFilters] = useState({ keyword: '', reportType: 'all', businessDomain: 'all' })
  const [tick, setTick] = useState(0)

  const [exportOpen, setExportOpen] = useState(false)
  const [exportTarget, setExportTarget] = useState<Report | null>(null)
  const [exportFormat, setExportFormat] = useState<'excel' | 'pdf' | 'csv'>('excel')
  const [exporting, setExporting] = useState(false)

  const [shareOpen, setShareOpen] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  const [sharing, setSharing] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getReports({
        current: page,
        size: pageSize,
        reportType: filters.reportType === 'all' ? undefined : filters.reportType,
        businessDomain: filters.businessDomain === 'all' ? undefined : filters.businessDomain,
        keyword: filters.keyword || undefined,
      })
      setList(toList(res) as Report[])
      setTotal(toTotal(res, toList(res).length))
    } catch {
      toast.error('加载报表失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleDelete = async (row: Report) => {
    if (!window.confirm(`确定删除报表「${row.reportName || row.id}」吗？`)) return
    try {
      await deleteReport(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const openExport = (row: Report) => {
    setExportTarget(row)
    setExportFormat('excel')
    setExportOpen(true)
  }

  const handleExport = async () => {
    if (!exportTarget) return
    setExporting(true)
    try {
      const blob: any = await exportReport(exportTarget.id, exportFormat)
      downloadBlob(blob, `${exportTarget.reportName || `report_${exportTarget.id}`}.${exportExt[exportFormat]}`)
      toast.success('导出成功')
      setExportOpen(false)
    } catch {
      toast.error('导出失败')
    } finally {
      setExporting(false)
    }
  }

  const handleShare = async (row: Report) => {
    setSharing(true)
    try {
      const res: any = await shareReport(row.id, {})
      const url = res?.shareUrl || ''
      setShareUrl(url)
      setShareOpen(true)
      toast.success('分享链接已生成')
    } catch {
      toast.error('生成分享链接失败')
    } finally {
      setSharing(false)
    }
  }

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success('已复制分享链接')
    } catch {
      toast.error('复制失败')
    }
  }

  return (
    <div className="bi-reports space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.keyword}
                onChange={(e) => {
                  setFilters({ ...filters, keyword: e.target.value })
                  setPage(1)
                }}
                onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)}
                placeholder="报表名称/关键字"
                className="pl-9"
              />
            </div>
            <Select
              value={filters.reportType || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, reportType: v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {Object.keys(reportTypeLabel).map((k) => (
                  <SelectItem key={k} value={k}>
                    {reportTypeLabel[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.businessDomain || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, businessDomain: v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部业务域" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部业务域</SelectItem>
                {domainOptions.map((d) => (
                  <SelectItem key={d.value} value={d.value}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ keyword: '', reportType: 'all', businessDomain: 'all' })
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => navigate('/admin/bi/reports/create')}>
                <Plus className="mr-2 h-4 w-4" /> 新建报表
              </Button>
              <Button variant="outline" onClick={() => navigate('/admin/bi/reports/scheduled')}>
                <Clock className="mr-2 h-4 w-4" /> 定期报表
              </Button>
            </div>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>

          <div className="overflow-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">报表名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">业务域</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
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
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.reportName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{reportTypeLabel[row.reportType || ''] || row.reportType || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {domainOptions.find((d) => d.value === row.businessDomain)?.label || row.businessDomain || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge value={row.status || '-'} />
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-sm">{row.description || '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => navigate(`/admin/bi/reports/view?id=${row.id}`)}>
                            <Eye className="mr-1 h-4 w-4" /> 查看
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => navigate(`/admin/bi/reports/create?id=${row.id}`)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openExport(row)}>
                            <Download className="mr-1 h-4 w-4" /> 导出
                          </Button>
                          <Button size="sm" variant="outline" disabled={sharing} onClick={() => handleShare(row)}>
                            <Share2 className="mr-1 h-4 w-4" /> 分享
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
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

      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>导出报表</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">报表：{exportTarget?.reportName || '-'}</div>
            <div className="space-y-2">
              <Label>导出格式</Label>
              <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as 'excel' | 'pdf' | 'csv')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportOpen(false)}>
              取消
            </Button>
            <Button onClick={handleExport} disabled={exporting}>
              {exporting ? '导出中...' : '确认导出'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分享报表</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label>分享链接</Label>
            <Input value={shareUrl} readOnly />
            {shareUrl && (
              <Button variant="outline" size="sm" onClick={copyShareUrl}>
                复制链接
              </Button>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShareOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
