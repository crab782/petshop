import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  CalendarPlus,
  Inbox,
  Loader2,
  Eye,
  XCircle,
  CreditCard,
  QrCode,
  RotateCcw,
  Search,
  MapPin,
  Clock,
} from 'lucide-react'
import { getUserAppointments, cancelAppointment, type Appointment } from '@/api/user'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import DataPagination from '@/components/business/DataPagination'
import { formatCurrency, formatDate } from '@/utils/format'

const PAGE_SIZE = 10

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending_payment: { label: '待支付', className: 'bg-amber-100 text-amber-700' },
  paid: { label: '待就诊', className: 'bg-blue-100 text-blue-700' },
  checked_in: { label: '已签到', className: 'bg-indigo-100 text-indigo-700' },
  in_service: { label: '服务中', className: 'bg-purple-100 text-purple-700' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
  no_show: { label: '爽约', className: 'bg-red-100 text-red-700' },
}

const STATUS_OPTIONS = [
  { value: '', label: '全部状态' },
  ...Object.entries(STATUS_MAP).map(([value, item]) => ({ value, label: item.label })),
]

export default function UserAppointmentsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Appointment[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [keyword, setKeyword] = useState('')
  const [detail, setDetail] = useState<Appointment | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelling, setCancelling] = useState(false)

  const loadList = async (targetPage = page, targetStatus = status, targetKeyword = keyword) => {
    setLoading(true)
    try {
      const res = await getUserAppointments({
        page: targetPage,
        pageSize: PAGE_SIZE,
        status: targetStatus || undefined,
        keyword: targetKeyword.trim() || undefined,
      })
      const data = Array.isArray(res) ? res : res?.data || []
      setList(Array.isArray(data) ? data : [])
      setTotal(Number(Array.isArray(res) ? data.length : res?.total) || 0)
    } catch {
      toast.error('预约列表加载失败')
      setList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadList()
  }, [page])

  const handleSearch = () => {
    if (page !== 1) {
      setPage(1)
    } else {
      void loadList(1, status, keyword)
    }
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
    void loadList(1, value, keyword)
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await cancelAppointment(cancelTarget.id, cancelReason.trim() || undefined)
      toast.success('预约已取消')
      setCancelTarget(null)
      setCancelReason('')
      void loadList()
    } catch {
      toast.error('取消预约失败')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 m-0">我的预约</h1>
          <p className="text-sm text-gray-500 mt-1">查看预约状态、支付与签到</p>
        </div>
        <Button onClick={() => navigate('/user/services/list')}>
          <CalendarPlus className="w-4 h-4 mr-1" />预约新服务
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="border rounded-md h-10 px-3 text-sm bg-white min-w-[140px]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="flex-1 min-w-[200px] flex gap-2">
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索服务名称、商家或备注"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button variant="outline" onClick={handleSearch}>
              <Search className="w-4 h-4 mr-1" />搜索
            </Button>
          </div>
          <Button variant="ghost" onClick={() => navigate('/user/check-in')}>
            <QrCode className="w-4 h-4 mr-1" />今日签到
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Inbox className="w-12 h-12 mb-3 opacity-40" />
            <div>暂无预约记录</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/services/list')}>
              去预约服务
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((item) => {
            const statusInfo = STATUS_MAP[item.status] || { label: item.status || '未知', className: 'bg-gray-100 text-gray-600' }
            return (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-gray-800">{item.serviceName || '宠物服务'}</span>
                        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                      </div>
                      <div className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {item.merchantName || '商家'}
                      </div>
                      <div className="text-sm text-gray-600 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDate(item.appointmentTime, 'YYYY-MM-DD HH:mm') || '时间待定'}
                        {item.petName ? ` · 宠物：${item.petName}` : ''}
                      </div>
                      {item.remark && <div className="text-xs text-gray-400">备注：{item.remark}</div>}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-red-500 font-bold">{formatCurrency(Number(item.totalPrice) || 0)}</div>
                      <div className="flex flex-wrap gap-2 justify-end mt-2">
                        <Button size="sm" variant="outline" onClick={() => setDetail(item)}>
                          <Eye className="w-3.5 h-3.5 mr-1" />详情
                        </Button>
                        {item.status === 'pending_payment' && (
                          <Button size="sm" onClick={() => navigate(`/user/pay?type=appointment&appointmentId=${item.id}`)}>
                            <CreditCard className="w-3.5 h-3.5 mr-1" />去支付
                          </Button>
                        )}
                        {(item.status === 'paid' || item.status === 'checked_in') && (
                          <Button size="sm" onClick={() => navigate(`/user/check-in?appointmentId=${item.id}`)}>
                            <QrCode className="w-3.5 h-3.5 mr-1" />签到
                          </Button>
                        )}
                        {['pending_payment', 'paid'].includes(item.status) && (
                          <Button size="sm" variant="outline" onClick={() => setCancelTarget(item)}>
                            <XCircle className="w-3.5 h-3.5 mr-1" />取消
                          </Button>
                        )}
                        {item.status === 'completed' && (
                          <Button size="sm" variant="outline" onClick={() => navigate('/user/services/list')}>
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />再次预约
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {total > PAGE_SIZE && (
            <div className="flex justify-center pt-2">
              <DataPagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </div>
          )}
        </div>
      )}

      <Dialog open={!!detail} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>预约详情</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span className="text-gray-400">服务</span>
                <span className="text-gray-800">{detail.serviceName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">商家</span>
                <span className="text-gray-800">{detail.merchantName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">预约时间</span>
                <span className="text-gray-800">{formatDate(detail.appointmentTime, 'YYYY-MM-DD HH:mm') || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">宠物</span>
                <span className="text-gray-800">{detail.petName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">金额</span>
                <span className="text-red-500 font-medium">{formatCurrency(Number(detail.totalPrice) || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">状态</span>
                <span className="text-gray-800">{STATUS_MAP[detail.status]?.label || detail.status}</span>
              </div>
              {detail.merchantAddress && (
                <div className="flex justify-between">
                  <span className="text-gray-400">地址</span>
                  <span className="text-gray-800 text-right max-w-[220px]">{detail.merchantAddress}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-400">备注</span>
                <span className="text-gray-800">{detail.remark || '无'}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetail(null)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelTarget} onOpenChange={(open) => !open && setCancelTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>取消预约</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">确认取消「{cancelTarget?.serviceName}」的预约吗？</p>
          <Input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="取消原因（选填）" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              再想想
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? '取消中...' : '确认取消'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
