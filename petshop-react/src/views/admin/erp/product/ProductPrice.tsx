import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { DollarSign, Search, RefreshCw, Edit } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ProductPrice {
  id: number
  productCode: string
  productName: string
  merchantName: string
  originalPrice: number
  currentPrice: number
  costPrice: number
  profitMargin: number
  status: string
}

const ProductPrice = () => {
  const [tableData, setTableData] = useState<ProductPrice[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ productName: '', merchantName: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentProduct, setCurrentProduct] = useState<ProductPrice | null>(null)
  const [newPrice, setNewPrice] = useState(0)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/product/price')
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
  const handleReset = () => { setSearchForm({ productName: '', merchantName: '' }); handleSearch() }
  const handleEditPrice = (row: ProductPrice) => { setCurrentProduct(row); setNewPrice(row.currentPrice); setDialogVisible(true) }
  const handleSavePrice = () => { toast.success('价格更新成功'); setDialogVisible(false); fetchDataRef.current() }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">商品价格管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商品名称</label>
              <Input value={searchForm.productName} onChange={(e) => setSearchForm(prev => ({ ...prev, productName: e.target.value }))} placeholder="请输入商品名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商家名称</label>
              <Input value={searchForm.merchantName} onChange={(e) => setSearchForm(prev => ({ ...prev, merchantName: e.target.value }))} placeholder="请输入商家名称" className="w-48" />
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
                  <th className="px-4 py-3 text-left font-medium">商品编码</th>
                  <th className="px-4 py-3 text-left font-medium">商品名称</th>
                  <th className="px-4 py-3 text-left font-medium">商家名称</th>
                  <th className="px-4 py-3 text-right font-medium">原价</th>
                  <th className="px-4 py-3 text-right font-medium">现价</th>
                  <th className="px-4 py-3 text-right font-medium">成本价</th>
                  <th className="px-4 py-3 text-center font-medium">利润率</th>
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
                      <td className="px-4 py-3">{row.productCode}</td>
                      <td className="px-4 py-3">{row.productName}</td>
                      <td className="px-4 py-3">{row.merchantName}</td>
                      <td className="px-4 py-3 text-right"><span className="line-through text-muted-foreground">¥{row.originalPrice.toFixed(2)}</span></td>
                      <td className="px-4 py-3 text-right text-red-500 font-bold">¥{row.currentPrice.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">¥{row.costPrice.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">
                        <Badge className={row.profitMargin >= 20 ? 'bg-green-100 text-green-800' : row.profitMargin >= 10 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}>
                          {row.profitMargin.toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="outline" size="sm" onClick={() => handleEditPrice(row)}><Edit className="w-3 h-3 mr-1" />调价</Button>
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
        <DialogContent className="max-w-[400px]">
          <DialogHeader><DialogTitle>调整价格</DialogTitle></DialogHeader>
          {currentProduct && (
            <div className="space-y-4 py-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品名称</label><p className="text-sm font-medium">{currentProduct.productName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">当前价格</label><p className="text-sm font-medium text-red-500">¥{currentProduct.currentPrice.toFixed(2)}</p></div>
              <div className="space-y-2">
                <label className="text-sm font-medium">新价格</label>
                <Input type="number" value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} placeholder="请输入新价格" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSavePrice}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ProductPrice
