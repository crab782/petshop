import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Warehouse, Plus, Edit, ChevronLeft, ChevronRight } from 'lucide-react'
import { getWarehouses, createWarehouse, Warehouse as WarehouseType } from '@/api/erp'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const WarehouseIndex = () => {
  const [warehouseList, setWarehouseList] = useState<WarehouseType[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)

  const typeMap: Record<string, string> = {
    main: '主仓库',
    branch: '分仓库',
    temp: '临时仓库'
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '启用', className: 'bg-green-100 text-green-700' },
    inactive: { text: '停用', className: 'bg-gray-100 text-gray-700' }
  }

  const fetchWarehouses = async () => {
    setLoading(true)
    try {
      const res = await getWarehouses()
      if (Array.isArray(res)) {
        setWarehouseList(res)
        setTotal(res.length)
      } else if (res && 'data' in res) {
        setWarehouseList(res.data || [])
        setTotal(res.total || 0)
      }
    } catch (error) {
      toast.error('获取仓库列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWarehouses()
  }, [page])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Warehouse className="h-5 w-5 text-blue-500" />
              仓库管理
            </CardTitle>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              添加仓库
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
                    <TableHead>仓库名称</TableHead>
                    <TableHead className="w-[100px]">仓库编码</TableHead>
                    <TableHead className="w-[100px]">类型</TableHead>
                    <TableHead>地址</TableHead>
                    <TableHead className="w-[100px]">负责人</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {warehouseList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell className="text-sm text-gray-600">{row.code}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{typeMap[row.type]}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate" title={row.address}>{row.address || '-'}</TableCell>
                      <TableCell>{row.managerName || '-'}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="link" size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          编辑
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {warehouseList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无仓库数据</TableCell>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加仓库</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">仓库名称</label>
                <Input placeholder="请输入仓库名称" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">仓库编码</label>
                <Input placeholder="请输入仓库编码" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">仓库类型</label>
                <select className="w-full px-3 py-2 border rounded-md">
                  <option value="main">主仓库</option>
                  <option value="branch">分仓库</option>
                  <option value="temp">临时仓库</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">负责人</label>
                <Input placeholder="请输入负责人" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">地址</label>
              <Input placeholder="请输入仓库地址" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">联系电话</label>
              <Input placeholder="请输入联系电话" />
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

export default WarehouseIndex
