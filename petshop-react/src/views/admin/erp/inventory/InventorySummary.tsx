import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { ShoppingBag, Wallet, AlertTriangle, XCircle, Search, RefreshCw, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface InventoryItem {
  id: number
  productCode: string
  productName: string
  category: string
  warehouse: string
  stockQuantity: number
  warningStock: number
  unitPrice: number
  totalValue: number
  stockStatus: string
}

const InventorySummary = () => {
  const [statistics, setStatistics] = useState({ totalProducts: 0, totalValue: 0, warningCount: 0, outOfStockCount: 0 })
  const [searchForm, setSearchForm] = useState({ productName: '', category: '', warehouse: '', stockStatus: '' })
  const [tableData, setTableData] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentInventory, setCurrentInventory] = useState<InventoryItem>({
    id: 0, productCode: '', productName: '', category: '', warehouse: '', stockQuantity: 0, warningStock: 0, unitPrice: 0, totalValue: 0, stockStatus: ''
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = { page: pagination.page, size: pagination.size, ...searchForm }
      const response = await fetch('/api/erp/inventory-summary?' + new URLSearchParams(params as any))
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records)
        setPagination(prev => ({ ...prev, total: res.data.total }))
        setStatistics(prev => ({
          ...prev,
          totalProducts: res.data.total,
          warningCount: res.data.records.filter((item: InventoryItem) => item.stockStatus === 'warning').length,
          outOfStockCount: res.data.records.filter((item: InventoryItem) => item.stockStatus === 'out_of_stock').length
        }))
      }
    } catch (error) {
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleSearch = () => { setPagination(prev => ({ ...prev, page: 1 })); fetchDataRef.current() }
  const handleReset = () => { setSearchForm({ productName: '', category: '', warehouse: '', stockStatus: '' }); handleSearch() }
  const handleViewDetail = (row: InventoryItem) => { setCurrentInventory(row); setDialogVisible(true) }
  const handleTransfer = () => { toast.info('调拨功能待实现') }
  const handleExport = () => { toast.info('导出功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">库存汇总</span>
            <Button onClick={handleExport}><Download className="w-4 h-4 mr-2" />导出报表</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-5 mb-4">
            <div className="p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-2 text-muted-foreground mb-2"><ShoppingBag className="w-4 h-4" /><span className="text-sm">库存商品总数</span></div>
              <div className="text-2xl font-bold">{statistics.totalProducts}</div>
            </div>
            <div className="p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-2 text-muted-foreground mb-2"><Wallet className="w-4 h-4" /><span className="text-sm">库存总价值</span></div>
              <div className="text-2xl font-bold">¥{statistics.totalValue.toFixed(2)}</div>
            </div>
            <div className="p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-2 text-muted-foreground mb-2"><AlertTriangle className="w-4 h-4" /><span className="text-sm">预警商品数</span></div>
              <div className="text-2xl font-bold text-red-500">{statistics.warningCount}</div>
            </div>
            <div className="p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-2 text-muted-foreground mb-2"><XCircle className="w-4 h-4" /><span className="text-sm">缺货商品数</span></div>
              <div className="text-2xl font-bold text-red-500">{statistics.outOfStockCount}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商品名称</label>
              <Input value={searchForm.productName} onChange={(e) => setSearchForm(prev => ({ ...prev, productName: e.target.value }))} placeholder="请输入商品名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商品分类</label>
              <Select value={searchForm.category} onValueChange={(value) => setSearchForm(prev => ({ ...prev, category: value }))}>
                <SelectTrigger className="w-36"><SelectValue placeholder="请选择分类" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">商品</SelectItem>
                  <SelectItem value="medicine">药品</SelectItem>
                  <SelectItem value="consumable">耗材</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">库存状态</label>
              <Select value={searchForm.stockStatus} onValueChange={(value) => setSearchForm(prev => ({ ...prev, stockStatus: value }))}>
                <SelectTrigger className="w-36"><SelectValue placeholder="请选择状态" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">正常</SelectItem>
                  <SelectItem value="warning">预警</SelectItem>
                  <SelectItem value="out_of_stock">缺货</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="w-4 h-4 mr-2" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="w-4 h-4 mr-2" />重置</Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium border-b">商品编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium border-b">商品名称</th>
                  <th className="px-4 py-3 text-center text-sm font-medium border-b">分类</th>
                  <th className="px-4 py-3 text-left text-sm font-medium border-b">仓库</th>
                  <th className="px-4 py-3 text-center text-sm font-medium border-b">库存数量</th>
                  <th className="px-4 py-3 text-right text-sm font-medium border-b">成本单价</th>
                  <th className="px-4 py-3 text-right text-sm font-medium border-b">库存价值</th>
                  <th className="px-4 py-3 text-center text-sm font-medium border-b">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground"><div className="flex items-center justify-center"><div className="animate-spin h-5 w-5 mr-2 rounded-full border-2 border-primary border-t-transparent" />加载中...</div></td></tr>
                ) : tableData.length === 0 ? (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 text-sm border-b">{row.productCode}</td>
                      <td className="px-4 py-3 text-sm border-b">{row.productName}</td>
                      <td className="px-4 py-3 text-sm text-center border-b">
                        {row.category === 'product' && <Badge>商品</Badge>}
                        {row.category === 'medicine' && <Badge className="bg-green-500">药品</Badge>}
                        {row.category === 'consumable' && <Badge variant="secondary">耗材</Badge>}
                      </td>
                      <td className="px-4 py-3 text-sm border-b">{row.warehouse}</td>
                      <td className="px-4 py-3 text-sm text-center border-b">
                        <span className={row.stockQuantity <= row.warningStock ? 'text-red-500 font-bold' : ''}>{row.stockQuantity}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right border-b">¥{row.unitPrice.toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm text-right border-b text-red-500 font-medium">¥{row.totalValue.toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm text-center border-b">
                        {row.stockStatus === 'normal' && <Badge className="bg-green-500">正常</Badge>}
                        {row.stockStatus === 'warning' && <Badge variant="secondary">预警</Badge>}
                        {row.stockStatus === 'out_of_stock' && <Badge variant="destructive">缺货</Badge>}
                      </td>
                      <td className="px-4 py-3 text-sm border-b">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          <Button variant="ghost" size="sm" className="text-yellow-600 hover:text-yellow-700" onClick={handleTransfer}>调拨</Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="text-sm text-muted-foreground">共 {pagination.total} 条记录</div>
            <div className="flex items-center gap-2">
              <select value={pagination.size} onChange={(e) => setPagination(prev => ({ ...prev, size: Number(e.target.value) }))} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
                <option value={100}>100条/页</option>
              </select>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}>上一页</Button>
                <Button variant="outline" size="sm" disabled={pagination.page * pagination.size >= pagination.total} onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}>下一页</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>库存详情</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-sm text-muted-foreground">商品编码</label><p className="text-sm font-medium">{currentInventory.productCode}</p></div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">商品名称</label><p className="text-sm font-medium">{currentInventory.productName}</p></div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">分类</label>
              {currentInventory.category === 'product' && <Badge>商品</Badge>}
              {currentInventory.category === 'medicine' && <Badge className="bg-green-500">药品</Badge>}
              {currentInventory.category === 'consumable' && <Badge variant="secondary">耗材</Badge>}
            </div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">仓库</label><p className="text-sm font-medium">{currentInventory.warehouse}</p></div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">库存数量</label><p className="text-sm font-medium">{currentInventory.stockQuantity}</p></div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">预警库存</label><p className="text-sm font-medium">{currentInventory.warningStock}</p></div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">成本单价</label><p className="text-sm font-medium">¥{currentInventory.unitPrice.toFixed(2)}</p></div>
            <div className="space-y-1"><label className="text-sm text-muted-foreground">库存价值</label><p className="text-sm font-medium text-red-500">¥{currentInventory.totalValue.toFixed(2)}</p></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InventorySummary
