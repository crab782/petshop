import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Wallet, CheckCircle, FileText, Percent, FilePlus, Search, RefreshCw, FileX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface CommissionSettlement {
  id: number
  settlementNo: string
  merchantName: string
  orderCount: number
  totalAmount: number
  commissionRate: number
  commissionAmount: number
  settlementAmount: number
  status: string
  settlementDate: string
  settlementPeriod?: string
  remark?: string
  orders?: { orderNo: string; orderDate: string; orderAmount: number; commission: number }[]
}

const CommissionSettlement = () => {
  const [statistics, setStatistics] = useState({
    pendingAmount: 0,
    settledAmount: 0,
    pendingOrders: 0,
    avgCommissionRate: 5.0
  })

  const [searchForm, setSearchForm] = useState({
    merchantName: '',
    status: '',
    dateRange: ['', '']
  })

  const [tableData, setTableData] = useState<CommissionSettlement[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedRows, setSelectedRows] = useState<CommissionSettlement[]>([])

  const [pagination, setPagination] = useState({
    page: 1,
    size: 10,
    total: 0
  })

  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentSettlement, setCurrentSettlement] = useState<CommissionSettlement>({
    id: 0,
    settlementNo: '',
    merchantName: '',
    orderCount: 0,
    totalAmount: 0,
    commissionRate: 0,
    commissionAmount: 0,
    settlementAmount: 0,
    status: '',
    settlementDate: ''
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.page,
        size: pagination.size,
        ...searchForm
      }
      const response = await fetch('/api/erp/commission-settlement?' + new URLSearchParams(params as any))
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records)
        setPagination(prev => ({ ...prev, total: res.data.total }))
        if (res.data.statistics) {
          setStatistics(res.data.statistics)
        }
      }
    } catch (error) {
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleReset = () => {
    setSearchForm({ merchantName: '', status: '', dateRange: ['', ''] })
    handleSearch()
  }

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, page }))
    fetchDataRef.current()
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows([...tableData])
    } else {
      setSelectedRows([])
    }
  }

  const handleViewDetail = (row: CommissionSettlement) => {
    setCurrentSettlement(row)
    setDialogVisible(true)
  }

  const handleSettle = async (row: CommissionSettlement) => {
    try {
      const response = await fetch('/api/erp/commission-settlement/settle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: row.id })
      })
      if (!response.ok) throw new Error('结算失败')
      toast.success('结算成功')
      fetchDataRef.current()
    } catch (error) {
      toast.error('结算失败')
    }
  }

  const handleGenerateSettlement = () => {
    toast.info('生成结算单功能待实现')
  }

  useEffect(() => {
    fetchDataRef.current()
  }, [])

  return (
    <div className="commission-container p-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <CardTitle className="text-xl font-bold">佣金结算管理</CardTitle>
          <Button onClick={handleGenerateSettlement}>
            <FilePlus className="mr-2 h-4 w-4" />
            生成结算单
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">待结算金额</CardTitle>
                <div className="text-2xl font-bold text-red-500">
                  ¥{statistics.pendingAmount.toFixed(2)}
                  <Wallet className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">本月已结算</CardTitle>
                <div className="text-2xl font-bold text-green-600">
                  ¥{statistics.settledAmount.toFixed(2)}
                  <CheckCircle className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">待结算订单数</CardTitle>
                <div className="text-2xl font-bold">
                  {statistics.pendingOrders}
                  <FileText className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">平均佣金比例</CardTitle>
                <div className="text-2xl font-bold">
                  {statistics.avgCommissionRate}%
                  <Percent className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
          </div>

          <div className="flex flex-wrap items-end gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">商家名称</label>
              <Input 
                value={searchForm.merchantName} 
                onChange={(e) => setSearchForm(prev => ({ ...prev, merchantName: e.target.value }))} 
                placeholder="请输入商家名称" 
                className="w-[200px]" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">结算状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待结算</SelectItem>
                  <SelectItem value="settled">已结算</SelectItem>
                  <SelectItem value="cancelled">已取消</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" />
                重置
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <span className="ml-3 text-muted-foreground">加载中...</span>
            </div>
          ) : tableData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FileX className="h-12 w-12 mb-3" />
              <p>暂无数据</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium w-10">
                        <input type="checkbox" onChange={(e) => handleSelectAll(e.target.checked)} />
                      </th>
                      <th className="px-4 py-3 text-left font-medium">结算单号</th>
                      <th className="px-4 py-3 text-left font-medium">商家名称</th>
                      <th className="px-4 py-3 text-center font-medium">订单数</th>
                      <th className="px-4 py-3 text-right font-medium">订单总额</th>
                      <th className="px-4 py-3 text-center font-medium">佣金比例</th>
                      <th className="px-4 py-3 text-right font-medium">佣金金额</th>
                      <th className="px-4 py-3 text-right font-medium">结算金额</th>
                      <th className="px-4 py-3 text-center font-medium">状态</th>
                      <th className="px-4 py-3 text-left font-medium">结算日期</th>
                      <th className="px-4 py-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row) => (
                      <tr key={row.settlementNo} className="border-t hover:bg-muted/50">
                        <td className="px-4 py-3">
                          <input type="checkbox" checked={selectedRows.includes(row)} onChange={() => {}} />
                        </td>
                        <td className="px-4 py-3">{row.settlementNo}</td>
                        <td className="px-4 py-3">{row.merchantName}</td>
                        <td className="px-4 py-3 text-center">{row.orderCount}</td>
                        <td className="px-4 py-3 text-right text-red-500">¥{row.totalAmount.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center">{row.commissionRate}%</td>
                        <td className="px-4 py-3 text-right text-red-500">¥{row.commissionAmount.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right font-bold text-red-500">¥{row.settlementAmount.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center">
                          {row.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待结算</Badge>}
                          {row.status === 'settled' && <Badge className="bg-green-100 text-green-800">已结算</Badge>}
                          {row.status === 'cancelled' && <Badge variant="outline">已取消</Badge>}
                        </td>
                        <td className="px-4 py-3">{row.settlementDate}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                            {row.status === 'pending' && (
                              <Button size="sm" onClick={() => handleSettle(row)}>结算</Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">共 {pagination.total} 条</div>
                <div className="flex gap-2">
                  <Select value={String(pagination.size)} onValueChange={(value) => setPagination(prev => ({ ...prev, size: Number(value) }))}>
                    <SelectTrigger className="w-[100px]">
                      <SelectValue>{pagination.size} 条/页</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 条/页</SelectItem>
                      <SelectItem value="20">20 条/页</SelectItem>
                      <SelectItem value="50">50 条/页</SelectItem>
                      <SelectItem value="100">100 条/页</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => handlePageChange(pagination.page - 1)}>上一页</Button>
                    <span className="flex items-center px-3 text-sm">第 {pagination.page} 页</span>
                    <Button variant="outline" size="sm" disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={() => handlePageChange(pagination.page + 1)}>下一页</Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[900px]">
          <DialogHeader>
            <DialogTitle>佣金结算详情</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">结算单号</label>
                <p className="text-sm">{currentSettlement.settlementNo}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">商家名称</label>
                <p className="text-sm">{currentSettlement.merchantName}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">结算周期</label>
                <p className="text-sm">{currentSettlement.settlementPeriod}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">状态</label>
                {currentSettlement.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待结算</Badge>}
                {currentSettlement.status === 'settled' && <Badge className="bg-green-100 text-green-800">已结算</Badge>}
                {currentSettlement.status === 'cancelled' && <Badge variant="outline">已取消</Badge>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">订单总额</label>
                <p className="text-sm text-red-500">¥{currentSettlement.totalAmount.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">佣金比例</label>
                <p className="text-sm">{currentSettlement.commissionRate}%</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">佣金金额</label>
                <p className="text-sm text-red-500">¥{currentSettlement.commissionAmount.toFixed(2)}</p>
              </div>
              <div className="space-y-1 col-span-2">
                <label className="text-sm font-medium text-muted-foreground">结算金额</label>
                <p className="text-lg font-bold text-red-500">¥{currentSettlement.settlementAmount.toFixed(2)}</p>
              </div>
              <div className="space-y-1 col-span-2">
                <label className="text-sm font-medium text-muted-foreground">备注</label>
                <p className="text-sm">{currentSettlement.remark || '-'}</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CommissionSettlement
