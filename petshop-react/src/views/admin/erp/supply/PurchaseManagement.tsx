import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { ShoppingCart, Plus, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface PurchaseOrder {
  id: number
  orderNo: string
  supplierName: string
  productName: string
  quantity: number
  totalAmount: number
  status: string
  orderDate: string
  expectedDate: string
}

const PurchaseManagement = () => {
  const [tableData, setTableData] = useState<PurchaseOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ orderNo: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<PurchaseOrder | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/supply/purchase')
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records || [])
      }
    } catch (error) {
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleSearch = () => { fetchDataRef.current() }
  const handleReset = () => { setSearchForm({ orderNo: '', status: '' }); handleSearch() }
  const handleViewDetail = (row: PurchaseOrder) => { setCurrentOrder(row); setDialogVisible(true) }
  const handleCreateOrder = () => { toast.info('创建采购单功能待实现') }
  const handleApprove = () => { toast.success('审批通过'); setDialogVisible(false); fetchDataRef.current() }

  useEffect(() => { fetchDataRef.current() }, [])

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { className: string; label: string }> = {
      'draft': { className: 'bg-gray-100 text-gray-800', label: '草稿' },
      'pending': { className: 'bg-yellow-100 text-yellow-800', label: '待审批' },
      'approved': { className: 'bg-blue-100 text-blue-800', label: '已审批' },
      'completed': { className: 'bg-green-100 text-green-800', label: '已完成' }
    }
    const config = statusMap[status] || { className: '', label: status }
    return <Badge className={config.className}>{config.label}</Badge>
  }

  return (
    <div className="p-5">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-bold">采购管理</CardTitle>
            <Button onClick={handleCreateOrder}><Plus className="w-4 h-4 mr-2" />创建采购单</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">采购单号</label>
              <Input value={searchForm.orderNo} onChange={(e) => setSearchForm(prev => ({ ...prev, orderNo: e.target.value }))} placeholder="请输入采购单号" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">草稿</SelectItem>
                  <SelectItem value="pending">待审批</SelectItem>
                  <SelectItem value="approved">已审批</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="w-4 h-4 mr-2" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="w-4 h-4 mr-2" />重置</Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">采购单号</th>
                  <th className="px-4 py-3 text-left font-medium">供应商</th>
                  <th className="px-4 py-3 text-left font-medium">商品名称</th>
                  <th className="px-4 py-3 text-center font-medium">数量</th>
                  <th className="px-4 py-3 text-right font-medium">总金额</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
                  <th className="px-4 py-3 text-left font-medium">下单日期</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : tableData.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3">{row.orderNo}</td>
                      <td className="px-4 py-3">{row.supplierName}</td>
                      <td className="px-4 py-3"><ShoppingCart className="w-4 h-4 inline mr-1 text-muted-foreground" />{row.productName}</td>
                      <td className="px-4 py-3 text-center">{row.quantity}</td>
                      <td className="px-4 py-3 text-right text-red-500 font-medium">¥{row.totalAmount.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">{getStatusBadge(row.status)}</td>
                      <td className="px-4 py-3">{row.orderDate}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          {row.status === 'pending' && <Button size="sm" onClick={handleApprove}>审批</Button>}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>采购单详情</DialogTitle></DialogHeader>
          {currentOrder && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">采购单号</label><p className="text-sm font-medium">{currentOrder.orderNo}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">供应商</label><p className="text-sm font-medium">{currentOrder.supplierName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品名称</label><p className="text-sm font-medium">{currentOrder.productName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">数量</label><p className="text-sm font-medium">{currentOrder.quantity}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">总金额</label><p className="text-sm font-medium text-red-500">¥{currentOrder.totalAmount.toFixed(2)}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">状态</label>{getStatusBadge(currentOrder.status)}</div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">下单日期</label><p className="text-sm font-medium">{currentOrder.orderDate}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">预计到货</label><p className="text-sm font-medium">{currentOrder.expectedDate}</p></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
            {currentOrder?.status === 'pending' && <Button onClick={handleApprove}>审批</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PurchaseManagement
