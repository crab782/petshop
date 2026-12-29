import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Snowflake, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ColdChainRecord {
  id: number
  orderNo: string
  productName: string
  temperature: number
  humidity: number
  location: string
  recordTime: string
  status: string
}

const ColdChainManagement = () => {
  const [tableData, setTableData] = useState<ColdChainRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ orderNo: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState<ColdChainRecord | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/supply/cold-chain')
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
  const handleViewDetail = (row: ColdChainRecord) => { setCurrentRecord(row); setDialogVisible(true) }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">冷链管理</CardTitle></CardHeader>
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
                  <SelectItem value="normal">正常</SelectItem>
                  <SelectItem value="warning">预警</SelectItem>
                  <SelectItem value="abnormal">异常</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">商品名称</th>
                  <th className="px-4 py-3 text-center font-medium">温度(°C)</th>
                  <th className="px-4 py-3 text-center font-medium">湿度(%)</th>
                  <th className="px-4 py-3 text-left font-medium">当前位置</th>
                  <th className="px-4 py-3 text-left font-medium">记录时间</th>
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
                      <td className="px-4 py-3">{row.orderNo}</td>
                      <td className="px-4 py-3"><Snowflake className="w-4 h-4 inline mr-1 text-blue-500" />{row.productName}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={row.temperature > 8 || row.temperature < -20 ? 'text-red-500 font-bold' : ''}>{row.temperature}°C</span>
                      </td>
                      <td className="px-4 py-3 text-center">{row.humidity}%</td>
                      <td className="px-4 py-3">{row.location}</td>
                      <td className="px-4 py-3">{row.recordTime}</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'normal' && <Badge className="bg-green-100 text-green-800">正常</Badge>}
                        {row.status === 'warning' && <Badge className="bg-yellow-100 text-yellow-800">预警</Badge>}
                        {row.status === 'abnormal' && <Badge variant="destructive">异常</Badge>}
                      </td>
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
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>冷链详情</DialogTitle></DialogHeader>
          {currentRecord && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm text-muted-foreground">订单号</label><p className="text-sm font-medium">{currentRecord.orderNo}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">商品名称</label><p className="text-sm font-medium">{currentRecord.productName}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">温度</label><p className="text-sm font-bold">{currentRecord.temperature}°C</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">湿度</label><p className="text-sm font-medium">{currentRecord.humidity}%</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">当前位置</label><p className="text-sm font-medium">{currentRecord.location}</p></div>
              <div className="space-y-1"><label className="text-sm text-muted-foreground">记录时间</label><p className="text-sm font-medium">{currentRecord.recordTime}</p></div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ColdChainManagement
