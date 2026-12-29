import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Clock, Coins, FileText, CheckCircle, FileX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface Refund {
  id: number
  refundNo: string
  orderNo: string
  refundAmount: number
  reason: string
  status: string
  applyDate: string
}

const RefundManagement = () => {
  const [statistics, setStatistics] = useState({ pendingCount: 0, totalAmount: 0, monthCount: 0, successRate: 0 })
  const [tableData, setTableData] = useState<Refund[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentRefund, setCurrentRefund] = useState<Refund>({ id: 0, refundNo: '', orderNo: '', refundAmount: 0, reason: '', status: '', applyDate: '' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/refund-management')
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

  const handlePageChange = (page: number) => { setPagination(prev => ({ ...prev, page })); fetchDataRef.current() }
  const handleViewDetail = (row: Refund) => { setCurrentRefund(row); setDialogVisible(true) }
  const handleApprove = () => { toast.info('通过功能待实现') }
  const handleReject = () => { toast.info('拒绝功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="refund-container p-5">
      <Card>
        <CardHeader className="pb-6"><CardTitle className="text-xl font-bold">退款管理</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">待审核退款</CardTitle><div className="text-2xl font-bold text-yellow-600">{statistics.pendingCount}<Clock className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">退款总金额</CardTitle><div className="text-2xl font-bold text-red-500">¥{statistics.totalAmount.toFixed(2)}<Coins className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">本月退款数</CardTitle><div className="text-2xl font-bold">{statistics.monthCount}<FileText className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">退款成功率</CardTitle><div className="text-2xl font-bold text-green-600">{statistics.successRate}%<CheckCircle className="inline ml-2 h-4 w-4 text-muted-foreground" /></div></CardHeader></Card>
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
                      <th className="px-4 py-3 text-left font-medium">退款单号</th>
                      <th className="px-4 py-3 text-left font-medium">订单编号</th>
                      <th className="px-4 py-3 text-right font-medium">退款金额</th>
                      <th className="px-4 py-3 text-left font-medium">退款原因</th>
                      <th className="px-4 py-3 text-center font-medium">状态</th>
                      <th className="px-4 py-3 text-left font-medium">申请日期</th>
                      <th className="px-4 py-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row) => (
                      <tr key={row.refundNo} className="border-t hover:bg-muted/50">
                        <td className="px-4 py-3">{row.refundNo}</td>
                        <td className="px-4 py-3">{row.orderNo}</td>
                        <td className="px-4 py-3 text-right text-red-500">¥{row.refundAmount.toFixed(2)}</td>
                        <td className="px-4 py-3">{row.reason}</td>
                        <td className="px-4 py-3 text-center">
                          {row.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待审核</Badge>}
                          {row.status === 'approved' && <Badge className="bg-green-100 text-green-800">已通过</Badge>}
                          {row.status === 'rejected' && <Badge variant="destructive">已拒绝</Badge>}
                        </td>
                        <td className="px-4 py-3">{row.applyDate}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                            {row.status === 'pending' && (
                              <>
                                <Button size="sm" onClick={handleApprove}>通过</Button>
                                <Button variant="destructive" size="sm" onClick={handleReject}>拒绝</Button>
                              </>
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
        <DialogContent className="max-w-[700px]">
          <DialogHeader><DialogTitle>退款详情</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">退款单号</label><p className="text-sm">{currentRefund.refundNo}</p></div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">订单编号</label><p className="text-sm">{currentRefund.orderNo}</p></div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">退款金额</label><p className="text-sm text-red-500">¥{currentRefund.refundAmount.toFixed(2)}</p></div>
              <div className="space-y-1"><label className="text-sm font-medium text-muted-foreground">状态</label>
                {currentRefund.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-800">待审核</Badge>}
                {currentRefund.status === 'approved' && <Badge className="bg-green-100 text-green-800">已通过</Badge>}
                {currentRefund.status === 'rejected' && <Badge variant="destructive">已拒绝</Badge>}
              </div>
              <div className="space-y-1 col-span-2"><label className="text-sm font-medium text-muted-foreground">退款原因</label><p className="text-sm">{currentRefund.reason}</p></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default RefundManagement
