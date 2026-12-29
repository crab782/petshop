import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { FileCheck, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ProductAudit {
  id: number
  productCode: string
  productName: string
  merchantName: string
  category: string
  price: number
  status: string
  submitTime: string
}

const ProductAudit = () => {
  const [tableData, setTableData] = useState<ProductAudit[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ productName: '', merchantName: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentProduct, setCurrentProduct] = useState<ProductAudit | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/product/audit')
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
  const handleReset = () => { setSearchForm({ productName: '', merchantName: '', status: '' }); handleSearch() }
  const handleViewDetail = (row: ProductAudit) => { setCurrentProduct(row); setDialogVisible(true) }
  const handleApprove = () => { toast.success('审核通过'); setDialogVisible(false); fetchDataRef.current() }
  const handleReject = () => { toast.info('拒绝功能待实现'); setDialogVisible(false) }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">商品审核</CardTitle></CardHeader>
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
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">审核状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">商家名称</th>
                  <th className="px-4 py-3 text-left font-medium">分类</th>
                  <th className="px-4 py-3 text-right font-medium">价格</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
                  <th className="px-4 py-3 text-left font-medium">提交时间</th>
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
                      <td className="px-4 py-3">{row.category}</td>
                      <td className="px-4 py-3 text-right text-red-500">¥{row.price.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待审核</Badge>}
                        {row.status === 'approved' && <Badge className="bg-green-100 text-green-800">已通过</Badge>}
                        {row.status === 'rejected' && <Badge variant="destructive">已拒绝</Badge>}
                      </td>
                      <td className="px-4 py-3">{row.submitTime}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          {row.status === 'pending' && (
                            <>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>通过</Button>
                              <Button variant="destructive" size="sm" onClick={handleReject}>拒绝</Button>
                            </>
                          )}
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
        <DialogContent className="max-w-[600px]">
          <DialogHeader><DialogTitle>商品详情</DialogTitle></DialogHeader>
          {currentProduct && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品编码</label><p className="text-sm font-medium">{currentProduct.productCode}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品名称</label><p className="text-sm font-medium">{currentProduct.productName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商家名称</label><p className="text-sm font-medium">{currentProduct.merchantName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">分类</label><p className="text-sm font-medium">{currentProduct.category}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">价格</label><p className="text-sm font-medium text-red-500">¥{currentProduct.price.toFixed(2)}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">提交时间</label><p className="text-sm font-medium">{currentProduct.submitTime}</p></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
            {currentProduct?.status === 'pending' && (
              <>
                <Button className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>通过</Button>
                <Button variant="destructive" onClick={handleReject}>拒绝</Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ProductAudit
