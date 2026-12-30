import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import {
  COLLECTION_METHODS,
  COLLECTION_STATUS,
  LOAN_TYPES,
  batchDeleteRecords,
  createRecord,
  deleteRecord,
  getLoanTypeLabel,
  getMethodLabel,
  getRecords,
  getStatistics,
  getStatusColor,
  getStatusLabel,
  updateStatus,
  type CollectionQueryParams,
  type CollectionRecord,
  type CollectionStatistics,
} from '@/api/finance/collection'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Checkbox } from '@/components/ui/Checkbox'
import { Textarea } from '@/components/ui/Textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const formatAmount = (amount: number) => Number(amount || 0).toFixed(2)
const formatDate = (date?: string | null) => {
  if (!date) return '-'
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('zh-CN')
}
const formatDateTime = (dateTime?: string) => {
  if (!dateTime) return '-'
  const d = new Date(dateTime)
  return Number.isNaN(d.getTime()) ? dateTime : d.toLocaleString('zh-CN', { hour12: false })
}

interface CreateForm {
  loanType: string
  loanId: number
  userId: number
  merchantId: number
  overdueAmount: number
  overdueDays: number
  collectionMethod: string
  collectionNote: string
}

const emptyCreateForm: CreateForm = {
  loanType: 'installment',
  loanId: 0,
  userId: 0,
  merchantId: 0,
  overdueAmount: 0,
  overdueDays: 0,
  collectionMethod: 'phone',
  collectionNote: '',
}

