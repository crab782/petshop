import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Users, Plus, Edit, ChevronLeft, ChevronRight } from 'lucide-react'
import { Supplier } from '@/api/erp'
import dayjs from 'dayjs'

const SupplierPage = () => {
  const [supplierList] = useState<Supplier[]>([
    { id: 1, name: '供应商A', contact: '张经理', phone: '13800138001', email: 'a@supplier.com', status: 'active', createTime: '2026-01-01T00:00:00' },
    { id: 2, name: '供应商B', contact: '李经理', phone: '13800138002', email: 'b@supplier.com', status: 'active', createTime: '2026-01-02T00:00:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '合作中', className: 'bg-green-100 text-green-700' },
    inactive: { text: '已停用', className: 'bg-gray-100 text-gray-700' }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              供应商管理
            </CardTitle>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              添加供应商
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
                    <TableHead>供应商名称</TableHead>
                    <TableHead className="w-[100px]">联系人</TableHead>
                    <TableHead className="w-[120px]">电话</TableHead>
                    <TableHead>邮箱</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {supplierList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell>{row.contact}</TableCell>
                      <TableCell>{row.phone}</TableCell>
                      <TableCell>{row.email || '-'}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD')}</TableCell>
                      <TableCell>
                        <Button variant="link" size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          编辑
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {supplierList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无供应商数据</TableCell>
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
            <DialogTitle>添加供应商</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">供应商名称</label>
              <Input placeholder="请输入供应商名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">联系人</label>
                <Input placeholder="请输入联系人" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">电话</label>
                <Input placeholder="请输入电话" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">邮箱</label>
              <Input type="email" placeholder="请输入邮箱" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">地址</label>
              <Input placeholder="请输入地址" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={() => setDialogOpen(false)}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SupplierPage
