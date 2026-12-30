import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { AlertTriangle, Search, RefreshCw, CheckCircle2, Clock, XCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { getServiceRequests, updateServiceRequest, ServiceRequest } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const ComplaintsList = () => {
  const [requestList, setRequestList] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [searchForm, setSearchForm] = useState({ keyword: '', status: '', priority: '' })
  const [stats, setStats] = useState({ total: 0, pending: 0, processing: 0, resolved: 0, closed: 0 })

  const [processOpen, setProcessOpen] = useState(false)
  const [currentRow, setCurrentRow] = useState<ServiceRequest | null>(null)
  const [processForm, setProcessForm] = useState({ status: 'processing' as ServiceRequest['status'], response: '' })
  const [submitting, setSubmitting] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待处理', className: 'bg-red-100 text-red-700' },
    processing: { text: '处理中', className: 'bg-yellow-100 text-yellow-700' },
    resolved: { text: '已解决', className: 'bg-green-100 text-green-700' },
    closed: { text: '已关闭', className: 'bg-gray-100 text-gray-700' }
  }

  const priorityMap: Record<string, { text: string; className: string }> = {
    low: { text: '低', className: 'bg-gray-100 text-gray-700' },
    medium: { text: '中', className: 'bg-yellow-100 text-yellow-700' },
    high: { text: '高', className: 'bg-orange-100 text-orange-700' },
    urgent: { text: '紧急', className: 'bg-red-100 text-red-700' }
  }

  const fetchRequests = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getServiceRequests({
        page,
        pageSize,
        type: 'complaint',
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined,
        priority: searchForm.priority || undefined
      })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setRequestList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取投诉列表失败:', error)
      toast.error('获取投诉列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm])

  const fetchStats = async () => {
    try {
      const res: any = await getServiceRequests({ page: 1, pageSize: 100, type: 'complaint' })
      const list: ServiceRequest[] = Array.isArray(res) ? res : (res?.data ?? [])
      setStats({
        total: Array.isArray(res) ? list.length : (res?.total ?? list.length),
        pending: list.filter(item => item.status === 'pending').length,
        processing: list.filter(item => item.status === 'processing').length,
        resolved: list.filter(item => item.status === 'resolved').length,
        closed: list.filter(item => item.status === 'closed').length
      })
    } catch (error) {
      console.error('获取投诉统计失败:', error)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  useEffect(() => {
    fetchStats()
  }, [])

  const handleSearch = () => {
    setPage(1)
    fetchRequests()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: '', priority: '' })
    setPage(1)
  }

  const handleOpenProcess = (row: ServiceRequest, nextStatus?: ServiceRequest['status']) => {
    setCurrentRow(row)
    setProcessForm({ status: nextStatus || (row.status === 'pending' ? 'processing' : row.status), response: row.response || '' })
    setProcessOpen(true)
  }

  const handleSubmitProcess = async () => {
    if (!currentRow) return
    if (processForm.status === 'resolved' && !processForm.response) {
      toast.warning('请填写处理结果')
      return
    }
    setSubmitting(true)
    try {
      await updateServiceRequest(currentRow.id, {
        status: processForm.status,
        response: processForm.response,
        responseTime: dayjs().format('YYYY-MM-DDTHH:mm:ss')
      })
      toast.success('处理成功')
      setProcessOpen(false)
      fetchRequests()
      fetchStats()
    } catch (error) {
      toast.error('处理失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">投诉总数</div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">待处理</div>
              <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center">
              <RefreshCw className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">处理中</div>
              <div className="text-2xl font-bold text-yellow-600">{stats.processing}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">已解决/关闭</div>
              <div className="text-2xl font-bold text-green-600">{stats.resolved + stats.closed}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <CardTitle>客户投诉</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索投诉标题/客户"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.status}
              onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部状态</option>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="resolved">已解决</option>
              <option value="closed">已关闭</option>
            </select>
            <select
              value={searchForm.priority}
              onChange={(e) => setSearchForm(prev => ({ ...prev, priority: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部优先级</option>
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
              <option value="urgent">紧急</option>
            </select>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>投诉标题</TableHead>
                    <TableHead className="w-[100px]">客户</TableHead>
                    <TableHead className="w-[100px]">优先级</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">处理人</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                    <TableHead className="w-[260px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requestList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.title}</TableCell>
                      <TableCell>{row.customerName}</TableCell>
                      <TableCell>
                        <Badge className={priorityMap[row.priority]?.className}>
                          {priorityMap[row.priority]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.handlerName || '-'}</TableCell>
                      <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {row.status === 'pending' && (
                            <Button variant="link" size="sm" onClick={() => handleOpenProcess(row, 'processing')}>受理</Button>
                          )}
                          {row.status === 'processing' && (
                            <>
                              <Button variant="link" size="sm" onClick={() => handleOpenProcess(row, 'resolved')}>解决</Button>
                              <Button variant="link" size="sm" onClick={() => handleOpenProcess(row, 'closed')}>关闭</Button>
                            </>
                          )}
                          <Button variant="link" size="sm" onClick={() => handleOpenProcess(row)}>
                            {row.status === 'resolved' || row.status === 'closed' ? '查看/回复' : '处理'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {requestList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无投诉记录</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {total > 0 && (
                <div className="flex justify-end items-center gap-2 mt-4">
                  <span className="text-sm text-gray-500">共 {total} 条</span>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                    className="rounded-md border px-2 py-1 text-sm"
                  >
                    <option value={10}>10条/页</option>
                    <option value={20}>20条/页</option>
                  </select>
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">第 {page} 页</span>
                  <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => setPage(prev => prev + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={processOpen} onOpenChange={setProcessOpen}>
        <DialogContent className="max-w-[520px]">
          <DialogHeader>
            <DialogTitle>处理投诉 - {currentRow?.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="text-sm">
              <div className="text-gray-500 mb-1">投诉内容</div>
              <div className="p-3 bg-gray-50 rounded-lg">{currentRow?.content}</div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">处理状态</label>
              <select
                value={processForm.status}
                onChange={(e) => setProcessForm(prev => ({ ...prev, status: e.target.value as ServiceRequest['status'] }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="pending">待处理</option>
                <option value="processing">处理中</option>
                <option value="resolved">已解决</option>
                <option value="closed">已关闭</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">回复内容</label>
              <textarea
                value={processForm.response}
                onChange={(e) => setProcessForm(prev => ({ ...prev, response: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入处理回复内容"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProcessOpen(false)}>取消</Button>
            <Button onClick={handleSubmitProcess} disabled={submitting}>{submitting ? '提交中...' : '提交'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ComplaintsList
