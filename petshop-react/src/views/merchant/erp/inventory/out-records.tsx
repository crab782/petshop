import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ArrowUpFromLine, ChevronLeft, ChevronRight } from 'lucide-react'
import { OutRecord } from '@/api/erp'
import dayjs from 'dayjs'

const OutRecordsPage = () => {
  const [recordList] = useState<OutRecord[]>([
    { id: 1, outNo: 'OUT202605001', type: 'sales', warehouseName: '主仓库', customerName: '客户A', totalQuantity: 50, totalAmount: 2500, operatorName: '张三', status: 'completed', items: [], createTime: '2026-05-05T10:00:00' },
    { id: 2, outNo: 'OUT202605002', type: 'transfer', warehouseName: '主仓库', totalQuantity: 30, totalAmount: 1200, operatorName: '李四', status: 'pending', items: [], createTime: '2026-05-04T14:30:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const typeMap: Record<string, string> = {
    sales: '销售出库',
    transfer: '调拨出库',
    damage: '报损出库',
    other: '其他出库'
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待处理', className: 'bg-yellow-100 text-yellow-700' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-700' },
    cancelled: { text: '已取消', className: 'bg-gray-100 text-gray-700' }
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpFromLine className="h-5 w-5 text-red-500" />
            出库记录
          </CardTitle>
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
                    <TableHead>出库单号</TableHead>
                    <TableHead className="w-[100px]">出库类型</TableHead>
                    <TableHead className="w-[120px]">仓库</TableHead>
                    <TableHead className="w-[120px]">客户</TableHead>
                    <TableHead className="text-right">出库数量</TableHead>
                    <TableHead className="text-right">出库金额</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recordList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.outNo}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{typeMap[row.type]}</Badge>
                      </TableCell>
                      <TableCell>{row.warehouseName}</TableCell>
                      <TableCell>{row.customerName || '-'}</TableCell>
                      <TableCell className="text-right">{row.totalQuantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.totalAmount)}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                    </TableRow>
                  ))}
                  {recordList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无出库记录</TableCell>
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

export default OutRecordsPage
