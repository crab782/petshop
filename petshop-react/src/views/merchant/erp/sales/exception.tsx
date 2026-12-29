import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { AlertTriangle, TrendingDown } from 'lucide-react'

interface SalesException {
  id: number
  type: 'refund' | 'complaint' | 'abnormal' | 'risk'
  orderNo: string
  productName: string
  customerName: string
  amount: number
  status: 'pending' | 'processing' | 'resolved' | 'closed'
  createTime: string
  description: string
}

const SalesException = () => {
  const [exceptions, setExceptions] = useState<SalesException[]>([])

  const fetchExceptions = async () => {
    const mockData: SalesException[] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      type: ['refund', 'complaint', 'abnormal', 'risk'][Math.floor(Math.random() * 4)] as any,
      orderNo: `ORD202605${String(i + 1).padStart(3, '0')}`,
      productName: `商品${i + 1}`,
      customerName: `客户${i + 1}`,
      amount: Math.floor(Math.random() * 5000) + 500,
      status: ['pending', 'processing', 'resolved', 'closed'][Math.floor(Math.random() * 4)] as any,
      createTime: `2026-05-${String(i + 1).padStart(2, '0')} 10:30`,
      description: '异常情况描述'
    }))
    setExceptions(mockData)
  }
  const fetchExceptionsRef = useRef(fetchExceptions)
  fetchExceptionsRef.current = fetchExceptions

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      refund: '退款',
      complaint: '投诉',
      abnormal: '异常订单',
      risk: '风险订单'
    }
    return map[type] || type
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      pending: '待处理',
      processing: '处理中',
      resolved: '已解决',
      closed: '已关闭'
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-red-100 text-red-800',
      processing: 'bg-yellow-100 text-yellow-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800'
    }
    return map[status] || 'bg-gray-100 text-gray-800'
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  useEffect(() => {
    fetchExceptionsRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              销售异常管理
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {['pending', 'processing', 'resolved', 'closed'].map((status) => (
              <Card key={status}>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">
                    {getStatusLabel(status)}
                  </div>
                  <div className="text-2xl font-bold">
                    {exceptions.filter(e => e.status === status).length}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>订单号</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead>客户名称</TableHead>
                <TableHead className="w-24">金额</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">创建时间</TableHead>
                <TableHead>描述</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exceptions.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getTypeLabel(row.type)}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{row.orderNo}</TableCell>
                  <TableCell>{row.productName}</TableCell>
                  <TableCell>{row.customerName}</TableCell>
                  <TableCell className="font-medium text-red-600">{formatCurrency(row.amount)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(row.status)}>
                      {getStatusLabel(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{row.createTime}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{row.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default SalesException
