import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Receipt, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { Expense } from '@/api/erp'
import dayjs from 'dayjs'

const ExpensePage = () => {
  const [expenseList] = useState<Expense[]>([
    { id: 1, expenseNo: 'EXP202605001', category: '办公用品', amount: 1280, description: '办公用品采购', applicantId: 1, applicantName: '张三', status: 'pending', createTime: '2026-05-05T10:00:00' },
    { id: 2, expenseNo: 'EXP202605002', category: '差旅费', amount: 3500, description: '出差报销', applicantId: 2, applicantName: '李四', status: 'approved', approveByName: '王经理', createTime: '2026-05-04T14:30:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待审批', className: 'bg-yellow-100 text-yellow-700' },
    approved: { text: '已审批', className: 'bg-green-100 text-green-700' },
    rejected: { text: '已拒绝', className: 'bg-red-100 text-red-700' },
    paid: { text: '已支付', className: 'bg-blue-100 text-blue-700' }
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-blue-500" />
              费用报销
            </CardTitle>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              申请报销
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
                    <TableHead>报销单号</TableHead>
                    <TableHead className="w-[100px]">费用类别</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead>说明</TableHead>
                    <TableHead className="w-[100px]">申请人</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[160px]">申请时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenseList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.expenseNo}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{row.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(row.amount)}</TableCell>
                      <TableCell className="max-w-[200px] truncate" title={row.description}>{row.description || '-'}</TableCell>
                      <TableCell>{row.applicantName}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                    </TableRow>
                  ))}
                  {expenseList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无报销记录</TableCell>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>申请报销</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">费用类别</label>
              <select className="w-full px-3 py-2 border rounded-md">
                <option value="office">办公用品</option>
                <option value="travel">差旅费</option>
                <option value="entertainment">招待费</option>
                <option value="other">其他</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">金额</label>
              <Input type="number" placeholder="请输入金额" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">说明</label>
              <textarea rows={3} className="w-full px-3 py-2 border rounded-md resize-none" placeholder="请输入说明" />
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

export default ExpensePage
