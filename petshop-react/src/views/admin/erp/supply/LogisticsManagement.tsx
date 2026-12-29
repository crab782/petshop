import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Truck, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface LogisticsRecord {
  id: number
  orderNo: string
  carrier: string
  trackingNo: string
  origin: string
  destination: string
  status: string
  estimatedArrival: string
  currentLocation: string
}

const LogisticsManagement = () => {
  const [tableData, setTableData] = useState<LogisticsRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ orderNo: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState<LogisticsRecord | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/supply/logistics')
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
  const handleReset = () => { setSearchForm({ orderNo: '', status: '' }); handleSearch() }
  const handleViewDetail = (row: LogisticsRecord) => { setCurrentRecord(row); setDialogVisible(true) }
  const handleTrack = () => { toast.info('物流追踪功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { className: string; label: string }> = {
      'pending': { className: 'bg-yellow-100 text-yellow-800', label: '待发货' },
      'in_transit': { className: 'bg-blue-100 text-blue-800', label: '运输中' },
      'delivered': { className: 'bg-green-100 text-green-800', label: '已送达' },
      'exception': { className: 'bg-red-100 text-red-800', label: '异常' }
    }
    const config = statusMap[status] || { className: '', label: status }
    return <Badge className={config.className}>{config.label}</Badge>
  }

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">物流管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">订单号</label>
              <Input value={searchForm.orderNo} onChange={(e) => setSearchForm(prev => ({ ...prev, orderNo: e.target.value }))} placeholder="请输入订单号" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待发货</SelectItem>
                  <SelectItem value="in_transit">运输中</SelectItem>
                  <SelectItem value="delivered">已送达</SelectItem>
                  <SelectItem value="exception">异常</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">订单号</th>
                  <th className="px-4 py-3 text-left font-medium">承运商</th>
                  <th className="px-4 py-3 text-left font-medium">运单号</th>
                  <th className="px-4 py-3 text-left font-medium">起始地</th>
                  <th className="px-4 py-3 text-left font-medium">目的地</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
                  <th className="px-4 py-3 text-left font-medium">预计到达</th>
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
                      <td className="px-4 py-3">{row.orderNo}</td>
                      <td className="px-4 py-3"><Truck className="w-4 h-4 inline mr-1 text-muted-foreground" />{row.carrier}</td>
                      <td className="px-4 py-3">{row.trackingNo}</td>
                      <td className="px-4 py-3">{row.origin}</td>
                      <td className="px-4 py-3">{row.destination}</td>
                      <td className="px-4 py-3 text-center">{getStatusBadge(row.status)}</td>
                      <td className="px-4 py-3">{row.estimatedArrival}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          <Button variant="outline" size="sm" onClick={handleTrack}>追踪</Button>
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
          <DialogHeader><DialogTitle>物流详情</DialogTitle></DialogHeader>
          {currentRecord && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">订单号</label><p className="text-sm font-medium">{currentRecord.orderNo}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">承运商</label><p className="text-sm font-medium">{currentRecord.carrier}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">运单号</label><p className="text-sm font-medium">{currentRecord.trackingNo}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">状态</label>{getStatusBadge(currentRecord.status)}</div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">起始地</label><p className="text-sm font-medium">{currentRecord.origin}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">目的地</label><p className="text-sm font-medium">{currentRecord.destination}</p></div>
              <div className="space-y-1 col-span-2"><label className="text-sm text-muted-foreground">当前位置</label><p className="text-sm font-medium">{currentRecord.currentLocation}</p></div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default LogisticsManagement
