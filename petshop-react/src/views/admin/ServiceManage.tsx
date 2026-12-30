import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Search, RefreshCw, Eye, User, MessageCircle, CheckCircle, XCircle, FileText, Clock, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import {
  getServiceDisputes,
  getServiceDispute,
  assignHandler,
  auditDispute,
  mediateDispute,
  arbitrateDispute,
  merchantResponse as merchantResponseApi,
  confirmResult,
  closeDispute,
  getDisputeStatistics,
  type ServiceDispute,
  type DisputeStatistics,
} from '@/api/platform-operations'

const statusMap: Record<string, string> = {
  pending: '待处理',
  accepted: '已受理',
  handling: '处理中',
  mediating: '协调中',
  arbitrating: '仲裁中',
  resolved: '已解决',
  closed: '已关闭',
}

const statusBadgeVariantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  accepted: 'default',
  handling: 'default',
  mediating: 'secondary',
  arbitrating: 'destructive',
  resolved: 'default',
  closed: 'outline',
}

const typeMap: Record<string, string> = {
  service_quality: '服务质量',
  refund: '退款纠纷',
  no_show: '未履约',
  other: '其他',
}

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { label: '低', variant: 'outline' },
  medium: { label: '中', variant: 'default' },
  high: { label: '高', variant: 'destructive' },
}

