import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { ShieldCheck, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ProductQuality {
  id: number
  productCode: string
  productName: string
  merchantName: string
  batchNo: string
  qualityStatus: string
  inspectionDate: string
  inspector: string
  remark: string
}

const ProductQuality = () => {
  const [tableData, setTableData] = useState<ProductQuality[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ productName: '', qualityStatus: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentProduct, setCurrentProduct] = useState<ProductQuality | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/product/quality')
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
  const handleReset = () => { setSearchForm({ productName: '', qualityStatus: '' }); handleSearch() }
  const handleViewDetail = (row: ProductQuality) => { setCurrentProduct(row); setDialogVisible(true) }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">商品质量管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">商品名称</label>
              <Input value={searchForm.productName} onChange={(e) => setSearchForm(prev => ({ ...prev, productName: e.target.value }))} placeholder="请输入商品名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">质量状态</label>
              <Select value={searchForm.qualityStatus} onValueChange={(value) => setSearchForm(prev => ({ ...prev, qualityStatus: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="qualified">合格</SelectItem>
                  <SelectItem value="unqualified">不合格</SelectItem>
                  <SelectItem value="pending">待检</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">批次号</th>
                  <th className="px-4 py-3 text-center font-medium">质量状态</th>
                  <th className="px-4 py-3 text-left font-medium">检验日期</th>
                  <th className="px-4 py-3 text-left font-medium">检验员</th>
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
                      <td className="px-4 py-3">{row.batchNo}</td>
                      <td className="px-4 py-3 text-center">
                        {row.qualityStatus === 'qualified' && <Badge className="bg-green-100 text-green-800">合格</Badge>}
                        {row.qualityStatus === 'unqualified' && <Badge variant="destructive">不合格</Badge>}
                        {row.qualityStatus === 'pending' && <Badge variant="secondary">待检</Badge>}
                      </td>
                      <td className="px-4 py-3">{row.inspectionDate}</td>
                      <td className="px-4 py-3">{row.inspector}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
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
          <DialogHeader><DialogTitle>质量详情</DialogTitle></DialogHeader>
          {currentProduct && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品编码</label><p className="text-sm font-medium">{currentProduct.productCode}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品名称</label><p className="text-sm font-medium">{currentProduct.productName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商家名称</label><p className="text-sm font-medium">{currentProduct.merchantName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">批次号</label><p className="text-sm font-medium">{currentProduct.batchNo}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">质量状态</label>
                {currentProduct.qualityStatus === 'qualified' && <Badge className="bg-green-100 text-green-800">合格</Badge>}
                {currentProduct.qualityStatus === 'unqualified' && <Badge variant="destructive">不合格</Badge>}
                {currentProduct.qualityStatus === 'pending' && <Badge variant="secondary">待检</Badge>}
              </div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">检验日期</label><p className="text-sm font-medium">{currentProduct.inspectionDate}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">检验员</label><p className="text-sm font-medium">{currentProduct.inspector}</p></div>
              <div className="space-y-1 col-span-2"><label className="text-sm text-muted-foreground">备注</label><p className="text-sm font-medium">{currentProduct.remark || '-'}</p></div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ProductQuality
