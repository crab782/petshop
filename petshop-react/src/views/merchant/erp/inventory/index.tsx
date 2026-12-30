import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Package, AlertTriangle, TrendingUp, TrendingDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { getInventoryStats, getInventoryProducts, InventoryStats, InventoryProduct } from '@/api/erp'
import { toast } from 'sonner'

const InventoryIndex = () => {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<InventoryStats | null>(null)
  const [products, setProducts] = useState<InventoryProduct[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const statusMap: Record<string, { text: string; className: string }> = {
    normal: { text: '正常', className: 'bg-green-100 text-green-700' },
    warning: { text: '预警', className: 'bg-yellow-100 text-yellow-700' },
    out_of_stock: { text: '缺货', className: 'bg-red-100 text-red-700' }
  }

  const fetchStats = async () => {
    try {
      const res = await getInventoryStats()
      setStats(res)
    } catch (error) {
      console.error('获取库存统计失败:', error)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await getInventoryProducts({ page, pageSize: 10 })
      if (Array.isArray(res)) {
        setProducts(res)
        setTotal(res.length)
      } else if (res && 'data' in res) {
        setProducts(res.data || [])
        setTotal(res.total || 0)
      }
    } catch (error) {
      toast.error('获取库存列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchProductsRef = useRef(fetchProducts)
  fetchProductsRef.current = fetchProducts

  useEffect(() => {
    fetchStats()
    fetchProductsRef.current()
  }, [page, fetchProductsRef])

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">SKU总数</div>
              <div className="text-2xl font-bold">{stats?.totalSkuCount || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">库存总值</div>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(stats?.totalInventoryValue || 0)}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">预警商品</div>
              <div className="text-2xl font-bold text-red-600">{stats?.warningCount || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">今日出库</div>
              <div className="text-2xl font-bold text-purple-600">{stats?.todayOutCount || 0}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>库存列表</CardTitle>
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
                    <TableHead>商品信息</TableHead>
                    <TableHead className="w-[100px]">SKU</TableHead>
                    <TableHead className="w-[100px]">分类</TableHead>
                    <TableHead className="text-right">当前库存</TableHead>
                    <TableHead className="text-right">可用库存</TableHead>
                    <TableHead className="text-right">成本价</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{row.name}</div>
                          <div className="text-xs text-gray-500">{row.unit}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">{row.sku}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{row.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.currentStock}</TableCell>
                      <TableCell className="text-right">{row.availableStock}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.costPrice)}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {products.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无库存数据</TableCell>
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
    </div>
  )
}

export default InventoryIndex
