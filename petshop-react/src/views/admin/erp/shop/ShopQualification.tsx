import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { FileCheck, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ShopQualification {
  id: number
  shopName: string
  merchantName: string
  qualificationType: string
  qualificationNo: string
  expiryDate: string
  status: string
}

const ShopQualification = () => {
  const [tableData, setTableData] = useState<ShopQualification[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ shopName: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentQualification, setCurrentQualification] = useState<ShopQualification | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/shop/qualification')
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
  const handleViewDetail = (row: ShopQualification) => { setCurrentQualification(row); setDialogVisible(true) }
  const handleApprove = () => { toast.success('审核通过'); setDialogVisible(false); fetchDataRef.current() }
  const handleReject = () => { toast.info('拒绝功能待实现'); setDialogVisible(false) }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">店铺资质管理</CardTitle></CardHeader>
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
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
                  <SelectItem value="expired">已过期</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">资质类型</th>
                  <th className="px-4 py-3 text-left font-medium">资质编号</th>
                  <th className="px-4 py-3 text-left font-medium">有效期</th>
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
                      <td className="px-4 py-3">{row.qualificationType}</td>
                      <td className="px-4 py-3">{row.qualificationNo}</td>
                      <td className="px-4 py-3">{row.expiryDate}</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待审核</Badge>}
                        {row.status === 'approved' && <Badge className="bg-green-100 text-green-800">已通过</Badge>}
                        {row.status === 'rejected' && <Badge variant="destructive">已拒绝</Badge>}
                        {row.status === 'expired' && <Badge variant="secondary">已过期</Badge>}
                      </td>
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
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>资质详情</DialogTitle></DialogHeader>
          {currentQualification && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">店铺名称</label><p className="text-sm font-medium">{currentQualification.shopName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商家名称</label><p className="text-sm font-medium">{currentQualification.merchantName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">资质类型</label><p className="text-sm font-medium">{currentQualification.qualificationType}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">资质编号</label><p className="text-sm font-medium">{currentQualification.qualificationNo}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">有效期</label><p className="text-sm font-medium">{currentQualification.expiryDate}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">状态</label>
                {currentQualification.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待审核</Badge>}
                {currentQualification.status === 'approved' && <Badge className="bg-green-100 text-green-800">已通过</Badge>}
                {currentQualification.status === 'rejected' && <Badge variant="destructive">已拒绝</Badge>}
                {currentQualification.status === 'expired' && <Badge variant="secondary">已过期</Badge>}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
            {currentQualification?.status === 'pending' && (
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

export default ShopQualification
