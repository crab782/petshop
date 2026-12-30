import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, Loader2, Plus, RefreshCw } from 'lucide-react'
import { getMyOrders, type InstallmentOrder } from '@/api/finance/installment'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已批准',
  active: '还款中',
  completed: '已完成',
  rejected: '已拒绝',
  overdue: '已逾期',
  cancelled: '已取消',
}

const statusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const formatMoney = (amount?: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(amount || 0))

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('zh-CN')
}

export function InstallmentMyOrders() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<InstallmentOrder[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getMyOrders(statusFilter || undefined)
      setOrders(Array.isArray(data) ? data : [])
    } catch {
      toast.error('加载订单列表失败')
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize
    return orders.slice(start, start + pageSize)
  }, [orders, page, pageSize])

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>我的分期订单</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={loadOrders} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
              <Button size="sm" onClick={() => navigate('/user/finance/installment/calculator')}>
                <Plus className="mr-1 h-4 w-4" />
                申请分期
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">状态筛选：</span>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已批准</SelectItem>
                <SelectItem value="active">还款中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="overdue">已逾期</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : orders.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无分期订单</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">订单编号</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">订单金额</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">分期期数</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">每期还款</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">状态</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">申请时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <span className="font-medium text-blue-500">{order.orderNo || `#${order.id}`}</span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">{formatMoney(order.totalAmount)}</td>
                      <td className="px-4 py-3 text-sm">{order.periods} 期</td>
                      <td className="px-4 py-3 text-sm font-medium text-blue-500">
                        {formatMoney(order.monthlyPayment)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs ${statusClass(order.status)}`}>
                          {statusMap[order.status] || order.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(order.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/user/finance/installment/order/${order.id}`)}
                        >
                          <Eye className="mr-1 h-4 w-4" />
                          查看
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {orders.length > 0 ? (
            <div className="mt-4">
              <DataPagination
                currentPage={page}
                pageSize={pageSize}
                total={orders.length}
                pageSizes={[10, 20, 50]}
                onPageChange={setPage}
                onSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

export default InstallmentMyOrders