const ServiceManage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [disputes, setDisputes] = useState<ServiceDispute[]>([])
  const [selectedDispute, setSelectedDispute] = useState<ServiceDispute | null>(null)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [statsLoading, setStatsLoading] = useState(false)
  const [stats, setStats] = useState<DisputeStatistics | null>(null)

  // 操作对话框状态
  const [handlerDialogOpen, setHandlerDialogOpen] = useState(false)
  const [selectedHandlerId, setSelectedHandlerId] = useState<number | null>(null)
  const [handlerLoading, setHandlerLoading] = useState(false)

  const [auditDialogOpen, setAuditDialogOpen] = useState(false)
  const [auditResult, setAuditResult] = useState('')
  const [auditLoading, setAuditLoading] = useState(false)

  const [mediateDialogOpen, setMediateDialogOpen] = useState(false)
  const [mediationResult, setMediationResult] = useState('')
  const [mediateLoading, setMediateLoading] = useState(false)

  const [arbitrateDialogOpen, setArbitrateDialogOpen] = useState(false)
  const [arbitrationResult, setArbitrationResult] = useState('')
  const [arbitrateLoading, setArbitrateLoading] = useState(false)

  const [merchantResponseDialogOpen, setMerchantResponseDialogOpen] = useState(false)
  const [merchantResponseText, setMerchantResponseText] = useState('')
  const [merchantResponseLoading, setMerchantResponseLoading] = useState(false)

  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [closeComment, setCloseComment] = useState('')
  const [closeLoading, setCloseLoading] = useState(false)

  const loadDisputes = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = {
        page: currentPage,
        size: pageSize,
      }
      if (searchKeyword) params.keyword = searchKeyword
      if (statusFilter) params.status = statusFilter
      if (typeFilter) params.type = typeFilter
      if (priorityFilter) params.priority = priorityFilter

      const response = await getServiceDisputes(params)
      setDisputes(response.data.data || [])
      setTotal(response.data.total || 0)
    } catch (error: any) {
      console.error('加载纠纷列表失败:', error)
      toast.error(error.message || '加载纠纷列表失败')
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, searchKeyword, statusFilter, typeFilter, priorityFilter])

  const loadStatistics = useCallback(async () => {
    setStatsLoading(true)
    try {
      const response = await getDisputeStatistics()
      setStats(response.data.data || null)
    } catch (error: any) {
      console.error('加载统计数据失败:', error)
    } finally {
      setStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDisputes()
    void loadStatistics()
  }, [loadDisputes, loadStatistics])

  const handleViewDetail = async (id: number) => {
    try {
      const response = await getServiceDispute(id)
      setSelectedDispute(response.data.data)
      setDetailDialogOpen(true)
    } catch (error: any) {
      toast.error(error.message || '加载详情失败')
    }
  }

  const handleAssignHandler = async () => {
    if (!selectedDispute || !selectedHandlerId) return

    setHandlerLoading(true)
    try {
      await assignHandler(selectedDispute.id, { handlerId: selectedHandlerId })
      toast.success('分配处理人成功')
      setHandlerDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '分配失败')
    } finally {
      setHandlerLoading(false)
    }
  }

  const handleAudit = async (result: 'approved' | 'rejected') => {
    if (!selectedDispute) return

    setAuditLoading(true)
    try {
      await auditDispute(selectedDispute.id, { result, comment: auditResult })
      toast.success(result === 'approved' ? '审核通过' : '审核拒绝')
      setAuditDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '审核失败')
    } finally {
      setAuditLoading(false)
    }
  }

  const handleMediate = async () => {
    if (!selectedDispute) return

    setMediateLoading(true)
    try {
      await mediateDispute(selectedDispute.id, { result: mediationResult })
      toast.success('协调成功')
      setMediateDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '协调失败')
    } finally {
      setMediateLoading(false)
    }
  }

  const handleArbitrate = async () => {
    if (!selectedDispute) return

    setArbitrateLoading(true)
    try {
      await arbitrateDispute(selectedDispute.id, { result: arbitrationResult })
      toast.success('仲裁成功')
      setArbitrateDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '仲裁失败')
    } finally {
      setArbitrateLoading(false)
    }
  }

  const handleMerchantResponse = async () => {
    if (!selectedDispute) return

    setMerchantResponseLoading(true)
    try {
      await merchantResponseApi(selectedDispute.id, { response: merchantResponseText })
      toast.success('商家回复成功')
      setMerchantResponseDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '回复失败')
    } finally {
      setMerchantResponseLoading(false)
    }
  }

  const handleConfirmResult = async () => {
    if (!selectedDispute) return

    try {
      await confirmResult(selectedDispute.id)
      toast.success('确认结果成功')
      setDetailDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '确认失败')
    }
  }

  const handleCloseDispute = async () => {
    if (!selectedDispute) return

    setCloseLoading(true)
    try {
      await closeDispute(selectedDispute.id, { comment: closeComment })
      toast.success('关闭纠纷成功')
      setCloseDialogOpen(false)
      void loadDisputes()
    } catch (error: any) {
      toast.error(error.message || '关闭失败')
    } finally {
      setCloseLoading(false)
    }
  }

  const openHandlerDialog = (dispute: ServiceDispute) => {
    setSelectedDispute(dispute)
    setHandlerDialogOpen(true)
  }

  const openAuditDialog = (dispute: ServiceDispute) => {
    setSelectedDispute(dispute)
    setAuditDialogOpen(true)
  }

  const openMediateDialog = (dispute: ServiceDispute) => {
    setSelectedDispute(dispute)
    setMediateDialogOpen(true)
  }

  const openArbitrateDialog = (dispute: ServiceDispute) => {
    setSelectedDispute(dispute)
    setArbitrateDialogOpen(true)
  }

  const openMerchantResponseDialog = (dispute: ServiceDispute) => {
    setSelectedDispute(dispute)
    setMerchantResponseDialogOpen(true)
  }

  const openCloseDialog = (dispute: ServiceDispute) => {
    setSelectedDispute(dispute)
    setCloseDialogOpen(true)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  const statCards = useMemo(() => [
    { title: '待处理', value: stats?.pending || 0, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { title: '处理中', value: stats?.handling || 0, icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: '已解决', value: stats?.resolved || 0, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { title: '已关闭', value: stats?.closed || 0, icon: FileText, color: 'text-gray-600', bg: 'bg-gray-50' },
  ], [stats])

  return (
    <div className="p-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statLoading ? '-' : stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>服务纠纷管理</CardTitle>
            <Button variant="outline" onClick={loadDisputes} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* 筛选栏 */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="flex-1 min-w-64">
              <Input
                placeholder="纠纷编号/用户名/商家名称"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadDisputes()}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="accepted">已受理</SelectItem>
                <SelectItem value="handling">处理中</SelectItem>
                <SelectItem value="mediating">协调中</SelectItem>
                <SelectItem value="arbitrating">仲裁中</SelectItem>
                <SelectItem value="resolved">已解决</SelectItem>
                <SelectItem value="closed">已关闭</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部类型</SelectItem>
                <SelectItem value="service_quality">服务质量</SelectItem>
                <SelectItem value="refund">退款纠纷</SelectItem>
                <SelectItem value="no_show">未履约</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="全部优先级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部优先级</SelectItem>
                <SelectItem value="low">低</SelectItem>
                <SelectItem value="medium">中</SelectItem>
                <SelectItem value="high">高</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={loadDisputes} disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              搜索
            </Button>
          </div>

          {/* 表格 */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>纠纷编号</TableHead>
                <TableHead>用户</TableHead>
                <TableHead>商家</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : disputes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    暂无纠纷记录
                  </TableCell>
                </TableRow>
              ) : (
                disputes.map((dispute) => (
                  <TableRow key={dispute.id}>
                    <TableCell className="font-medium">{dispute.disputeNo}</TableCell>
                    <TableCell>{dispute.username}</TableCell>
                    <TableCell>{dispute.merchantName}</TableCell>
                    <TableCell>{typeMap[dispute.type] || dispute.type}</TableCell>
                    <TableCell>
                      <Badge variant={statusBadgeVariantMap[dispute.status] || 'outline'}>
                        {statusMap[dispute.status] || dispute.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={priorityMap[dispute.priority]?.variant || 'outline'}>
                        {priorityMap[dispute.priority]?.label || dispute.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(dispute.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetail(dispute.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {dispute.status === 'pending' && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => openHandlerDialog(dispute)}
                          >
                            <User className="w-4 h-4" />
                          </Button>
                        )}
                        {dispute.status === 'accepted' && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => openAuditDialog(dispute)}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {dispute.status === 'handling' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openMediateDialog(dispute)}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* 分页 */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              共 {total} 条记录，第 {currentPage} 页 / 共 {Math.ceil(total / pageSize)} 页
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage * pageSize >= total}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 详情对话框 */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>纠纷详情</DialogTitle>
          </DialogHeader>
          {selectedDispute && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>纠纷编号</Label>
                  <div className="mt-1">{selectedDispute.disputeNo}</div>
                </div>
                <div>
                  <Label>状态</Label>
                  <div className="mt-1">
                    <Badge variant={statusBadgeVariantMap[selectedDispute.status] || 'outline'}>
                      {statusMap[selectedDispute.status] || selectedDispute.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label>用户</Label>
                  <div className="mt-1">{selectedDispute.username}</div>
                </div>
                <div>
                  <Label>商家</Label>
                  <div className="mt-1">{selectedDispute.merchantName}</div>
                </div>
                <div>
                  <Label>类型</Label>
                  <div className="mt-1">{typeMap[selectedDispute.type] || selectedDispute.type}</div>
                </div>
                <div>
                  <Label>优先级</Label>
                  <div className="mt-1">
                    <Badge variant={priorityMap[selectedDispute.priority]?.variant || 'outline'}>
                      {priorityMap[selectedDispute.priority]?.label || selectedDispute.priority}
                    </Badge>
                  </div>
                </div>
              </div>
              <div>
                <Label>纠纷原因</Label>
                <div className="mt-1">{selectedDispute.reason}</div>
              </div>
              <div>
                <Label>详细描述</Label>
                <div className="mt-1 whitespace-pre-wrap">{selectedDispute.description}</div>
              </div>
              {selectedDispute.images && selectedDispute.images.length > 0 && (
                <div>
                  <Label>证据图片</Label>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {selectedDispute.images.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt={`证据${index + 1}`}
                        className="w-full h-24 object-cover rounded cursor-pointer hover:opacity-75"
                        onClick={() => window.open(img, '_blank')}
                      />
                    ))}
                  </div>
                </div>
              )}
              {selectedDispute.merchantResponse && (
                <div>
                  <Label>商家回复</Label>
                  <div className="mt-1 p-3 bg-muted rounded">{selectedDispute.merchantResponse}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {selectedDispute.merchantResponseAt && formatDate(selectedDispute.merchantResponseAt)}
                  </div>
                </div>
              )}
              {selectedDispute.platformResult && (
                <div>
                  <Label>平台处理结果</Label>
                  <div className="mt-1 p-3 bg-muted rounded">{selectedDispute.platformResult}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {selectedDispute.platformResultAt && formatDate(selectedDispute.platformResultAt)}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {selectedDispute?.status === 'pending' && (
              <Button onClick={() => { setDetailDialogOpen(false); openHandlerDialog(selectedDispute) }}>
                分配处理人
              </Button>
            )}
            {selectedDispute?.status === 'resolved' && (
              <Button onClick={handleConfirmResult}>
                确认结果
              </Button>
            )}
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 分配处理人对话框 */}
      <Dialog open={handlerDialogOpen} onOpenChange={setHandlerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分配处理人</DialogTitle>
            <DialogDescription>
              请选择负责处理此纠纷的工作人员
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>处理人</Label>
              <Select
                value={selectedHandlerId?.toString()}
                onValueChange={(value) => setSelectedHandlerId(Number(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择处理人" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">客服专员 1</SelectItem>
                  <SelectItem value="2">客服专员 2</SelectItem>
                  <SelectItem value="3">客服专员 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHandlerDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAssignHandler} disabled={!selectedHandlerId || handlerLoading}>
              {handlerLoading ? '分配中...' : '确认分配'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 审核对话框 */}
      <Dialog open={auditDialogOpen} onOpenChange={setAuditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>审核纠纷</DialogTitle>
            <DialogDescription>
              请审核此纠纷的处理方案
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>审核意见</Label>
              <Textarea
                value={auditResult}
                onChange={(e) => setAuditResult(e.target.value)}
                placeholder="请输入审核意见"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAuditDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={() => handleAudit('rejected')} disabled={auditLoading}>
              {auditLoading ? '处理中...' : '拒绝'}
            </Button>
            <Button onClick={() => handleAudit('approved')} disabled={auditLoading}>
              {auditLoading ? '处理中...' : '通过'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 协调对话框 */}
      <Dialog open={mediateDialogOpen} onOpenChange={setMediateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>协调纠纷</DialogTitle>
            <DialogDescription>
              请输入协调方案
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>协调方案</Label>
              <Textarea
                value={mediationResult}
                onChange={(e) => setMediationResult(e.target.value)}
                placeholder="请输入协调方案"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMediateDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleMediate} disabled={mediateLoading}>
              {mediateLoading ? '处理中...' : '确认协调'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 仲裁对话框 */}
      <Dialog open={arbitrateDialogOpen} onOpenChange={setArbitrateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>仲裁纠纷</DialogTitle>
            <DialogDescription>
              请输入仲裁结果
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>仲裁结果</Label>
              <Textarea
                value={arbitrationResult}
                onChange={(e) => setArbitrationResult(e.target.value)}
                placeholder="请输入仲裁结果"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setArbitrateDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleArbitrate} disabled={arbitrateLoading}>
              {arbitrateLoading ? '处理中...' : '确认仲裁'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 商家回复对话框 */}
      <Dialog open={merchantResponseDialogOpen} onOpenChange={setMerchantResponseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>商家回复</DialogTitle>
            <DialogDescription>
              请输入商家回复内容
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>回复内容</Label>
              <Textarea
                value={merchantResponseText}
                onChange={(e) => setMerchantResponseText(e.target.value)}
                placeholder="请输入回复内容"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMerchantResponseDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleMerchantResponse} disabled={merchantResponseLoading}>
              {merchantResponseLoading ? '处理中...' : '确认回复'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 关闭对话框 */}
      <Dialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>关闭纠纷</DialogTitle>
            <DialogDescription>
              请输入关闭原因
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>关闭原因</Label>
              <Textarea
                value={closeComment}
                onChange={(e) => setCloseComment(e.target.value)}
                placeholder="请输入关闭原因"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleCloseDispute} disabled={closeLoading}>
              {closeLoading ? '处理中...' : '确认关闭'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceManage
