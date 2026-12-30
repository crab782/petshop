import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, FileText, Clock, CheckCircle, XCircle, AlertCircle, ArrowRightLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { getApprovals, createApproval, withdrawApproval, getApprovalDetail, type Approval } from '@/api/oa'

const approvalTypes = [
  { value: 'all', label: '全部' },
  { value: 'leave', label: '请假' },
  { value: 'expense', label: '报销' },
  { value: 'purchase', label: '采购' },
  { value: 'contract', label: '合同' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待审批' },
  { value: 'processing', label: '审批中' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'withdrawn', label: '已撤回' }
]

const ApprovalsPage: React.FC = () => {
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [formData, setFormData] = useState({
    name: '',
    type: 'leave' as Approval['type'],
    content: ''
  })

  const fetchApprovals = async () => {
    setLoading(true)
    try {
      const res = await getApprovals({
        page: page - 1,
        pageSize,
        type: filterType !== 'all' ? filterType : undefined,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        keyword: searchKeyword || undefined
      })

      if (res && (res as any).data && (res as any).data.list) {
        setApprovals((res as any).data.list)
        setTotal((res as any).data.total || 0)
      } else {
        setApprovals([])
        setTotal(0)
      }
    } catch (error) {
      toast.error('获取审批列表失败')
      setApprovals([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }
  const fetchApprovalsRef = useRef(fetchApprovals)
  fetchApprovalsRef.current = fetchApprovals

  useEffect(() => {
    fetchApprovalsRef.current()
  }, [page, pageSize, fetchApprovalsRef])

  const filteredApprovals = useMemo(() => {
    let result = approvals

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.name.toLowerCase().includes(keyword) ||
        item.applicantName.toLowerCase().includes(keyword)
      )
    }

    if (filterType !== 'all') {
      result = result.filter(item => item.type === filterType)
    }

    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus)
    }

    return result
  }, [approvals, searchKeyword, filterType, filterStatus])

  const paginatedApprovals = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredApprovals.slice(start, end)
  }, [filteredApprovals, page, pageSize])

  const handleCreate = () => {
    setFormData({ name: '', type: 'leave', content: '' })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('请输入审批标题')
      return
    }
    if (!formData.content) {
      toast.error('请输入审批内容')
      return
    }

    setLoading(true)
    try {
      await createApproval({
        name: formData.name,
        type: formData.type,
        content: formData.content,
        status: 'pending',
        applicantId: 1,
        applicantName: '当前用户'
      })
      toast.success('审批申请已提交')
      setDialogVisible(false)
      fetchApprovals()
    } catch (error) {
      toast.error('提交审批失败')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = async (row: Approval) => {
    try {
      const detail = await getApprovalDetail(row.id)
      setSelectedApproval((detail as any).data)
      setDetailVisible(true)
    } catch (error) {
      toast.error('获取审批详情失败')
    }
  }

  const handleWithdraw = async (row: Approval) => {
    if (!confirm('确定要撤回该审批吗？')) return

    try {
      await withdrawApproval(row.id)
      toast.success('审批已撤回')
      fetchApprovals()
    } catch (error) {
      toast.error('撤回审批失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setFilterType('all')
    setFilterStatus('all')
    setPage(1)
    fetchApprovals()
  }

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'outline',
      processing: 'default',
      approved: 'default',
      rejected: 'destructive',
      withdrawn: 'secondary'
    }
    return map[status] || 'secondary'
  }

  const getStatusIcon = (status: string) => {
    const map: Record<string, React.ReactNode> = {
      pending: <Clock className="w-4 h-4" />,
      processing: <AlertCircle className="w-4 h-4" />,
      approved: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      withdrawn: <ArrowRightLeft className="w-4 h-4" />
    }
    return map[status]
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      pending: '待审批',
      processing: '审批中',
      approved: '已通过',
      rejected: '已拒绝',
      withdrawn: '已撤回'
    }
    return map[status] || status
  }

  const getTypeText = (type: string) => {
    return approvalTypes.find(t => t.value === type)?.label || type
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('zh-CN')
  }

  const stats = useMemo(() => {
    const pending = approvals.filter(a => a.status === 'pending').length
    const processing = approvals.filter(a => a.status === 'processing').length
    const approved = approvals.filter(a => a.status === 'approved').length
    const rejected = approvals.filter(a => a.status === 'rejected').length

    return { pending, processing, approved, rejected, total: approvals.length }
  }, [approvals])

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-500">总审批数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.pending}</div>
                <div className="text-sm text-gray-500">待审批</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.processing}</div>
                <div className="text-sm text-gray-500">审批中</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.approved}</div>
                <div className="text-sm text-gray-500">已通过</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.rejected}</div>
                <div className="text-sm text-gray-500">已拒绝</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>审批管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={handleCreate}>
                <Plus className="w-4 h-4 mr-2" />
                新建审批
              </Button>
              <Button variant="outline" onClick={fetchApprovals}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索审批标题/申请人" className="w-48" onKeyDown={(e) => e.key === 'Enter' && fetchApprovals()} />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="审批类型" />
              </SelectTrigger>
              <SelectContent>
                {approvalTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="审批状态" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">审批标题</TableHead>
                  <TableHead className="w-24">审批类型</TableHead>
                  <TableHead className="w-24">申请人</TableHead>
                  <TableHead className="w-36">申请时间</TableHead>
                  <TableHead className="w-24">状态</TableHead>
                  <TableHead className="w-32">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedApprovals.map(row => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getTypeText(row.type)}</Badge>
                    </TableCell>
                    <TableCell>{row.applicantName}</TableCell>
                    <TableCell>{formatDate(row.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(row.status)} className="flex items-center gap-1 w-fit">
                        {getStatusIcon(row.status)}
                        {getStatusText(row.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="w-4 h-4 mr-1" />
                          详情
                        </Button>
                        {row.status === 'pending' && (
                          <Button variant="ghost" size="sm" className="text-orange-600" onClick={() => handleWithdraw(row)}>
                            撤回
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedApprovals.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无审批数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {total} 条记录</div>
            <div className="flex items-center gap-2">
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10条/页</SelectItem>
                  <SelectItem value="20">20条/页</SelectItem>
                  <SelectItem value="50">50条/页</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>新建审批</DialogTitle>
            <DialogDescription>请填写审批信息</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>审批标题</Label>
              <Input value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入审批标题" />
            </div>
            <div className="space-y-2">
              <Label>审批类型</Label>
              <Select value={formData.type} onValueChange={(v) => setFormData(prev => ({ ...prev, type: v as Approval['type'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {approvalTypes.filter(t => t.value !== 'all').map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>审批内容</Label>
              <textarea value={formData.content} onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))} placeholder="请输入审批内容" rows={4} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={loading} onClick={handleSubmit}>提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailVisible} onOpenChange={setDetailVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>审批详情</DialogTitle>
          </DialogHeader>
          {selectedApproval && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">审批标题</Label>
                  <p className="font-medium">{selectedApproval.name}</p>
                </div>
                <div>
                  <Label className="text-gray-500">审批类型</Label>
                  <p><Badge variant="outline">{getTypeText(selectedApproval.type)}</Badge></p>
                </div>
                <div>
                  <Label className="text-gray-500">申请人</Label>
                  <p className="font-medium">{selectedApproval.applicantName}</p>
                </div>
                <div>
                  <Label className="text-gray-500">申请时间</Label>
                  <p>{formatDate(selectedApproval.createdAt)}</p>
                </div>
                <div>
                  <Label className="text-gray-500">状态</Label>
                  <p><Badge variant={getStatusVariant(selectedApproval.status)}>{getStatusText(selectedApproval.status)}</Badge></p>
                </div>
              </div>
              <div>
                <Label className="text-gray-500">审批内容</Label>
                <p className="mt-1 whitespace-pre-wrap">{selectedApproval.content || '-'}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ApprovalsPage
