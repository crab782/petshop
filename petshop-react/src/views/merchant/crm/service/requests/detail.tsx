import { useState, useEffect , useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, User, Clock, MessageSquare } from 'lucide-react'
import { getServiceRequestDetail, ServiceRequest } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const ServiceRequestDetail = () => {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()
  const requestId = Number(params.id) || Number(searchParams.get('id')) || 0

  const [loading, setLoading] = useState(false)
  const [request, setRequest] = useState<ServiceRequest | null>(null)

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

  const fetchRequestDetail = async () => {
    setLoading(true)
    try {
      const res = await getServiceRequestDetail(requestId)
      setRequest(res)
    } catch (error) {
      console.error('获取服务请求详情失败:', error)
      toast.error('获取服务请求详情失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchRequestDetailRef = useRef(fetchRequestDetail)
  fetchRequestDetailRef.current = fetchRequestDetail

  useEffect(() => {
    if (requestId > 0) {
      setRequest(null)
      fetchRequestDetailRef.current()
    } else {
      setRequest(null)
    }
  }, [requestId, fetchRequestDetailRef])

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Button>
        <h1 className="text-xl font-semibold">服务请求详情</h1>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}

      {request && !loading && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{request.title}</CardTitle>
              <Badge className={statusMap[request.status]?.className}>
                {statusMap[request.status]?.text}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="outline">{typeMap[request.type] || request.type}</Badge>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">客户：</span>
                  <span>{request.customerName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">创建时间：</span>
                  <span>{dayjs(request.createTime).format('YYYY-MM-DD HH:mm:ss')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MessageSquare className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">处理人：</span>
                  <span>{request.handlerName || '-'}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">问题描述</h4>
                <p className="text-gray-600 whitespace-pre-wrap">{request.content}</p>
              </div>

              {request.response && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">处理回复</h4>
                  <p className="text-gray-600 whitespace-pre-wrap">{request.response}</p>
                  {request.responseTime && (
                    <p className="text-sm text-gray-400 mt-2">
                      回复时间：{dayjs(request.responseTime).format('YYYY-MM-DD HH:mm:ss')}
                    </p>
                  )}
                </div>
              )}

              {request.satisfaction && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">满意度评价</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500">{'★'.repeat(request.satisfaction)}{'☆'.repeat(5 - request.satisfaction)}</span>
                    <span className="text-gray-600">{request.satisfaction}分</span>
                  </div>
                  {request.satisfactionComment && (
                    <p className="text-gray-600 mt-2">{request.satisfactionComment}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default ServiceRequestDetail
