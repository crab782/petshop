import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, AlertCircle, ImageOff } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/Dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'
import {
  getMerchantProductsPaged, deleteProduct, updateProductStatus,
  batchUpdateProductStatus, batchDeleteProducts, getCategories,
  type MerchantProduct, type ProductQuery,
} from '@/api/merchant'

const STORAGE_WARNING_THRESHOLD = 10

const tradeModeOptions = [
  { label: '全部', value: 'all' },
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' },
]

const defaultQuery: ProductQuery = {
  page: 1,
  pageSize: 10,
  name: '',
  categoryId: undefined,
  petTypeId: undefined,
  tradeMode: 'all',
  isNearExpiry: undefined,
  prescriptionRequired: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  stockStatus: 'all',
  status: 'all',
  type: 'all',
}

const getStockStatus = (stock: number) => {
  if (stock <= 0) return { variant: 'destructive' as const, text: '缺货', className: 'bg-red-100 text-red-800 hover:bg-red-100' }
  if (stock <= STORAGE_WARNING_THRESHOLD) return { variant: 'warning' as const, text: '库存不足', className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' }
  return { variant: 'default' as const, text: '有货', className: 'bg-green-100 text-green-800 hover:bg-green-100' }
}

const getProductTypeLabel = (type?: string) => (!type || type !== 'live_pet' ? '宠物周边' : '活体宠物')
const getTradeModeLabel = (tradeMode?: string) =>
  ({ retail: '零售', wholesale: '批发', auction: '拍卖', crowdfunding: '众筹' }[tradeMode || ''] || '零售')

const getSpecialAttributeTags = (row: MerchantProduct) => {
  const tags: Array<{ className: string; text: string }> = []
  if (row.isNearExpiry) tags.push({ className: 'bg-yellow-100 text-yellow-800', text: '临期' })
  if (row.prescriptionRequired) tags.push({ className: 'bg-red-100 text-red-800', text: '处方' })
  if (row.secondHandCondition) tags.push({ className: 'bg-blue-100 text-blue-800', text: '二手' })
  return tags
}

export default function MerchantProductsPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<MerchantProduct[]>([])
  const [selectedRows, setSelectedRows] = useState<number[]>([])
  const [categoryOptions, setCategoryOptions] = useState<{ id: number; name: string }[]>([])
  const [queryParams, setQueryParams] = useState<ProductQuery>(defaultQuery)
  const [debouncedName, setDebouncedName] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [confirmDialog, setConfirmDialog] = useState<{
    title: string
    message: string
    onConfirm: () => Promise<void>
  } | null>(null)
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false)
  const [previewImageUrl, setPreviewImageUrl] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedName(queryParams.name || ''), 300)
    return () => window.clearTimeout(timer)
  }, [queryParams.name])

  const fetchProducts = useCallback(async (targetPage = page, targetSize = pageSize, name = debouncedName) => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page: targetPage - 1,
        size: targetSize,
        name: name || undefined,
        categoryId: queryParams.categoryId,
        petTypeId: queryParams.petTypeId,
        tradeMode: queryParams.tradeMode === 'all' ? undefined : queryParams.tradeMode,
        isNearExpiry: queryParams.isNearExpiry,
        prescriptionRequired: queryParams.prescriptionRequired,
        status: queryParams.status === 'all' ? undefined : queryParams.status,
      }
      const result = await getMerchantProductsPaged(params)
      setProducts(result?.content || [])
      setTotal(result?.totalElements || 0)
    } catch {
      setError('加载失败，请重试')
      toast.error('获取商品列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, debouncedName, queryParams.categoryId, queryParams.petTypeId, queryParams.tradeMode, queryParams.isNearExpiry, queryParams.prescriptionRequired, queryParams.status])

  useEffect(() => {
    let active = true
    getCategories()
      .then((res) => {
        if (!active) return
        setCategoryOptions((res || []) as { id: number; name: string }[])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    void fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    setPage(1)
    void fetchProducts(1, pageSize, debouncedName)
    // 名称防抖变化后重新查询
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedName])

  const updateQuery = (patch: Partial<ProductQuery>) => setQueryParams((prev) => ({ ...prev, ...patch }))

  const handleSearch = () => {
    setPage(1)
    void fetchProducts(1, pageSize, queryParams.name || '')
  }

  const handleReset = () => {
    setQueryParams(defaultQuery)
    setDebouncedName('')
    setPage(1)
    setPageSize(10)
    void fetchProducts(1, 10, '')
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    void fetchProducts(nextPage, pageSize, debouncedName)
  }

  const handleSizeChange = (nextSize: number) => {
    setPageSize(nextSize)
    setPage(1)
    void fetchProducts(1, nextSize, debouncedName)
  }

  const toggleRowSelection = (id: number) =>
    setSelectedRows((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const toggleSelectAll = () =>
    setSelectedRows((prev) =>
      prev.length === products.length && products.length > 0 ? [] : products.map((p) => p.id)
    )

  const showConfirm = (title: string, message: string, onConfirm: () => Promise<void>) =>
    setConfirmDialog({ title, message, onConfirm })

  const handleConfirmConfirm = async () => {
    if (confirmDialog) {
      await confirmDialog.onConfirm()
      setConfirmDialog(null)
    }
  }

  const handleDelete = (row: MerchantProduct) =>
    showConfirm('删除确认', `确定要删除商品「${row.name}」吗？`, async () => {
      await deleteProduct(row.id)
      toast.success('删除成功')
      const nextPage = products.length === 1 && page > 1 ? page - 1 : page
      setPage(nextPage)
      await fetchProducts(nextPage, pageSize, debouncedName)
    })

  const handleStatusChange = async (row: MerchantProduct) => {
    const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
    const oldStatus = row.status
    setProducts((prev) => prev.map((p) => (p.id === row.id ? { ...p, status: newStatus } : p)))
    try {
      await updateProductStatus(row.id, newStatus)
      toast.success(`${newStatus === 'enabled' ? '启用' : '禁用'}成功`)
    } catch (err) {
      setProducts((prev) => prev.map((p) => (p.id === row.id ? { ...p, status: oldStatus } : p)))
      toast.error(err instanceof Error ? err.message : '状态更新失败')
    }
  }

  const handleBatchEnable = () => {
    if (selectedRows.length === 0) { toast.warning('请先选择商品'); return }
    const ids = [...selectedRows]
    showConfirm('批量启用确认', `确定要启用选中的 ${ids.length} 个商品吗？`, async () => {
      await batchUpdateProductStatus(ids, 'enabled')
      toast.success('批量启用成功')
      setSelectedRows([])
      await fetchProducts(page, pageSize, debouncedName)
    })
  }

  const handleBatchDisable = () => {
    if (selectedRows.length === 0) { toast.warning('请先选择商品'); return }
    const ids = [...selectedRows]
    showConfirm('批量禁用确认', `确定要禁用选中的 ${ids.length} 个商品吗？`, async () => {
      await batchUpdateProductStatus(ids, 'disabled')
      toast.success('批量禁用成功')
      setSelectedRows([])
      await fetchProducts(page, pageSize, debouncedName)
    })
  }

  const handleBatchDelete = () => {
    if (selectedRows.length === 0) { toast.warning('请先选择商品'); return }
    const ids = [...selectedRows]
    showConfirm('批量删除确认', `确定要删除选中的 ${ids.length} 个商品吗？此操作不可恢复。`, async () => {
      await batchDeleteProducts(ids)
      toast.success('批量删除成功')
      const nextPage = products.length === ids.length && page > 1 ? page - 1 : page
      setPage(nextPage)
      setSelectedRows([])
      await fetchProducts(nextPage, pageSize, debouncedName)
    })
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="merchant-products">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-800">商品管理</h2>
        <Button onClick={() => navigate('/merchant/product-edit')}>
          <Plus className="h-4 w-4 mr-1" />添加商品
        </Button>
      </div>

      <div className="bg-gray-50 p-5 rounded-lg mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">商品名称</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={queryParams.name || ''}
                onChange={(e) => updateQuery({ name: e.target.value })}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
                placeholder="请输入商品名称"
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">商品分类</Label>
            <Select
              value={queryParams.categoryId ? String(queryParams.categoryId) : '__all__'}
              onValueChange={(v) => { updateQuery({ categoryId: v === '__all__' ? undefined : Number(v) }); setPage(1) }}
            >
              <SelectTrigger><SelectValue placeholder="请选择分类" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">全部</SelectItem>
                {categoryOptions.map((cat) => <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">商品类型</Label>
            <Select value={queryParams.type || 'all'} onValueChange={(v) => { updateQuery({ type: v as ProductQuery['type'] }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="请选择类型" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="live_pet">活体宠物</SelectItem>
                <SelectItem value="pet_supplies">宠物周边</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">交易模式</Label>
            <Select value={queryParams.tradeMode || 'all'} onValueChange={(v) => { updateQuery({ tradeMode: v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="请选择模式" /></SelectTrigger>
              <SelectContent>{tradeModeOptions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">状态</Label>
            <Select value={queryParams.status || 'all'} onValueChange={(v) => { updateQuery({ status: v as ProductQuery['status'] }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="请选择状态" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="enabled">启用</SelectItem>
                <SelectItem value="disabled">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">特殊属性</Label>
            <div className="flex gap-2">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={queryParams.isNearExpiry === true}
                  onChange={(e) => { updateQuery({ isNearExpiry: e.target.checked ? true : undefined }); setPage(1) }} />
                <span className="text-sm">临期</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={queryParams.prescriptionRequired === true}
                  onChange={(e) => { updateQuery({ prescriptionRequired: e.target.checked ? true : undefined }); setPage(1) }} />
                <span className="text-sm">处方</span>
              </label>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">价格区间</Label>
            <div className="flex items-center gap-2">
              <Input type="number" min={0} step={0.01} placeholder="最低价" className="w-24"
                value={queryParams.minPrice ?? ''}
                onChange={(e) => updateQuery({ minPrice: e.target.value === '' ? undefined : Number(e.target.value) })} />
              <span className="text-gray-500">-</span>
              <Input type="number" min={0} step={0.01} placeholder="最高价" className="w-24"
                value={queryParams.maxPrice ?? ''}
                onChange={(e) => updateQuery({ maxPrice: e.target.value === '' ? undefined : Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={handleSearch}><Search className="h-4 w-4 mr-1" />搜索</Button>
            <Button variant="outline" onClick={handleReset}><RefreshCw className="h-4 w-4 mr-1" />重置</Button>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <Button variant="outline" disabled={selectedRows.length === 0} onClick={handleBatchEnable}>批量启用</Button>
        <Button variant="outline" disabled={selectedRows.length === 0} onClick={handleBatchDisable}>批量禁用</Button>
        <Button variant="destructive" disabled={selectedRows.length === 0} onClick={handleBatchDelete}>批量删除</Button>
        {selectedRows.length > 0 && <span className="ml-4 text-sm text-gray-500 self-center">已选择 {selectedRows.length} 项</span>}
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertCircle className="w-10 h-10 mx-auto mb-2 text-gray-400" />
              <p className="text-gray-500 mb-2">{error}</p>
              <Button size="sm" onClick={() => void fetchProducts()}>重试</Button>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    {['', '商品类型', '商品图片', '商品名称', '分类', '交易模式', '特殊属性', '价格', '库存', '状态', '创建时间', '操作'].map((label, idx) => (
                      <th key={idx} className={`py-3 px-4 text-left text-sm font-medium text-gray-600 ${idx === 0 ? 'w-12' : ''}`}>
                        {idx === 0 ? <input type="checkbox" aria-label="全选" checked={selectedRows.length === products.length && products.length > 0} onChange={toggleSelectAll} /> : label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const stock = getStockStatus(product.stock)
                    const specialTags = getSpecialAttributeTags(product)
                    return (
                      <tr key={product.id} className={`border-b border-gray-100 hover:bg-gray-50 transition ${selectedRows.includes(product.id) ? 'bg-blue-50' : ''}`}>
                        <td className="py-3 px-4">
                          <input type="checkbox" aria-label={`选择 ${product.name}`} checked={selectedRows.includes(product.id)} onChange={() => toggleRowSelection(product.id)} />
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${product.type === 'live_pet' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                            {getProductTypeLabel(product.type)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {product.image ? (
                            <div className="w-14 h-14 rounded overflow-hidden cursor-pointer" onClick={() => { setPreviewImageUrl(product.image!); setImagePreviewVisible(true) }}>
                              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="w-14 h-14 rounded bg-gray-100 flex items-center justify-center"><ImageOff className="w-5 h-5 text-gray-400" /></div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700 max-w-[200px] truncate" title={product.name}>{product.name}</td>
                        <td className="py-3 px-4 text-sm text-gray-700">{product.category || '-'}</td>
                        <td className="py-3 px-4"><span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">{getTradeModeLabel(product.tradeMode)}</span></td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {specialTags.map((tag, idx) => (
                              <span key={idx} className={`px-2 py-0.5 rounded text-xs font-medium ${tag.className}`}>{tag.text}</span>
                            ))}
                            {specialTags.length === 0 && <span className="text-sm text-gray-400">-</span>}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm font-semibold text-red-500">¥{product.price.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col gap-1">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${stock.className}`}>{stock.text}</span>
                            {product.stock > 0 && <span className="text-xs text-gray-500">库存: {product.stock}</span>}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" aria-label={`${product.name} 状态切换`} className="sr-only peer" checked={product.status === 'enabled'} onChange={() => void handleStatusChange(product)} />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                          </label>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">{product.createdAt ? new Date(product.createdAt).toLocaleDateString('zh-CN') : '-'}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => navigate({ pathname: '/merchant/product-edit', search: `?id=${product.id}` })}>
                              <Edit className="h-4 w-4 mr-1" />编辑
                            </Button>
                            <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => handleDelete(product)}>
                              <Trash2 className="h-4 w-4 mr-1" />删除
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <DataPagination
            currentPage={page}
            pageSize={pageSize}
            total={total}
            showTotal
            onPageChange={handlePageChange}
            onSizeChange={handleSizeChange}
          />
        </CardContent>
      </Card>

      <Dialog open={!!confirmDialog} onOpenChange={(open) => { if (!open) setConfirmDialog(null) }}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{confirmDialog?.title}</DialogTitle>
            <DialogDescription>{confirmDialog?.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(null)}>取消</Button>
            <Button onClick={handleConfirmConfirm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={imagePreviewVisible} onOpenChange={setImagePreviewVisible}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader><DialogTitle>图片预览</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">查看商品大图</DialogDescription>
          <div className="flex justify-center"><img src={previewImageUrl} alt="Preview" className="max-w-full max-h-[60vh] object-contain" /></div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
