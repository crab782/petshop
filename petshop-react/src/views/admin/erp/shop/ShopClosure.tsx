import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { XCircle, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ShopClosure {
  id: number
  shopName: string
  merchantName: string
  closureType: string
  closureReason: string
  closureDate: string
  status: string
}

const ShopClosure = () => {
  const [tableData, setTableData] = useState<ShopClosure[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ shopName: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentShop, setCurrentShop] = useState<ShopClosure | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/shop/closure')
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
  const handleReset = () => { setSearchForm({ shopName: '', status: '' }); handleSearch() }
  const handleViewDetail = (row: ShopClosure) => { setCurrentShop(row); setDialogVisible(true) }
  const handleReopen = () => { toast.success('店铺已恢复营业'); setDialogVisible(false); fetchDataRef.current() }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">店铺关店管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">店铺名称</label>
              <Input value={searchForm.shopName} onChange={(e) => setSearchForm(prev => ({ ...prev, shopName: e.target.value }))} placeholder="请输入店铺名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="closed">已关闭</SelectItem>
                  <SelectItem value="suspended">已暂停</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">店铺名称</th>
                  <th className="px-4 py-3 text-left font-medium">商家名称</th>
                  <th className="px-4 py-3 text-left font-medium">关闭类型</th>
                  <th className="px-4 py-3 text-left font-medium">关闭原因</th>
                  <th className="px-4 py-3 text-left font-medium">关闭日期</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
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
                      <td className="px-4 py-3">{row.shopName}</td>
                      <td className="px-4 py-3">{row.merchantName}</td>
                      <td className="px-4 py-3">
                        {row.closureType === 'permanent' ? <Badge variant="destructive">永久关闭</Badge> : <Badge variant="secondary">临时关闭</Badge>}
                      </td>
                      <td className="px-4 py-3">{row.closureReason}</td>
                      <td className="px-4 py-3">{row.closureDate}</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'closed' ? <Badge variant="destructive">已关闭</Badge> : <Badge variant="secondary">已暂停</Badge>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          {row.closureType !== 'permanent' && <Button size="sm" onClick={handleReopen}>恢复营业</Button>}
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
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>店铺详情</DialogTitle></DialogHeader>
          {currentShop && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">店铺名称</label><p className="text-sm font-medium">{currentShop.shopName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商家名称</label><p className="text-sm font-medium">{currentShop.merchantName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">关闭类型</label>
                {currentShop.closureType === 'permanent' ? <Badge variant="destructive">永久关闭</Badge> : <Badge variant="secondary">临时关闭</Badge>}
              </div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">关闭日期</label><p className="text-sm font-medium">{currentShop.closureDate}</p></div>
              <div className="space-y-1 col-span-2"><label className="text-sm text-muted-foreground">关闭原因</label><p className="text-sm font-medium">{currentShop.closureReason}</p></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
            {currentShop?.closureType !== 'permanent' && <Button onClick={handleReopen}>恢复营业</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ShopClosure
