import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { ArrowDownToLine, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { InRecord } from '@/api/erp'
import dayjs from 'dayjs'

const InRecordsPage = () => {
  const [recordList] = useState<InRecord[]>([
    { id: 1, inNo: 'IN202605001', type: 'purchase', warehouseName: '主仓库', supplierName: '供应商A', totalQuantity: 100, totalAmount: 5000, operatorName: '张三', status: 'completed', items: [], createTime: '2026-05-05T10:00:00' },
    { id: 2, inNo: 'IN202605002', type: 'return', warehouseName: '主仓库', customerName: '客户B', totalQuantity: 20, totalAmount: 800, operatorName: '李四', status: 'pending', items: [], createTime: '2026-05-04T14:30:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)

  const typeMap: Record<string, string> = {
    purchase: '采购入库',
    return: '退货入库',
    transfer: '调拨入库',
    other: '其他入库'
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
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <ArrowDownToLine className="h-5 w-5 text-green-500" />
              入库记录
            </CardTitle>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              新增入库
            </Button>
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
                    <TableHead>入库单号</TableHead>
                    <TableHead className="w-[100px]">入库类型</TableHead>
                    <TableHead className="w-[120px]">仓库</TableHead>
                    <TableHead className="w-[120px]">供应商/客户</TableHead>
                    <TableHead className="text-right">入库数量</TableHead>
                    <TableHead className="text-right">入库金额</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recordList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.inNo}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{typeMap[row.type]}</Badge>
                      </TableCell>
                      <TableCell>{row.warehouseName}</TableCell>
                      <TableCell>{row.supplierName || row.customerName || '-'}</TableCell>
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
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无入库记录</TableCell>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新增入库</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">入库类型</label>
              <select className="w-full px-3 py-2 border rounded-md">
                <option value="purchase">采购入库</option>
                <option value="return">退货入库</option>
                <option value="transfer">调拨入库</option>
                <option value="other">其他入库</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">仓库</label>
              <select className="w-full px-3 py-2 border rounded-md">
                <option value="1">主仓库</option>
                <option value="2">分仓库</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">备注</label>
              <textarea rows={3} className="w-full px-3 py-2 border rounded-md resize-none" placeholder="请输入备注" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={() => setDialogOpen(false)}>提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InRecordsPage
