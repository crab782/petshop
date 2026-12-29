import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { AlertTriangle, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface WarningItem {
  id: number
  productCode: string
  productName: string
  warehouse: string
  stockQuantity: number
  warningStock: number
  shortage: number
}

const InventoryWarning = () => {
  const [tableData, setTableData] = useState<WarningItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ productName: '', warehouse: '' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/inventory/warning')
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
  const handleReset = () => { setSearchForm({ productName: '', warehouse: '' }); handleSearch() }
  const handlePurchase = () => { toast.info('采购功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">库存预警管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商品名称</label>
              <Input value={searchForm.productName} onChange={(e) => setSearchForm(prev => ({ ...prev, productName: e.target.value }))} placeholder="请输入商品名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">仓库</label>
              <Input value={searchForm.warehouse} onChange={(e) => setSearchForm(prev => ({ ...prev, warehouse: e.target.value }))} placeholder="请输入仓库名称" className="w-36" />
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
                  <th className="px-4 py-3 text-left font-medium">仓库</th>
                  <th className="px-4 py-3 text-center font-medium">当前库存</th>
                  <th className="px-4 py-3 text-center font-medium">预警库存</th>
                  <th className="px-4 py-3 text-center font-medium">缺口数量</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : tableData.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3">{row.productCode}</td>
                      <td className="px-4 py-3">{row.productName}</td>
                      <td className="px-4 py-3">{row.warehouse}</td>
                      <td className="px-4 py-3 text-center"><span className="text-red-500 font-bold">{row.stockQuantity}</span></td>
                      <td className="px-4 py-3 text-center">{row.warningStock}</td>
                      <td className="px-4 py-3 text-center"><Badge variant="destructive">{row.shortage}</Badge></td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="outline" size="sm" onClick={handlePurchase}>采购</Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InventoryWarning
