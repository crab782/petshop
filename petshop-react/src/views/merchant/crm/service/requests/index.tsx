import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { MessageSquare, Eye, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { getServiceRequests, updateServiceRequest, ServiceRequest } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const ServiceRequestsList = () => {
  const navigate = useNavigate()
  const [requestList, setRequestList] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })

  const [processOpen, setProcessOpen] = useState(false)
  const [currentRow, setCurrentRow] = useState<ServiceRequest | null>(null)
  const [processForm, setProcessForm] = useState({ status: 'processing' as ServiceRequest['status'], response: '' })
  const [submitting, setSubmitting] = useState(false)

  const typeMap: Record<string, string> = {
    complaint: '投诉',
    suggestion: '建议',
    consultation: '咨询',
    after_sales: '售后'
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待处理', className: 'bg-yellow-100 text-yellow-700' },
    processing: { text: '处理中', className: 'bg-blue-100 text-blue-700' },
    resolved: { text: '已解决', className: 'bg-green-100 text-green-700' },
    closed: { text: '已关闭', className: 'bg-gray-100 text-gray-700' }
  }

  const fetchRequests = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getServiceRequests({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined
      })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setRequestList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取服务请求失败:', error)
      toast.error('获取服务请求失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm])

  const handleView = (row: ServiceRequest) => {
    navigate(`/merchant/crm/service/requests/${row.id}`)
  }

  const handleSearch = () => {
    setPage(1)
    fetchRequests()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
  }

  const handleOpenProcess = (row: ServiceRequest) => {
    setCurrentRow(row)
    setProcessForm({
      status: row.status === 'pending' ? 'processing' : row.status,
      response: row.response || ''
    })
    setProcessOpen(true)
  }

  const handleSubmitProcess = async () => {
    if (!currentRow) return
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
    } catch (error) {
      toast.error('处理失败')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-500" />
            <CardTitle>服务请求</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索标题/客户"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.type}
              onChange={(e) => setSearchForm(prev => ({ ...prev, type: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部类型</option>
              <option value="complaint">投诉</option>
              <option value="suggestion">建议</option>
              <option value="consultation">咨询</option>
              <option value="after_sales">售后</option>
            </select>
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
                    <TableHead>标题</TableHead>
                    <TableHead className="w-[100px]">类型</TableHead>
                    <TableHead className="w-[100px]">客户</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">处理人</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                    <TableHead className="w-[160px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requestList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{typeMap[row.type] || row.type}</Badge>
                      </TableCell>
                      <TableCell>{row.customerName}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.handlerName || '-'}</TableCell>
                      <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="link" size="sm" onClick={() => handleView(row)}>
                            <Eye className="h-4 w-4 mr-1" />
                            详情
                          </Button>
                          <Button variant="link" size="sm" onClick={() => handleOpenProcess(row)}>
                            处理
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {requestList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无服务请求</TableCell>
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
            <DialogTitle>处理服务请求 - {currentRow?.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="text-sm">
              <div className="text-gray-500 mb-1">请求内容</div>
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

export default ServiceRequestsList
