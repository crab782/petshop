import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface InventoryItem {
  id: number
  productName: string
  sku: string
  category: string
  currentStock: number
  availableStock: number
  lockedStock: number
  warehouse: string
  location: string
  unit: string
  costPrice: number
  status: 'normal' | 'warning' | 'out_of_stock'
}

const InventoryList = () => {
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [warehouseFilter, setWarehouseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchInventoryList = async () => {
    setLoading(true)
    try {
      const mockData: InventoryItem[] = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        productName: `商品${i + 1}`,
        sku: `SKU${String(i + 1).padStart(6, '0')}`,
        category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
        currentStock: Math.floor(Math.random() * 200),
        availableStock: Math.floor(Math.random() * 180),
        lockedStock: Math.floor(Math.random() * 20),
        warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
        location: `库位${String(Math.floor(Math.random() * 100)).padStart(3, '0')}`,
        unit: '件',
        costPrice: Math.floor(Math.random() * 500) + 50,
        status: ['normal', 'warning', 'out_of_stock'][Math.floor(Math.random() * 3)] as any
      }))
      setInventoryList(mockData)
      setTotal(mockData.length)
    } catch (error) {
      toast.error('获取库存列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchInventoryListRef = useRef(fetchInventoryList)
  fetchInventoryListRef.current = fetchInventoryList

  const filteredList = inventoryList.filter(item => {
    const matchSearch = !searchQuery || 
      item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase())
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter
    const matchWarehouse = warehouseFilter === 'all' || item.warehouse === warehouseFilter
    const matchStatus = statusFilter === 'all' || item.status === statusFilter
    return matchSearch && matchCategory && matchWarehouse && matchStatus
  })

  const paginatedList = filteredList.slice((page - 1) * 10, page * 10)

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      normal: '正常',
      warning: '预警',
      out_of_stock: '缺货'
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      normal: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      out_of_stock: 'bg-red-100 text-red-800'
    }
    return map[status] || 'bg-gray-100 text-gray-800'
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  useEffect(() => {
    fetchInventoryListRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>库存列表</CardTitle>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新增库存
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索商品名称、SKU..."
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                <SelectItem value="主粮">主粮</SelectItem>
                <SelectItem value="零食">零食</SelectItem>
                <SelectItem value="用品">用品</SelectItem>
                <SelectItem value="药品">药品</SelectItem>
                <SelectItem value="玩具">玩具</SelectItem>
              </SelectContent>
            </Select>
            <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部仓库</SelectItem>
                <SelectItem value="主仓库">主仓库</SelectItem>
                <SelectItem value="分仓库 A">分仓库 A</SelectItem>
                <SelectItem value="分仓库 B">分仓库 B</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="normal">正常</SelectItem>
                <SelectItem value="warning">预警</SelectItem>
                <SelectItem value="out_of_stock">缺货</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => setPage(1)}>
              <Search className="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" onClick={fetchInventoryList}>
              <RefreshCw className="h-4 w-4 mr-2" />
              刷新
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>商品信息</TableHead>
                <TableHead className="w-32">SKU</TableHead>
                <TableHead className="w-24">分类</TableHead>
                <TableHead className="w-24">仓库</TableHead>
                <TableHead className="w-24">库位</TableHead>
                <TableHead className="text-right">当前库存</TableHead>
                <TableHead className="text-right">可用库存</TableHead>
                <TableHead className="text-right">锁定库存</TableHead>
                <TableHead className="text-right">成本价</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedList.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={12} className="text-center py-8 text-gray-500">暂无库存数据</TableCell>
                </TableRow>
              )}
              {paginatedList.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{row.productName}</div>
                      <div className="text-xs text-gray-500">{row.unit}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">{row.sku}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.category}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{row.warehouse}</TableCell>
                  <TableCell className="text-sm">{row.location}</TableCell>
                  <TableCell className="text-right font-medium">{row.currentStock}</TableCell>
                  <TableCell className="text-right font-medium text-green-600">{row.availableStock}</TableCell>
                  <TableCell className="text-right text-yellow-600">{row.lockedStock}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.costPrice)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(row.status)}>
                      {getStatusLabel(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-500">共 {total} 条记录</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="px-3 py-1 text-sm">{page} / {Math.ceil(total / 10) || 1}</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / 10)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InventoryList
