import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Wallet, Clock, Coins, Store, Search, RefreshCw, FileX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface Deposit {
  id: number
  merchantName: string
  depositAmount: number
  payDate: string
  status: string
  remark: string
}

const DepositManagement = () => {
  const [statistics, setStatistics] = useState({ totalAmount: 0, refundAmount: 0, deductAmount: 0, merchantCount: 0 })
  const [searchForm, setSearchForm] = useState({ merchantName: '', status: '' })
  const [tableData, setTableData] = useState<Deposit[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentDeposit, setCurrentDeposit] = useState<Deposit>({
    id: 0,
    merchantName: '',
    depositAmount: 0,
    payDate: '',
    status: '',
    remark: ''
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = { page: pagination.page, size: pagination.size, ...searchForm }
      const response = await fetch('/api/erp/deposit-management?' + new URLSearchParams(params as any))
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
  const handleReset = () => { setSearchForm({ merchantName: '', status: '' }); handleSearch() }
  const handlePageChange = (page: number) => { setPagination(prev => ({ ...prev, page })); fetchDataRef.current() }
  const handleViewDetail = (row: Deposit) => { setCurrentDeposit(row); setDialogVisible(true) }
  const handleDeduct = () => { toast.info('扣除功能待实现') }
  const handleRefund = () => { toast.info('退还功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="deposit-container p-5">
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-xl font-bold">保证金管理</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">保证金总额</CardTitle>
                <div className="text-2xl font-bold text-red-500">
                  ¥{statistics.totalAmount.toFixed(2)}
                  <Wallet className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">待退还金额</CardTitle>
                <div className="text-2xl font-bold text-yellow-600">
                  ¥{statistics.refundAmount.toFixed(2)}
                  <Clock className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">已扣除金额</CardTitle>
                <div className="text-2xl font-bold text-red-600">
                  ¥{statistics.deductAmount.toFixed(2)}
                  <Coins className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">缴纳商家数</CardTitle>
                <div className="text-2xl font-bold">
                  {statistics.merchantCount}
                  <Store className="inline ml-2 h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
          </div>

          <div className="flex flex-wrap items-end gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">商家名称</label>
              <Input value={searchForm.merchantName} onChange={(e) => setSearchForm(prev => ({ ...prev, merchantName: e.target.value }))} placeholder="请输入商家名称" className="w-[200px]" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">正常</SelectItem>
                  <SelectItem value="pending_refund">待退还</SelectItem>
                  <SelectItem value="refunded">已退还</SelectItem>
                  <SelectItem value="deducted">已扣除</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="mr-2 h-4 w-4" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="mr-2 h-4 w-4" />重置</Button>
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
                      <th className="px-4 py-3 text-left font-medium">商家名称</th>
                      <th className="px-4 py-3 text-right font-medium">保证金金额</th>
                      <th className="px-4 py-3 text-left font-medium">缴纳日期</th>
                      <th className="px-4 py-3 text-center font-medium">状态</th>
                      <th className="px-4 py-3 text-left font-medium">备注</th>
                      <th className="px-4 py-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row) => (
                      <tr key={row.id} className="border-t hover:bg-muted/50">
                        <td className="px-4 py-3">{row.merchantName}</td>
                        <td className="px-4 py-3 text-right text-red-500">¥{row.depositAmount.toFixed(2)}</td>
                        <td className="px-4 py-3">{row.payDate}</td>
                        <td className="px-4 py-3 text-center">
                          {row.status === 'normal' && <Badge className="bg-green-100 text-green-800">正常</Badge>}
                          {row.status === 'pending_refund' && <Badge className="bg-yellow-100 text-yellow-800">待退还</Badge>}
                          {row.status === 'refunded' && <Badge variant="outline">已退还</Badge>}
                          {row.status === 'deducted' && <Badge variant="destructive">已扣除</Badge>}
                        </td>
                        <td className="px-4 py-3">{row.remark || '-'}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                            {row.status === 'normal' && <Button variant="outline" size="sm" onClick={handleDeduct}>扣除</Button>}
                            {(row.status === 'pending_refund' || row.status === 'normal') && <Button size="sm" onClick={handleRefund}>退还</Button>}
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
                    <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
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
        <DialogContent className="max-w-[700px]">
          <DialogHeader><DialogTitle>保证金详情</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">商家名称</label>
                <p className="text-sm">{currentDeposit.merchantName}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">保证金金额</label>
                <p className="text-sm text-red-500">¥{currentDeposit.depositAmount.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">缴纳日期</label>
                <p className="text-sm">{currentDeposit.payDate}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">状态</label>
                {currentDeposit.status === 'normal' && <Badge className="bg-green-100 text-green-800">正常</Badge>}
                {currentDeposit.status === 'refunded' && <Badge variant="outline">已退还</Badge>}
                {currentDeposit.status === 'deducted' && <Badge variant="destructive">已扣除</Badge>}
              </div>
              <div className="space-y-1 col-span-2">
                <label className="text-sm font-medium text-muted-foreground">备注</label>
                <p className="text-sm">{currentDeposit.remark || '-'}</p>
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

export default DepositManagement
