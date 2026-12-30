import { useState, useEffect, useMemo, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import { Search, RefreshCw, Edit, Download, Upload } from 'lucide-react'
import { toast } from 'sonner'

interface InventoryProduct {
  id: number
  name: string
  category: string
  currentStock: number
  lockedStock: number
  availableStock: number
  warehouse: string
  stockStatus: 'sufficient' | 'low' | 'out_of_stock'
  unit: string
  price: number
}

const ProductList = () => {
  const [products, setProducts] = useState<InventoryProduct[]>([])
  const [selectedRows, setSelectedRows] = useState<InventoryProduct[]>([])
  const [editDialogVisible, setEditDialogVisible] = useState(false)
  const [editingProduct, setEditingProduct] = useState<InventoryProduct | null>(null)
  const [editForm, setEditForm] = useState({ stock: 0 })
  const [queryParams, setQueryParams] = useState({
    name: '',
    categoryId: 'all',
    warehouseId: 'all',
    stockStatus: 'all'
  })
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalElements, setTotalElements] = useState(50)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const mockData: InventoryProduct[] = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `商品名称${i + 1}`,
        category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
        currentStock: Math.floor(Math.random() * 100),
        lockedStock: Math.floor(Math.random() * 10),
        availableStock: Math.floor(Math.random() * 90),
        warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
        stockStatus: ['sufficient', 'low', 'out_of_stock'][Math.floor(Math.random() * 3)] as any,
        unit: '件',
        price: Math.floor(Math.random() * 500) + 10
      }))
      setProducts(mockData)
      setTotalElements(50)
    } catch (error) {
      toast.error('获取商品库存列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSearch = () => {
    setCurrentPage(1)
    fetchProducts()
  }

  const handleReset = () => {
    setQueryParams({
      name: '',
      categoryId: 'all',
      warehouseId: 'all',
      stockStatus: 'all'
    })
    setCurrentPage(1)
    fetchProducts()
  }

  const handleSelectionChange = (row: InventoryProduct, checked: boolean) => {
    if (checked) {
      if (!selectedRows.find(r => r.id === row.id)) {
        setSelectedRows(prev => ([...prev, row]))
      }
    } else {
      setSelectedRows(selectedRows.filter(r => r.id !== row.id))
    }
  }

  const handleEdit = (row: InventoryProduct) => {
    setEditingProduct(row)
    setEditForm({ stock: row.availableStock })
    setEditDialogVisible(true)
  }

  const handleSaveEdit = async () => {
    if (editingProduct) {
      setProducts(products.map(p => 
        p.id === editingProduct.id ? { ...p, availableStock: editForm.stock } : p
      ))
      toast.success('库存修改成功')
      setEditDialogVisible(false)
    }
  }

  const handleExport = () => {
    toast.success('导出成功')
  }

  const handleImport = () => {
    toast.info('导入功能开发中')
  }

  const getStockStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      sufficient: '库存充足',
      low: '库存紧张',
      out_of_stock: '缺货'
    }
    return map[status] || '-'
  }

  const getStockStatusVariant = (status: string) => {
    const map: Record<string, 'success' | 'warning' | 'destructive'> = {
      sufficient: 'success',
      low: 'warning',
      out_of_stock: 'destructive'
    }
    return map[status] || 'warning'
  }

  const totalPages = useMemo(() => Math.ceil(totalElements / pageSize), [totalElements, pageSize])
  const visiblePages = useMemo(() => {
    const start = Math.max(1, currentPage - 2)
    const end = Math.min(totalPages, currentPage + 2)
    const pages: number[] = []
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    return pages
  }, [currentPage, totalPages])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>商品库存列表</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleImport}>
                <Upload className="w-4 h-4 mr-2" />
                导入
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                导出
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">商品名称</label>
              <Input
                value={queryParams.name}
                onChange={(e) => setQueryParams(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入商品名称"
                className="w-[200px]"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">商品分类</label>
              <Select value={queryParams.categoryId} onValueChange={(v) => setQueryParams(prev => ({ ...prev, categoryId: v }))}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="main_food">主粮</SelectItem>
                  <SelectItem value="snack">零食</SelectItem>
                  <SelectItem value="supplies">用品</SelectItem>
                  <SelectItem value="medicine">药品</SelectItem>
                  <SelectItem value="toy">玩具</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">仓库</label>
              <Select value={queryParams.warehouseId} onValueChange={(v) => setQueryParams(prev => ({ ...prev, warehouseId: v }))}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="main">主仓库</SelectItem>
                  <SelectItem value="sub_a">分仓库 A</SelectItem>
                  <SelectItem value="sub_b">分仓库 B</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">库存状态</label>
              <Select value={queryParams.stockStatus} onValueChange={(v) => setQueryParams(prev => ({ ...prev, stockStatus: v }))}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="sufficient">库存充足</SelectItem>
                  <SelectItem value="low">库存紧张</SelectItem>
                  <SelectItem value="out_of_stock">缺货</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-2" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" />
                重置
              </Button>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[55px]">
                  <Checkbox />
                </TableHead>
                <TableHead className="min-w-[180px]">商品名称</TableHead>
                <TableHead className="w-[120px]">分类</TableHead>
                <TableHead className="w-[120px]">仓库</TableHead>
                <TableHead className="w-[280px]">库存数量</TableHead>
                <TableHead className="w-[120px]">库存状态</TableHead>
                <TableHead className="w-[120px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedRows.some(r => r.id === row.id)}
                      onCheckedChange={(checked) => handleSelectionChange(row, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.category}</TableCell>
                  <TableCell>{row.warehouse}</TableCell>
                  <TableCell>
                    <div className="space-y-1 text-sm">
                      <div className="flex gap-2">
                        <span className="text-muted-foreground">当前库存:</span>
                        <span className="font-semibold">{row.currentStock} {row.unit}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-muted-foreground">锁定库存:</span>
                        <span className="font-semibold text-yellow-600">{row.lockedStock} {row.unit}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-muted-foreground">可用库存:</span>
                        <span className="font-semibold text-green-600">{row.availableStock} {row.unit}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStockStatusVariant(row.stockStatus)}>
                      {getStockStatusLabel(row.stockStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" size="sm" onClick={() => handleEdit(row)}>
                      <Edit className="w-4 h-4 mr-1" />
                      编辑库存
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              共 {totalElements} 条
            </div>
            <div className="flex items-center gap-2">
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(parseInt(v)); setCurrentPage(1) }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 条/页</SelectItem>
                  <SelectItem value="20">20 条/页</SelectItem>
                  <SelectItem value="50">50 条/页</SelectItem>
                  <SelectItem value="100">100 条/页</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}>
                上一页
              </Button>
              {visiblePages.map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              ))}
              <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={editDialogVisible} onOpenChange={setEditDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>编辑库存</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium">商品名称</label>
              <Input value={editingProduct?.name} disabled className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium">当前库存</label>
              <Input value={editingProduct?.currentStock.toString()} disabled className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium">可用库存</label>
              <div className="col-span-3">
                <Input
                  type="number"
                  value={editForm.stock}
                  onChange={(e) => setEditForm({ stock: parseInt(e.target.value) || 0 })}
                  min={0}
                  max={editingProduct?.currentStock || 0}
                  className="w-[200px]"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogVisible(false)}>取消</Button>
            <Button onClick={handleSaveEdit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ProductList
