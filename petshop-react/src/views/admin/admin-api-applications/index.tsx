import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Ban, Eye, PlayCircle, RefreshCw, RotateCcw, Search } from 'lucide-react'
import {
  getApplications,
  updateApplicationStatus,
  type ApiApplicationDTO,
} from '@/api/open-api/application'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { value: 'pending', label: '待审核' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'suspended', label: '已暂停' },
]

const appTypeOptions = [
  { value: 'internal', label: '内部应用' },
  { value: 'external', label: '外部应用' },
  { value: 'partner', label: '合作伙伴应用' },
]

const statusMeta: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' | 'outline' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  suspended: { label: '已暂停', variant: 'secondary' },
}

const appTypeLabel = (type?: string) =>
  appTypeOptions.find((item) => item.value === type)?.label || type || '-'

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

export default function AdminApiApplicationsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<ApiApplicationDTO[]>([])
  const [filters, setFilters] = useState({ status: 'all', appType: 'all' })
  const [appliedFilters, setAppliedFilters] = useState({ status: 'all', appType: 'all' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [confirmRow, setConfirmRow] = useState<ApiApplicationDTO | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getApplications({
        status: appliedFilters.status === 'all' ? undefined : appliedFilters.status,
      })
      setList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载应用列表失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [appliedFilters, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredList = useMemo(() => {
    return list.filter((item) => {
      if (appliedFilters.appType !== 'all' && item.appType !== appliedFilters.appType) return false
      return true
    })
  }, [list, appliedFilters.appType])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredList.slice(start, start + pageSize)
  }, [filteredList, page, pageSize])

  useEffect(() => {
    setPage(1)
  }, [filteredList.length])

  const handleSearch = () => {
    setAppliedFilters({ ...filters })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    const reset = { status: 'all', appType: 'all' }
    setFilters(reset)
    setAppliedFilters(reset)
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleView = (row: ApiApplicationDTO) => {
    navigate(`/admin/api-management/applications/audit?id=${row.id}`)
  }

  const handleAudit = (row: ApiApplicationDTO) => {
    navigate(`/admin/api-management/applications/audit?id=${row.id}&action=audit`)
  }

  const openStatusConfirm = (row: ApiApplicationDTO) => {
    setConfirmRow(row)
    setConfirmOpen(true)
  }

  const handleStatusChange = async () => {
    if (!confirmRow) return
    const targetStatus = confirmRow.status === 'suspended' ? 'approved' : 'suspended'
    setStatusSaving(true)
    try {
      await updateApplicationStatus(confirmRow.id, targetStatus)
      toast.success(targetStatus === 'suspended' ? '应用已暂停' : '应用已恢复')
      setConfirmOpen(false)
      setConfirmRow(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('更新应用状态失败')
    } finally {
      setStatusSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">应用管理</CardTitle>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Select
              value={filters.status}
              onValueChange={(v) => setFilters({ ...filters, status: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {statusOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.appType}
              onValueChange={(v) => setFilters({ ...filters, appType: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {appTypeOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2 md:col-span-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>应用名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>所有者</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>回调地址</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    加载中...
                  </TableCell>
                </TableRow>
              ) : pagedList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              ) : (
                pagedList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{row.name || '-'}</div>
                      <div className="max-w-[240px] truncate text-xs text-muted-foreground">
                        {row.description || '-'}
                      </div>
                    </TableCell>
                    <TableCell>{appTypeLabel(row.appType)}</TableCell>
                    <TableCell>
                      {row.ownerId ?? '-'}
                      {row.ownerType ? `（${row.ownerType}）` : ''}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusMeta[row.status]?.variant || 'outline'}>
                        {statusMeta[row.status]?.label || row.status || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[240px] truncate">{row.callbackUrl || '-'}</TableCell>
                    <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                          <Eye className="mr-1 h-4 w-4" /> 详情
                        </Button>
                        {row.status === 'pending' ? (
                          <Button size="sm" onClick={() => handleAudit(row)}>
                            审核
                          </Button>
                        ) : null}
                        {row.status === 'approved' || row.status === 'suspended' ? (
                          <Button size="sm" variant="outline" onClick={() => openStatusConfirm(row)}>
                            {row.status === 'suspended' ? (
                              <>
                                <PlayCircle className="mr-1 h-4 w-4" /> 恢复
                              </>
                            ) : (
                              <>
                                <Ban className="mr-1 h-4 w-4" /> 暂停
                              </>
                            )}
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <DataPagination
            className="mt-4"
            currentPage={page}
            pageSize={pageSize}
            total={filteredList.length}
            onPageChange={setPage}
            onSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
            showJumper
          />
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmRow?.status === 'suspended' ? '恢复应用' : '暂停应用'}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {confirmRow?.status === 'suspended'
              ? `确定要恢复应用「${confirmRow?.name || confirmRow?.id}」吗？`
              : `确定要暂停应用「${confirmRow?.name || confirmRow?.id}」吗？`}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              取消
            </Button>
            <Button onClick={handleStatusChange} disabled={statusSaving}>
              {statusSaving ? '处理中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
