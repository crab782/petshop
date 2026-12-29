import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Coins, Wallet, ShoppingBag, ArrowUp, ArrowDown, Search, RefreshCw, Download, BarChart3, PieChart, FileX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'

interface RevenueRecord {
  date: string
  serviceRevenue: number
  productRevenue: number
  totalRevenue: number
  orderCount: number
  avgOrderValue: number
  growthRate: number
}

const RevenueStatistics = () => {
  const [statistics, setStatistics] = useState({ totalRevenue: 0, serviceRevenue: 0, productRevenue: 0, growthRate: 0 })
  const [searchForm, setSearchForm] = useState({ dateRange: ['', ''], revenueType: '' })
  const [tableData, setTableData] = useState<RevenueRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = { page: pagination.page, size: pagination.size, ...searchForm }
      const response = await fetch('/api/erp/revenue-statistics?' + new URLSearchParams(params as any))
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records)
        setPagination(prev => ({ ...prev, total: res.data.total }))
        if (res.data.statistics) setStatistics(res.data.statistics)
      }
    } catch (error) {
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleSearch = () => { setPagination(prev => ({ ...prev, page: 1 })); fetchDataRef.current() }
  const handleReset = () => { setSearchForm({ dateRange: ['', ''], revenueType: '' }); handleSearch() }
  const handlePageChange = (page: number) => { setPagination(prev => ({ ...prev, page })); fetchDataRef.current() }
  const handleExport = () => { toast.info('导出报表功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="revenue-container p-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <CardTitle className="text-xl font-bold">营收统计</CardTitle>
          <Button onClick={handleExport}><Download className="mr-2 h-4 w-4" />导出报表</Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">本月总收入</CardTitle><div className="text-2xl font-bold text-red-500">¥{statistics.totalRevenue.toFixed(2)}<Coins className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">服务收入</CardTitle><div className="text-2xl font-bold text-green-600">¥{statistics.serviceRevenue.toFixed(2)}<Wallet className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">商品收入</CardTitle><div className="text-2xl font-bold text-blue-600">¥{statistics.productRevenue.toFixed(2)}<ShoppingBag className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">环比增长率</CardTitle><div className={`text-2xl font-bold ${statistics.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>{statistics.growthRate}%{statistics.growthRate > 0 ? <ArrowUp className="inline ml-2 h-4 w-4 text-green-600" /> : <ArrowDown className="inline ml-2 h-4 w-4 text-red-600" />}</div></CardHeader></Card>
          </div>

          <div className="flex flex-wrap items-end gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">日期范围</label>
              <div className="flex items-center gap-2">
                <Input type="date" value={searchForm.dateRange[0]} onChange={(e) => setSearchForm(prev => ({ ...prev, dateRange: [e.target.value, prev.dateRange[1]] }))} className="w-[150px]" />
                <span>至</span>
                <Input type="date" value={searchForm.dateRange[1]} onChange={(e) => setSearchForm(prev => ({ ...prev, dateRange: [prev.dateRange[0], e.target.value] }))} className="w-[150px]" />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">收入类型</label>
              <Select value={searchForm.revenueType} onValueChange={(value) => setSearchForm(prev => ({ ...prev, revenueType: value }))}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="请选择类型" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  <SelectItem value="service">服务收入</SelectItem>
                  <SelectItem value="product">商品收入</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="mr-2 h-4 w-4" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="mr-2 h-4 w-4" />重置</Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 mb-6">
            <Card><CardHeader><CardTitle className="text-sm font-medium">营收趋势</CardTitle></CardHeader><CardContent><div className="h-[300px] flex items-center justify-center text-muted-foreground"><BarChart3 className="h-12 w-12 mb-2" /><p>图表区域 - 待实现</p></div></CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm font-medium">收入构成</CardTitle></CardHeader><CardContent><div className="h-[300px] flex items-center justify-center text-muted-foreground"><PieChart className="h-12 w-12 mb-2" /><p>图表区域 - 待实现</p></div></CardContent></Card>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /><span className="ml-3 text-muted-foreground">加载中...</span></div>
          ) : tableData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground"><FileX className="h-12 w-12 mb-3" /><p>暂无数据</p></div>
          ) : (
            <div className="space-y-4">
              <div className="relative overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">日期</th>
                      <th className="px-4 py-3 text-right font-medium">服务收入</th>
                      <th className="px-4 py-3 text-right font-medium">商品收入</th>
                      <th className="px-4 py-3 text-right font-medium">总收入</th>
                      <th className="px-4 py-3 text-center font-medium">订单数</th>
                      <th className="px-4 py-3 text-right font-medium">客单价</th>
                      <th className="px-4 py-3 text-center font-medium">环比</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row) => (
                      <tr key={row.date} className="border-t hover:bg-muted/50">
                        <td className="px-4 py-3">{row.date}</td>
                        <td className="px-4 py-3 text-right text-green-600">¥{row.serviceRevenue.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right text-blue-600">¥{row.productRevenue.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right font-bold text-red-500">¥{row.totalRevenue.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center">{row.orderCount}</td>
                        <td className="px-4 py-3 text-right">¥{row.avgOrderValue.toFixed(2)}</td>
                        <td className={`px-4 py-3 text-center ${row.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>{row.growthRate >= 0 ? '+' : ''}{row.growthRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">共 {pagination.total} 条</div>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => handlePageChange(pagination.page - 1)}>上一页</Button>
                  <span className="flex items-center px-3 text-sm">第 {pagination.page} 页</span>
                  <Button variant="outline" size="sm" disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={() => handlePageChange(pagination.page + 1)}>下一页</Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default RevenueStatistics
