import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye } from 'lucide-react'
import {
  getComplaints,
  processComplaint,
  getComplaintStats,
  getComplaintDetail,
} from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { label: '服务投诉', value: 'service' },
  { label: '商品投诉', value: 'product' },
  { label: '物流投诉', value: 'logistics' },
  { label: '价格投诉', value: 'price' },
  { label: '其他', value: 'other' },
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已完成', value: 'completed' },
  { label: '已关闭', value: 'closed' },
]

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    service: { variant: 'default', label: '服务' },
    product: { variant: 'destructive', label: '商品' },
    logistics: { variant: 'secondary', label: '物流' },
    price: { variant: 'outline', label: '价格' },
    other: { variant: 'secondary', label: '其他' },
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待处理' },
    processing: { variant: 'secondary', label: '处理中' },
    completed: { variant: 'default', label: '已完成' },
    closed: { variant: 'outline', label: '已关闭' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

export default function ComplaintsPage() {
  const [loading, setLoading] = useState(false)
  const [complaintList, setComplaintList] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)

  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [processDialogVisible, setProcessDialogVisible] = useState(false)
  const [currentComplaint, setCurrentComplaint] = useState<any>(null)
  const [processForm, setProcessForm] = useState({
    action: 'resolve' as 'assign' | 'resolve' | 'close',
    assigneeId: '',
    result: '',
    compensation: 0,
    compensationType: 'none' as 'none' | 'points' | 'coupon' | 'refund',
  })

  const loadComplaints = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getComplaints({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined,
      })
      setComplaintList(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载投诉列表失败')
      console.error('Error loading complaints:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  const loadStats = useCallback(async () => {
    try {
      const res: any = await getComplaintStats()
      setStats(res)
    } catch (error) {
      console.error('Error loading complaint stats:', error)
    }
  }, [])

  useEffect(() => {
    loadComplaints()
  }, [loadComplaints])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleViewDetail = async (complaint: any) => {
    try {
      const detail: any = await getComplaintDetail(complaint.id)
      setCurrentComplaint(detail)
      setDetailDialogVisible(true)
    } catch (error) {
      toast.error('加载投诉详情失败')
      console.error('Error loading complaint detail:', error)
    }
  }

  const handleOpenProcess = (complaint: any) => {
    setCurrentComplaint(complaint)
    setProcessForm({ action: 'resolve', assigneeId: '', result: complaint.resolution || '', compensation: 0, compensationType: 'none' })
    setProcessDialogVisible(true)
  }

  const handleProcess = async () => {
    if (!currentComplaint) return
    if (processForm.action === 'assign' && !processForm.assigneeId) {
      toast.warning('请输入处理人 ID')
      return
    }
    if (processForm.action === 'resolve' && !processForm.result.trim()) {
      toast.warning('请输入处理结果')
      return
    }
    try {
      await processComplaint(currentComplaint.id, {
        action: processForm.action,
        assigneeId: processForm.assigneeId ? Number(processForm.assigneeId) : undefined,
        resolution: processForm.result || undefined,
        ...(processForm.compensationType !== 'none'
          ? { compensation: processForm.compensation, compensationType: processForm.compensationType }
          : {}),
      } as any)
      toast.success('处理成功')
      setProcessDialogVisible(false)
      setTick((t) => t + 1)
      loadStats()
    } catch (error) {
      toast.error('处理失败')
      console.error('Error processing complaint:', error)
    }
  }

  return (
    <div className="complaint-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">投诉管理</span>
      </nav>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">投诉总数</div>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">待处理</div>
            <div className="text-2xl font-bold">{stats?.byStatus?.pending || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">处理中</div>
            <div className="text-2xl font-bold">{stats?.byStatus?.processing || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">平均处理时长(小时)</div>
            <div className="text-2xl font-bold">{stats?.avgResolutionTime || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="用户名/订单号"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>投诉类型</Label>
              <Select
                value={searchForm.type || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, type: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {typeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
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
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">投诉 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">关联订单</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : complaintList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  complaintList.map((complaint) => (
                    <tr key={complaint.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{complaint.id}</td>
                      <td className="px-4 py-3 text-sm">{complaint.username || complaint.userName}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getTypeBadge(complaint.type).variant}>{getTypeBadge(complaint.type).label}</Badge>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-sm">{complaint.content}</td>
                      <td className="px-4 py-3 text-sm">{complaint.orderId || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(complaint.status).variant}>
                          {getStatusBadge(complaint.status).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{complaint.createTime}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetail(complaint)}>
                            <Eye className="mr-1 h-4 w-4" /> 详情
                          </Button>
                          {(complaint.status === 'pending' || complaint.status === 'processing') && (
                            <Button size="sm" onClick={() => handleOpenProcess(complaint)}>
                              处理
                            </Button>
                          )}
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
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>投诉详情</DialogTitle>
          </DialogHeader>
          {currentComplaint && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">投诉 ID</span>
                  <p className="font-medium">{currentComplaint.id}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">用户</span>
                  <p className="font-medium">{currentComplaint.username || currentComplaint.userName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">类型</span>
                  <Badge variant={getTypeBadge(currentComplaint.type).variant}>
                    {getTypeBadge(currentComplaint.type).label}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">状态</span>
                  <Badge variant={getStatusBadge(currentComplaint.status).variant}>
                    {getStatusBadge(currentComplaint.status).label}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">关联订单</span>
                  <p className="font-medium">{currentComplaint.orderId || '-'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">创建时间</span>
                  <p className="font-medium">{currentComplaint.createTime}</p>
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-sm text-muted-foreground">投诉内容</span>
                <p className="rounded-md bg-muted/50 p-3">{currentComplaint.content}</p>
              </div>
              {currentComplaint.images && currentComplaint.images.length > 0 && (
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">附件图片</span>
                  <div className="flex flex-wrap gap-2">
                    {currentComplaint.images.map((img: string, index: number) => (
                      <img key={index} src={img} className="h-20 w-20 rounded-md object-cover" />
                    ))}
                  </div>
                </div>
              )}
              {(currentComplaint.result || currentComplaint.resolution) && (
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">处理结果</span>
                  <p className="rounded-md bg-muted/50 p-3">{currentComplaint.result || currentComplaint.resolution}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={processDialogVisible} onOpenChange={setProcessDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>处理投诉</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>处理动作</Label>
              <Select
                value={processForm.action}
                onValueChange={(v) =>
                  setProcessForm({ ...processForm, action: v as 'assign' | 'resolve' | 'close' })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="resolve">解决投诉</SelectItem>
                  <SelectItem value="assign">分派处理人</SelectItem>
                  <SelectItem value="close">关闭投诉</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {processForm.action === 'assign' && (
              <div className="space-y-2">
                <Label>处理人 ID</Label>
                <Input
                  type="number"
                  value={processForm.assigneeId}
                  onChange={(e) => setProcessForm({ ...processForm, assigneeId: e.target.value })}
                  placeholder="请输入处理人 ID"
                />
              </div>
            )}
            {processForm.action === 'resolve' && (
              <>
                <div className="space-y-2">
                  <Label>处理结果</Label>
                  <textarea
                    value={processForm.result}
                    onChange={(e) => setProcessForm({ ...processForm, result: e.target.value })}
                    className="min-h-[100px] w-full rounded-md border p-2"
                    placeholder="请输入处理结果"
                  ></textarea>
                </div>
                <div className="space-y-2">
                  <Label>补偿方式</Label>
                  <Select
                    value={processForm.compensationType}
                    onValueChange={(v) => setProcessForm({ ...processForm, compensationType: v as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">无补偿</SelectItem>
                      <SelectItem value="points">积分补偿</SelectItem>
                      <SelectItem value="coupon">优惠券补偿</SelectItem>
                      <SelectItem value="refund">退款补偿</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {processForm.compensationType !== 'none' && (
                  <div className="space-y-2">
                    <Label>补偿数量/金额</Label>
                    <Input
                      type="number"
                      value={processForm.compensation}
                      onChange={(e) => setProcessForm({ ...processForm, compensation: Number(e.target.value) })}
                      placeholder="请输入补偿数量或金额"
                    />
                  </div>
                )}
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProcessDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleProcess}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
