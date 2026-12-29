import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { AlertTriangle, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ShopViolation {
  id: number
  shopName: string
  merchantName: string
  violationType: string
  violationContent: string
  penalty: string
  violationDate: string
  status: string
}

const ShopViolation = () => {
  const [tableData, setTableData] = useState<ShopViolation[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ shopName: '', violationType: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentViolation, setCurrentViolation] = useState<ShopViolation | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/shop/violation')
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
  const handleReset = () => { setSearchForm({ shopName: '', violationType: '' }); handleSearch() }
  const handleViewDetail = (row: ShopViolation) => { setCurrentViolation(row); setDialogVisible(true) }
  const handleProcess = () => { toast.info('处理功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">店铺违规管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">店铺名称</label>
              <Input value={searchForm.shopName} onChange={(e) => setSearchForm(prev => ({ ...prev, shopName: e.target.value }))} placeholder="请输入店铺名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">违规类型</label>
              <Select value={searchForm.violationType} onValueChange={(value) => setSearchForm(prev => ({ ...prev, violationType: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="fraud">欺诈行为</SelectItem>
                  <SelectItem value="quality">质量问题</SelectItem>
                  <SelectItem value="service">服务问题</SelectItem>
                  <SelectItem value="other">其他</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">违规类型</th>
                  <th className="px-4 py-3 text-left font-medium">违规内容</th>
                  <th className="px-4 py-3 text-left font-medium">处罚措施</th>
                  <th className="px-4 py-3 text-left font-medium">违规日期</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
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
                      <td className="px-4 py-3">{row.shopName}</td>
                      <td className="px-4 py-3">{row.merchantName}</td>
                      <td className="px-4 py-3">
                        <Badge variant="destructive">{row.violationType}</Badge>
                      </td>
                      <td className="px-4 py-3">{row.violationContent}</td>
                      <td className="px-4 py-3">{row.penalty}</td>
                      <td className="px-4 py-3">{row.violationDate}</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'pending' ? <Badge className="bg-yellow-100 text-yellow-800">待处理</Badge> : <Badge className="bg-green-100 text-green-800">已处理</Badge>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          {row.status === 'pending' && <Button size="sm" onClick={handleProcess}>处理</Button>}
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
          <DialogHeader><DialogTitle>违规详情</DialogTitle></DialogHeader>
          {currentViolation && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">店铺名称</label><p className="text-sm font-medium">{currentViolation.shopName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商家名称</label><p className="text-sm font-medium">{currentViolation.merchantName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">违规类型</label><Badge variant="destructive">{currentViolation.violationType}</Badge></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">违规日期</label><p className="text-sm font-medium">{currentViolation.violationDate}</p></div>
              <div className="space-y-1 col-span-2"><label className="text-sm text-muted-foreground">违规内容</label><p className="text-sm font-medium">{currentViolation.violationContent}</p></div>
              <div className="space-y-1 col-span-2"><label className="text-sm text-muted-foreground">处罚措施</label><p className="text-sm font-medium">{currentViolation.penalty}</p></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
            {currentViolation?.status === 'pending' && <Button onClick={handleProcess}>处理</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ShopViolation
