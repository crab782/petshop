import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { FilePlus, Search, RefreshCw, FileX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface FinancialStatement {
  id: number
  statementNo: string
  type: string
  period: string
  periodDate: string
  totalRevenue: number
  totalExpense: number
  netProfit: number
  status: string
}

const FinancialStatement = () => {
  const [searchForm, setSearchForm] = useState({ type: '', period: '', dateRange: ['', ''] })
  const [tableData, setTableData] = useState<FinancialStatement[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentStatement, setCurrentStatement] = useState<FinancialStatement>({ id: 0, statementNo: '', type: '', period: '', periodDate: '', totalRevenue: 0, totalExpense: 0, netProfit: 0, status: '' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/financial-statement')
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records)
        setPagination(prev => ({ ...prev, total: res.data.total }))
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
  const handleReset = () => { setSearchForm({ type: '', period: '', dateRange: ['', ''] }); handleSearch() }
  const handlePageChange = (page: number) => { setPagination(prev => ({ ...prev, page })); fetchDataRef.current() }
  const handleViewDetail = (row: FinancialStatement) => { setCurrentStatement(row); setDialogVisible(true) }
  const handleGenerate = () => { toast.info('生成报表功能待实现') }
  const handleDownload = () => { toast.info('下载功能待实现') }
  const handleDelete = () => { toast.info('删除功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="statement-container p-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <CardTitle className="text-xl font-bold">财务报表管理</CardTitle>
          <Button onClick={handleGenerate}><FilePlus className="mr-2 h-4 w-4" />生成报表</Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">报表类型</label>
              <Select value={searchForm.type} onValueChange={(value) => setSearchForm(prev => ({ ...prev, type: value }))}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="请选择类型" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="income_statement">利润表</SelectItem>
                  <SelectItem value="balance_sheet">资产负债表</SelectItem>
                  <SelectItem value="cash_flow">现金流量表</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">报表期间</label>
              <Select value={searchForm.period} onValueChange={(value) => setSearchForm(prev => ({ ...prev, period: value }))}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="请选择期间" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">月度</SelectItem>
                  <SelectItem value="quarterly">季度</SelectItem>
                  <SelectItem value="yearly">年度</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">日期范围</label>
              <div className="flex items-center gap-2">
                <Input type="date" value={searchForm.dateRange[0]} onChange={(e) => setSearchForm(prev => ({ ...prev, dateRange: [e.target.value, prev.dateRange[1]] }))} className="w-[150px]" />
                <span>至</span>
                <Input type="date" value={searchForm.dateRange[1]} onChange={(e) => setSearchForm(prev => ({ ...prev, dateRange: [prev.dateRange[0], e.target.value] }))} className="w-[150px]" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="mr-2 h-4 w-4" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="mr-2 h-4 w-4" />重置</Button>
            </div>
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
                      <th className="px-4 py-3 text-left font-medium">报表编号</th>
                      <th className="px-4 py-3 text-left font-medium">报表类型</th>
                      <th className="px-4 py-3 text-center font-medium">报表期间</th>
                      <th className="px-4 py-3 text-left font-medium">期间日期</th>
                      <th className="px-4 py-3 text-right font-medium">总收入</th>
                      <th className="px-4 py-3 text-right font-medium">总支出</th>
                      <th className="px-4 py-3 text-right font-medium">净利润</th>
                      <th className="px-4 py-3 text-center font-medium">状态</th>
                      <th className="px-4 py-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row) => (
                      <tr key={row.statementNo} className="border-t hover:bg-muted/50">
                        <td className="px-4 py-3">{row.statementNo}</td>
                        <td className="px-4 py-3">
                          {row.type === 'income_statement' && <Badge>利润表</Badge>}
                          {row.type === 'balance_sheet' && <Badge className="bg-green-100 text-green-800">资产负债表</Badge>}
                          {row.type === 'cash_flow' && <Badge className="bg-yellow-100 text-yellow-800">现金流量表</Badge>}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.period === 'monthly' && <Badge variant="outline" className="text-xs">月度</Badge>}
                          {row.period === 'quarterly' && <Badge variant="outline" className="text-xs">季度</Badge>}
                          {row.period === 'yearly' && <Badge variant="outline" className="text-xs">年度</Badge>}
                        </td>
                        <td className="px-4 py-3">{row.periodDate}</td>
                        <td className="px-4 py-3 text-right text-red-500">¥{row.totalRevenue.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right text-red-500">¥{row.totalExpense.toFixed(2)}</td>
                        <td className={`px-4 py-3 text-right ${row.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>¥{row.netProfit.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center">
                          {row.status === 'generated' ? <Badge className="bg-green-100 text-green-800">已生成</Badge> : <Badge variant="outline">草稿</Badge>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                            <Button variant="outline" size="sm" onClick={handleDownload}>下载</Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>删除</Button>
                          </div>
                        </td>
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

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[900px]">
          <DialogHeader><DialogTitle>财务报表详情</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">报表编号</label><p className="text-sm">{currentStatement.statementNo}</p></div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">报表类型</label>
                {currentStatement.type === 'income_statement' && <Badge>利润表</Badge>}
                {currentStatement.type === 'balance_sheet' && <Badge className="bg-green-100 text-green-800">资产负债表</Badge>}
                {currentStatement.type === 'cash_flow' && <Badge className="bg-yellow-100 text-yellow-800">现金流量表</Badge>}
              </div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">报表期间</label><p className="text-sm">{currentStatement.periodDate}</p></div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">状态</label>
                {currentStatement.status === 'generated' ? <Badge className="bg-green-100 text-green-800">已生成</Badge> : <Badge variant="outline">草稿</Badge>}
              </div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">总收入</label><p className="text-sm text-red-500">¥{currentStatement.totalRevenue.toFixed(2)}</p></div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">总支出</label><p className="text-sm text-red-500">¥{currentStatement.totalExpense.toFixed(2)}</p></div>
              <div className="space-y-1 col-span-2"><label className="text-sm font-medium text-muted-foreground">净利润</label><p className={`text-lg font-bold ${currentStatement.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>¥{currentStatement.netProfit.toFixed(2)}</p></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default FinancialStatement
