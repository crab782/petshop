import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ClipboardCheck, ChevronLeft, ChevronRight } from 'lucide-react'
import { InventoryCheck } from '@/api/erp'
import dayjs from 'dayjs'

const CheckPage = () => {
  const [checkList] = useState<InventoryCheck[]>([
    { id: 1, checkNo: 'CHK202605001', warehouseName: '主仓库', checkDate: '2026-05-05', status: 'completed', totalItems: 50, diffItems: 2, operatorName: '张三', createTime: '2026-05-05T10:00:00' },
    { id: 2, checkNo: 'CHK202605002', warehouseName: '分仓库', checkDate: '2026-05-04', status: 'checking', totalItems: 30, diffItems: 0, operatorName: '李四', createTime: '2026-05-04T14:30:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待盘点', className: 'bg-yellow-100 text-yellow-700' },
    checking: { text: '盘点中', className: 'bg-blue-100 text-blue-700' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-700' },
    cancelled: { text: '已取消', className: 'bg-gray-100 text-gray-700' }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-purple-500" />
              库存盘点
            </CardTitle>
            <Button>创建盘点</Button>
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
                    <TableHead>盘点单号</TableHead>
                    <TableHead className="w-[120px]">仓库</TableHead>
                    <TableHead className="w-[120px]">盘点日期</TableHead>
                    <TableHead className="text-right">盘点商品</TableHead>
                    <TableHead className="text-right">差异商品</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">操作人</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {checkList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.checkNo}</TableCell>
                      <TableCell>{row.warehouseName}</TableCell>
                      <TableCell>{row.checkDate}</TableCell>
                      <TableCell className="text-right">{row.totalItems}</TableCell>
                      <TableCell className={`text-right ${row.diffItems > 0 ? 'text-red-600 font-medium' : ''}`}>{row.diffItems}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.operatorName}</TableCell>
                      <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                    </TableRow>
                  ))}
                  {checkList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无盘点记录</TableCell>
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

export default CheckPage
