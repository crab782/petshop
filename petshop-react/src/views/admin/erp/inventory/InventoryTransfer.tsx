import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowRightLeft, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'

const InventoryTransfer = () => {
  const [dialogVisible, setDialogVisible] = useState(false)
  const [transferForm, setTransferForm] = useState({
    productCode: '',
    productName: '',
    fromWarehouse: '',
    toWarehouse: '',
    quantity: 0,
    reason: ''
  })

  const handleTransfer = () => {
    if (!transferForm.productCode || !transferForm.fromWarehouse || !transferForm.toWarehouse || transferForm.quantity <= 0) {
      toast.warning('请填写完整的调拨信息')
      return
    }
    toast.info('调拨功能待实现')
    setDialogVisible(false)
  }

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">库存调拨管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <Button onClick={() => setDialogVisible(true)}><ArrowRightLeft className="w-4 h-4 mr-2" />新建调拨</Button>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">调拨单号</th>
                  <th className="px-4 py-3 text-left font-medium">商品名称</th>
                  <th className="px-4 py-3 text-left font-medium">调出仓库</th>
                  <th className="px-4 py-3 text-left font-medium">调入仓库</th>
                  <th className="px-4 py-3 text-center font-medium">调拨数量</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
                  <th className="px-4 py-3 text-left font-medium">调拨时间</th>
                </tr>
              </thead>
              <tbody>
                <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>新建库存调拨</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">商品编码</label>
              <Input value={transferForm.productCode} onChange={(e) => setTransferForm(prev => ({ ...prev, productCode: e.target.value }))} placeholder="请输入商品编码" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">商品名称</label>
              <Input value={transferForm.productName} onChange={(e) => setTransferForm(prev => ({ ...prev, productName: e.target.value }))} placeholder="请输入商品名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">调出仓库</label>
                <Select value={transferForm.fromWarehouse} onValueChange={(value) => setTransferForm(prev => ({ ...prev, fromWarehouse: value }))}>
                  <SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warehouse_a">仓库A</SelectItem>
                    <SelectItem value="warehouse_b">仓库B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">调入仓库</label>
                <Select value={transferForm.toWarehouse} onValueChange={(value) => setTransferForm(prev => ({ ...prev, toWarehouse: value }))}>
                  <SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warehouse_a">仓库A</SelectItem>
                    <SelectItem value="warehouse_b">仓库B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">调拨数量</label>
              <Input type="number" value={transferForm.quantity} onChange={(e) => setTransferForm(prev => ({ ...prev, quantity: Number(e.target.value) }))} placeholder="请输入调拨数量" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">调拨原因</label>
              <textarea value={transferForm.reason} onChange={(e) => setTransferForm(prev => ({ ...prev, reason: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="请输入调拨原因" rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleTransfer}>确认调拨</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InventoryTransfer
