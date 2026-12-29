import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { TrendingDown, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface SlowMovingItem {
  id: number
  productCode: string
  productName: string
  category: string
  stockQuantity: number
  lastSaleDate: string
  daysNoSale: number
  avgDailySales: number
}

const SlowMovingInventory = () => {
  const [tableData, setTableData] = useState<SlowMovingItem[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })
  const [searchForm, setSearchForm] = useState({ productName: '', daysThreshold: '30' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/inventory/slow-moving')
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records || [])
        setPagination(prev => ({ ...prev, total: res.data.total }))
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
  const handleReset = () => { setSearchForm({ productName: '', daysThreshold: '30' }); handleSearch() }
  const handlePromotion = () => { toast.info('促销功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">滞销商品管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商品名称</label>
              <Input value={searchForm.productName} onChange={(e) => setSearchForm(prev => ({ ...prev, productName: e.target.value }))} placeholder="请输入商品名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">滞销天数</label>
              <Select value={searchForm.daysThreshold} onValueChange={(value) => setSearchForm(prev => ({ ...prev, daysThreshold: value }))}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30天以上</SelectItem>
                  <SelectItem value="60">60天以上</SelectItem>
                  <SelectItem value="90">90天以上</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">商品编码</th>
                  <th className="px-4 py-3 text-left font-medium">商品名称</th>
                  <th className="px-4 py-3 text-left font-medium">分类</th>
                  <th className="px-4 py-3 text-center font-medium">库存数量</th>
                  <th className="px-4 py-3 text-left font-medium">最后销售日期</th>
                  <th className="px-4 py-3 text-center font-medium">未销售天数</th>
                  <th className="px-4 py-3 text-center font-medium">日均销量</th>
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
                      <td className="px-4 py-3">{row.category}</td>
                      <td className="px-4 py-3 text-center">{row.stockQuantity}</td>
                      <td className="px-4 py-3">{row.lastSaleDate}</td>
                      <td className="px-4 py-3 text-center"><span className="text-red-500 font-bold">{row.daysNoSale} 天</span></td>
                      <td className="px-4 py-3 text-center">{row.avgDailySales.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="outline" size="sm" onClick={handlePromotion}>促销</Button>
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

export default SlowMovingInventory
