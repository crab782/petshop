import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { MessageSquare, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { getServiceRequests, ServiceRequest } from '@/api/crm'
import dayjs from 'dayjs'

const ServiceRequestsList = () => {
  const navigate = useNavigate()
  const [requestList, setRequestList] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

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

  const fetchRequests = async () => {
    setLoading(true)
    try {
      const res: any = await getServiceRequests({ page, pageSize: 10 })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setRequestList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取服务请求失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchRequestsRef = useRef(fetchRequests)
  fetchRequestsRef.current = fetchRequests

  const handleView = (row: ServiceRequest) => {
    navigate(`/merchant/crm/service/requests/detail?id=${row.id}`)
  }

  useEffect(() => {
    fetchRequestsRef.current()
  }, [page, fetchRequestsRef])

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
                    <TableHead className="w-[80px]">操作</TableHead>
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
                        <Button variant="link" size="sm" onClick={() => handleView(row)}>
                          <Eye className="h-4 w-4 mr-1" />
                          详情
                        </Button>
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
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">第 {page} 页</span>
                  <Button variant="outline" size="sm" disabled={page * 10 >= total} onClick={() => setPage(prev => prev + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceRequestsList
