import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, Clock, Loader2, MapPin, QrCode, RefreshCw } from 'lucide-react'
import {
  checkIn,
  getQueueStatus,
  getCurrentQueue,
  getUserAppointments,
  type QueueStatus,
  type CurrentQueue,
  type Appointment,
} from '@/api/user'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/utils/format'

const STATUS_LABEL: Record<string, string> = {
  pending_payment: '待支付',
  paid: '待签到',
  checked_in: '已签到',
  in_service: '服务中',
  completed: '已完成',
  cancelled: '已取消',
  no_show: '爽约',
}

function isToday(value?: string) {
  if (!value) return false
  return new Date(value).toDateString() === new Date().toDateString()
}

export default function CheckInPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const appointmentId = Number(searchParams.get('appointmentId') || 0)

  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(false)
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [queue, setQueue] = useState<QueueStatus | null>(null)
  const [merchantQueue, setMerchantQueue] = useState<CurrentQueue | null>(null)

  const loadQueue = useCallback(async (id: number, merchantId?: number) => {
    try {
      const status = await getQueueStatus(id)
      setQueue(status || null)
      if (merchantId) {
        const mq = await getCurrentQueue(merchantId)
        setMerchantQueue(mq || null)
      }
    } catch {
      setQueue(null)
    }
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getUserAppointments({ page: 1, pageSize: 50 })
      const list = Array.isArray(res) ? res : res?.data || []
      let target: Appointment | undefined
      if (appointmentId) {
        target = list.find((item) => Number(item.id) === appointmentId)
      }
      if (!target) {
        target = list.find(
          (item) => isToday(item.appointmentTime) && ['paid', 'checked_in', 'in_service'].includes(item.status)
        )
      }
      setAppointment(target || null)
      if (target && ['checked_in', 'in_service'].includes(target.status)) {
        await loadQueue(target.id, target.merchantId)
      } else {
        setQueue(null)
        setMerchantQueue(null)
      }
    } catch {
      toast.error('签到信息加载失败')
    } finally {
      setLoading(false)
    }
  }, [appointmentId, loadQueue])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleCheckIn = async () => {
    if (!appointment) return
    setChecking(true)
    try {
      const res = await checkIn(appointment.id)
      toast.success('签到成功')
      setAppointment({ ...appointment, status: 'checked_in' })
      if (res && typeof res === 'object') {
        setQueue((prev) => ({ ...(prev || { queueNumber: 0, position: 0, status: 'waiting' }), ...res }))
      }
      await loadQueue(appointment.id, appointment.merchantId)
      void loadData()
    } catch {
      toast.error('签到失败，请确认预约状态或联系商家')
    } finally {
      setChecking(false)
    }
  }

  const canCheckIn = appointment && ['paid', 'checked_in'].includes(appointment.status)

  return (
    <div className="max-w-[760px] mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/user/appointments')}>
          <ArrowLeft className="w-4 h-4 mr-1" />我的预约
        </Button>
        <Button variant="outline" size="sm" onClick={() => void loadData()}>
          <RefreshCw className="w-4 h-4 mr-1" />刷新
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : !appointment ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <QrCode className="w-12 h-12 mb-3 opacity-40" />
            <div>今日暂无可签到的预约</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/appointments')}>
              查看我的预约
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader className="border-b flex flex-row items-center justify-between">
              <span className="font-bold text-gray-800">预约信息</span>
              <Badge>{STATUS_LABEL[appointment.status] || appointment.status}</Badge>
            </CardHeader>
            <CardContent className="p-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">服务项目</span>
                <span className="text-gray-800 font-medium">{appointment.serviceName || '-'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">商家</span>
                <span className="text-gray-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {appointment.merchantName || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">预约时间</span>
                <span className="text-gray-800 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDate(appointment.appointmentTime, 'YYYY-MM-DD HH:mm') || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">宠物</span>
                <span className="text-gray-800">{appointment.petName || '-'}</span>
              </div>
              <div className="pt-3 border-t">
                {appointment.status === 'pending_payment' ? (
                  <Button
                    className="w-full"
                    onClick={() => navigate(`/user/pay?type=appointment&appointmentId=${appointment.id}`)}
                  >
                    待支付，去支付
                  </Button>
                ) : canCheckIn ? (
                  <Button className="w-full" onClick={handleCheckIn} disabled={checking}>
                    {checking ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />签到中...
                      </>
                    ) : appointment.status === 'checked_in' ? (
                      '重新获取排队信息'
                    ) : (
                      '立即签到'
                    )}
                  </Button>
                ) : (
                  <div className="text-center text-gray-400 text-sm">
                    {appointment.status === 'completed' ? '服务已完成' : '当前预约状态不可签到'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {queue && (
            <Card>
              <CardHeader className="border-b flex flex-row items-center justify-between">
                <span className="font-bold text-gray-800">排队信息</span>
                {queue.status === 'serving' ? (
                  <Badge className="bg-green-100 text-green-700">服务中</Badge>
                ) : (
                  <Badge className="bg-blue-100 text-blue-700">等待中</Badge>
                )}
              </CardHeader>
              <CardContent className="p-5">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{queue.queueNumber ?? '-'}</div>
                    <div className="text-xs text-gray-500 mt-1">我的号码</div>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <div className="text-2xl font-bold text-amber-600">{queue.position ?? '-'}</div>
                    <div className="text-xs text-gray-500 mt-1">前面还有</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {queue.estimatedWaitMinutes ?? queue.estimatedWaitTime ?? '-'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">预计等待(分钟)</div>
                  </div>
                </div>
                {queue.currentServingNumber != null && (
                  <div className="mt-4 text-center text-sm text-gray-600">
                    当前叫号：<span className="font-bold text-primary">{queue.currentServingNumber}</span>
                  </div>
                )}
                {merchantQueue && (
                  <div className="mt-3 text-center text-xs text-gray-400">
                    商家当前等待 {merchantQueue.waitingCount ?? merchantQueue.totalWaiting ?? 0} 人
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {appointment.status === 'checked_in' && !queue && (
            <Card>
              <CardContent className="p-6 text-center text-sm text-gray-500">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                已签到，排队信息稍后刷新查看
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
