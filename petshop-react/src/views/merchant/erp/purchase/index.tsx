import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ShoppingCart, FileText, Users, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { PurchaseOrder } from '@/api/erp'
import dayjs from 'dayjs'

const PurchaseIndex = () => {
  const [orderList] = useState<PurchaseOrder[]>([
    { id: 1, orderNo: 'PO202605001', supplierName: '供应商A', warehouseName: '主仓库', totalQuantity: 100, totalAmount: 5000, status: 'received', orderDate: '2026-05-05', items: [], createTime: '2026-05-05T10:00:00' },
    { id: 2, orderNo: 'PO202605002', supplierName: '供应商B', warehouseName: '主仓库', totalQuantity: 50, totalAmount: 2500, status: 'approved', orderDate: '2026-05-04', items: [], createTime: '2026-05-04T14:30:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const statusMap: Record<string, { text: string; className: string }> = {
    draft: { text: '草稿', className: 'bg-gray-100 text-gray-700' },
    pending: { text: '待审批', className: 'bg-yellow-100 text-yellow-700' },
    approved: { text: '已审批', className: 'bg-blue-100 text-blue-700' },
    received: { text: '已入库', className: 'bg-green-100 text-green-700' },
    cancelled: { text: '已取消', className: 'bg-red-100 text-red-700' }
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">本月采购单</div>
              <div className="text-2xl font-bold">12</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">采购金额</div>
              <div className="text-2xl font-bold text-green-600">¥45,200</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">供应商数</div>
              <div className="text-2xl font-bold text-orange-600">8</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">待审批</div>
              <div className="text-2xl font-bold text-purple-600">3</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>采购订单</CardTitle>
            <Button>新建采购单</Button>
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
                    <TableHead>采购单号</TableHead>
                    <TableHead className="w-[120px]">供应商</TableHead>
                    <TableHead className="w-[120px]">仓库</TableHead>
                    <TableHead className="text-right">采购数量</TableHead>
                    <TableHead className="text-right">采购金额</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[120px]">采购日期</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.orderNo}</TableCell>
                      <TableCell>{row.supplierName}</TableCell>
                      <TableCell>{row.warehouseName}</TableCell>
                      <TableCell className="text-right">{row.totalQuantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.totalAmount)}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.orderDate}</TableCell>
                    </TableRow>
                  ))}
                  {orderList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无采购订单</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              <div className="flex justify-end items-center gap-2 mt-4">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">第 {page} 页</span>
                <Button variant="outline" size="sm" onClick={() => setPage(prev => prev + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default PurchaseIndex