export function Records() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [statsLoading, setStatsLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [recordList, setRecordList] = useState<CollectionRecord[]>([])
  const [statistics, setStatistics] = useState<CollectionStatistics | null>(null)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [tick, setTick] = useState(0)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [statusFilter, setStatusFilter] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [userIdFilter, setUserIdFilter] = useState('')
  const [merchantIdFilter, setMerchantIdFilter] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState<CreateForm>(emptyCreateForm)

  const [statusOpen, setStatusOpen] = useState(false)
  const [statusForm, setStatusForm] = useState({ id: 0, status: '', note: '' })

  const loadStatistics = useCallback(async () => {
    setStatsLoading(true)
    try {
      const res = await getStatistics()
      setStatistics(res)
    } catch {
      toast.error('加载催收统计失败')
    } finally {
      setStatsLoading(false)
    }
  }, [])

  const loadRecords = useCallback(async () => {
    setLoading(true)
    try {
      const params: CollectionQueryParams = {}
      if (statusFilter) params.status = statusFilter
      if (methodFilter) params.method = methodFilter
      if (userIdFilter) params.userId = Number(userIdFilter)
      if (merchantIdFilter) params.merchantId = Number(merchantIdFilter)
      const res = await getRecords(params)
      setRecordList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载催收记录失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, methodFilter, userIdFilter, merchantIdFilter, tick])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  useEffect(() => {
    loadStatistics()
  }, [loadStatistics, tick])

  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize
    return recordList.slice(start, start + pageSize)
  }, [recordList, page, pageSize])

  const handleSearch = () => {
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setStatusFilter('')
    setMethodFilter('')
    setUserIdFilter('')
    setMerchantIdFilter('')
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? recordList.map((item) => item.id) : [])
  }

  const handleSelectRow = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const handleCreate = () => {
    setCreateForm({ ...emptyCreateForm })
    setCreateOpen(true)
  }

  const handleSubmitCreate = async () => {
    if (!createForm.loanId || !createForm.userId || !createForm.merchantId) {
      toast.warning('请填写贷款ID、用户ID和商家ID')
      return
    }
    if (!createForm.overdueAmount || createForm.overdueAmount <= 0) {
      toast.warning('请输入有效的逾期金额')
      return
    }
    setSubmitting(true)
    try {
      await createRecord({
        loanType: createForm.loanType,
        loanId: createForm.loanId,
        userId: createForm.userId,
        merchantId: createForm.merchantId,
        overdueAmount: createForm.overdueAmount,
        overdueDays: createForm.overdueDays,
        collectionMethod: createForm.collectionMethod,
        collectionStatus: 'pending',
        collectionNote: createForm.collectionNote,
      })
      toast.success('创建成功')
      setCreateOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleView = (row: CollectionRecord) => {
    navigate(`/admin/finance/collection/detail/${row.id}`)
  }

  const handleUpdateStatus = (row: CollectionRecord) => {
    setStatusForm({ id: row.id, status: row.collectionStatus, note: '' })
    setStatusOpen(true)
  }

  const handleSubmitStatus = async () => {
    if (!statusForm.status) {
      toast.warning('请选择催收状态')
      return
    }
    setSubmitting(true)
    try {
      await updateStatus(statusForm.id, statusForm.status, statusForm.note || undefined)
      toast.success('状态更新成功')
      setStatusOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('更新状态失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (row: CollectionRecord) => {
    if (!window.confirm('确定要删除该催收记录吗？')) return
    try {
      await deleteRecord(row.id)
      toast.success('删除成功')
      setSelectedIds((prev) => prev.filter((id) => id !== row.id))
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return
    if (!window.confirm(`确定要删除选中的 ${selectedIds.length} 条记录吗？`)) return
    try {
      await batchDeleteRecords(selectedIds)
      toast.success('批量删除成功')
      setSelectedIds([])
      setTick((t) => t + 1)
    } catch {
      toast.error('批量删除失败')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>催收统计</CardTitle>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="py-6 text-center text-muted-foreground">加载中...</div>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              <div className="py-2 text-center">
                <div className="mb-1 text-3xl font-bold text-primary">
                  {statistics?.totalRecords ?? 0}
                </div>
                <div className="text-sm text-muted-foreground">总记录数</div>
              </div>
              <div className="py-2 text-center">
                <div className="mb-1 text-3xl font-bold text-yellow-500">
                  ¥{formatAmount(Number(statistics?.totalOverdueAmount ?? 0))}
                </div>
                <div className="text-sm text-muted-foreground">总逾期金额</div>
              </div>
              <div className="py-2 text-center">
                <div className="mb-1 text-3xl font-bold text-red-500">
                  {statistics?.pendingCount ?? 0}
                </div>
                <div className="text-sm text-muted-foreground">待处理</div>
              </div>
              <div className="py-2 text-center">
                <div className="mb-1 text-3xl font-bold text-green-500">
                  {statistics?.completedCount ?? 0}
                </div>
                <div className="text-sm text-muted-foreground">已完成</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>催收状态</Label>
              <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {COLLECTION_STATUS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>催收方式</Label>
              <Select value={methodFilter || 'all'} onValueChange={(v) => setMethodFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部方式</SelectItem>
                  {COLLECTION_METHODS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>用户ID</Label>
              <Input
                className="w-[150px]"
                type="number"
                placeholder="请输入用户ID"
                value={userIdFilter}
                onChange={(e) => setUserIdFilter(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>商家ID</Label>
              <Input
                className="w-[150px]"
                type="number"
                placeholder="请输入商家ID"
                value={merchantIdFilter}
                onChange={(e) => setMerchantIdFilter(e.target.value)}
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
            <CardTitle>催收记录列表</CardTitle>
            <div className="flex gap-2">
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新增记录
              </Button>
              <Button variant="destructive" disabled={selectedIds.length === 0} onClick={handleBatchDelete}>
                <Trash2 className="mr-2 h-4 w-4" /> 批量删除
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-10 text-center text-muted-foreground">加载中...</div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="w-12 p-3 text-left">
                      <Checkbox
                        checked={recordList.length > 0 && selectedIds.length === recordList.length}
                        onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                      />
                    </th>
                    <th className="p-3 text-left text-sm font-medium">ID</th>
                    <th className="p-3 text-left text-sm font-medium">贷款类型</th>
                    <th className="p-3 text-left text-sm font-medium">用户ID</th>
                    <th className="p-3 text-left text-sm font-medium">商家ID</th>
                    <th className="p-3 text-right text-sm font-medium">逾期金额</th>
                    <th className="p-3 text-center text-sm font-medium">逾期天数</th>
                    <th className="p-3 text-left text-sm font-medium">催收方式</th>
                    <th className="p-3 text-center text-sm font-medium">催收状态</th>
                    <th className="p-3 text-left text-sm font-medium">承诺还款日</th>
                    <th className="p-3 text-left text-sm font-medium">创建时间</th>
                    <th className="p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {pageData.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="p-8 text-center text-muted-foreground">
                        暂无催收记录
                      </td>
                    </tr>
                  ) : (
                    pageData.map((row) => (
                      <tr key={row.id} className="hover:bg-muted/50">
                        <td className="p-3">
                          <Checkbox
                            checked={selectedIds.includes(row.id)}
                            onCheckedChange={() => handleSelectRow(row.id)}
                          />
                        </td>
                        <td className="p-3 text-sm">{row.id}</td>
                        <td className="p-3 text-sm">{getLoanTypeLabel(row.loanType)}</td>
                        <td className="p-3 text-sm">{row.userId}</td>
                        <td className="p-3 text-sm">{row.merchantId}</td>
                        <td className="p-3 text-right text-sm font-bold text-red-500">
                          ¥{formatAmount(row.overdueAmount)}
                        </td>
                        <td className="p-3 text-center">
                          <Badge
                            variant={
                              row.overdueDays <= 30 ? 'default' : row.overdueDays <= 60 ? 'secondary' : 'destructive'
                            }
                          >
                            {row.overdueDays} 天
                          </Badge>
                        </td>
                        <td className="p-3 text-sm">{getMethodLabel(row.collectionMethod)}</td>
                        <td className="p-3 text-center">
                          <Badge style={{ backgroundColor: getStatusColor(row.collectionStatus), color: '#fff' }}>
                            {getStatusLabel(row.collectionStatus)}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm">{formatDate(row.promisedPaymentDate)}</td>
                        <td className="p-3 text-sm">{formatDateTime(row.createdAt)}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1">
                            <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                              <Eye className="mr-1 h-4 w-4" /> 详情
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(row)}>
                              更新状态
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                              删除
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={recordList.length}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>新增催收记录</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2">
              <Label>贷款类型 *</Label>
              <Select
                value={createForm.loanType}
                onValueChange={(v) => setCreateForm({ ...createForm, loanType: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {LOAN_TYPES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>贷款ID *</Label>
              <Input
                type="number"
                value={createForm.loanId}
                onChange={(e) => setCreateForm({ ...createForm, loanId: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>用户ID *</Label>
              <Input
                type="number"
                value={createForm.userId}
                onChange={(e) => setCreateForm({ ...createForm, userId: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>商家ID *</Label>
              <Input
                type="number"
                value={createForm.merchantId}
                onChange={(e) => setCreateForm({ ...createForm, merchantId: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>逾期金额 *</Label>
              <Input
                type="number"
                step="0.01"
                value={createForm.overdueAmount}
                onChange={(e) => setCreateForm({ ...createForm, overdueAmount: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>逾期天数 *</Label>
              <Input
                type="number"
                value={createForm.overdueDays}
                onChange={(e) => setCreateForm({ ...createForm, overdueDays: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>催收方式 *</Label>
              <Select
                value={createForm.collectionMethod}
                onValueChange={(v) => setCreateForm({ ...createForm, collectionMethod: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {COLLECTION_METHODS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-2">
              <Label>催收备注</Label>
              <Textarea
                value={createForm.collectionNote}
                onChange={(e) => setCreateForm({ ...createForm, collectionNote: e.target.value })}
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitCreate} disabled={submitting}>
              {submitting ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>更新催收状态</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>催收状态</Label>
              <Select value={statusForm.status} onValueChange={(v) => setStatusForm({ ...statusForm, status: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {COLLECTION_STATUS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Textarea
                value={statusForm.note}
                onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })}
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitStatus} disabled={submitting}>
              {submitting ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Records
