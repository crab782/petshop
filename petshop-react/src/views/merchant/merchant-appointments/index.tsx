import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { toast } from 'sonner'
import { RefreshCw, Download, User, Timer, Check, X, Bell, AlertCircle } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Label } from '@/components/ui/Label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'
import { getMerchantAppointments, updateAppointmentStatus, type MerchantAppointment } from '@/api/merchant'
import { downloadCsv } from '@/utils/download'

type Appointment = MerchantAppointment & { remark?: string }

const statusTabs = [
  { value: 'all', label: '全部' },
  { value: 'paid', label: '待就诊' },
  { value: 'checked_in', label: '排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'no_show', label: '爽约' },
]

const statusTypeMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending_payment: 'outline',
  paid: 'default',
  checked_in: 'outline',
  in_service: 'default',
  completed: 'secondary',
  cancelled: 'secondary',
  no_show: 'destructive',
}
const statusTextMap: Record<string, string> = {
  pending_payment: '待支付',
  paid: '已支付/待就诊',
  checked_in: '已签到/排队中',
  in_service: '服务中',
  completed: '已完成',
  cancelled: '已取消',
  no_show: '爽约',
}
const statusClassMap: Record<string, string> = {
  pending_payment: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
  paid: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  checked_in: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
  in_service: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
  completed: 'bg-green-100 text-green-800 hover:bg-green-100',
  cancelled: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
  no_show: 'bg-red-100 text-red-800 hover:bg-red-100',
}

const getTimeSlot = (appointmentTime: string) => {
  const hour = dayjs(appointmentTime).hour()
  if (hour >= 8 && hour < 12) return '上午'
  if (hour >= 12 && hour < 14) return '中午'
  if (hour >= 14 && hour < 18) return '下午'
  if (hour >= 18 && hour < 22) return '晚间'
  return '其他时段'
}

export default function MerchantAppointmentsPage() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchUserName, setSearchUserName] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentAppointment, setCurrentAppointment] = useState<Appointment | null>(null)
  const [rejectDialogVisible, setRejectDialogVisible] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMerchantAppointments()
      setAppointments((res || []) as Appointment[])
    } catch (error) {
      console.error('获取预约列表失败:', error)
      toast.error('获取预约列表失败，请稍后重试')
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void fetchAppointments() }, [fetchAppointments])

  const todayStats = useMemo(() => {
    const today = appointments.filter((item) => dayjs(item.appointmentTime).format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD'))
    return {
      total: today.length,
      waiting: today.filter((item) => item.status === 'paid' || item.status === 'checked_in').length,
      completed: today.filter((item) => item.status === 'completed').length,
      inService: today.filter((item) => item.status === 'in_service').length,
    }
  }, [appointments])

  const queueCount = useMemo(
    () => appointments.filter((item) => item.status === 'checked_in').length,
    [appointments]
  )

  const filteredAppointments = useMemo(() => {
    let result = appointments
    if (filterStatus !== 'all') result = result.filter((item) => item.status === filterStatus)
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      result = result.filter((item) => item.id.toString().includes(kw))
    }
    if (searchUserName) {
      const name = searchUserName.toLowerCase()
      result = result.filter((item) => item.userName?.toLowerCase().includes(name))
    }
    if (selectedDate) {
      const dateStr = dayjs(selectedDate).format('YYYY-MM-DD')
      result = result.filter((item) => dayjs(item.appointmentTime).format('YYYY-MM-DD') === dateStr)
    }
    return result
  }, [appointments, filterStatus, searchKeyword, searchUserName, selectedDate])

  useEffect(() => { setPage(1) }, [filterStatus, searchKeyword, searchUserName, selectedDate])

  const paginatedAppointments = useMemo(
    () => filteredAppointments.slice((page - 1) * pageSize, page * pageSize),
    [filteredAppointments, page, pageSize]
  )

  const updateStatus = async (id: number, status: string, reason?: string, successMessage?: string, failureMessage = '操作失败，请稍后重试') => {
    try {
      if (reason === undefined) await updateAppointmentStatus(id, status)
      else await updateAppointmentStatus(id, status, reason)
      if (successMessage) toast.success(successMessage)
      await fetchAppointments()
      return true
    } catch (error) {
      console.error('操作失败:', error)
      toast.error(failureMessage)
      return false
    }
  }

  const closeDialog = () => {
    setDialogVisible(false)
    setRejectReason('')
    setCurrentAppointment(null)
  }

  const confirmReject = async () => {
    if (!currentAppointment) return
    if (!rejectReason.trim()) {
      toast.warning('请填写拒单原因')
      return
    }
    const ok = await updateStatus(currentAppointment.id, 'cancelled', rejectReason, '拒单成功', '拒单失败，请稍后重试')
    if (ok) {
      closeDialog()
      setRejectDialogVisible(false)
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setSearchUserName('')
    setSelectedDate('')
    setFilterStatus('all')
    setPage(1)
  }

  const exportAppointments = () => {
    const data = filteredAppointments
    if (data.length === 0) {
      toast.warning('没有可导出的数据')
      return
    }
    const headers = ['预约编号', '用户名称', '宠物名称', '服务名称', '预约时间', '时段', '排队号', '总价', '状态', '备注']
    const rows = data.map((item) => [
      item.id,
      item.userName,
      item.petName,
      item.serviceName,
      dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
      getTimeSlot(item.appointmentTime),
      item.queueNumber || '-',
      `¥${item.totalPrice.toFixed(2)}`,
      statusTextMap[item.status] || item.status,
      item.remark || '-',
    ])
    downloadCsv([headers, ...rows], {
      filename: `预约订单_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`,
    })
    toast.success('导出成功')
  }

  const statusBadge = (status: string) => (
    <Badge variant={statusTypeMap[status] || 'secondary'} className={statusClassMap[status] || statusClassMap.cancelled}>
      {statusTextMap[status] || status}
    </Badge>
  )

  const detailRow = (label: string, children: React.ReactNode) => (
    <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
      <Label className="text-gray-500">{label}</Label>
      {children}
    </div>
  )

  return (
    <div className="merchant-appointments">
      <Card className="stats-card">
        <CardContent className="pt-6">
          <div className="grid grid-cols-4 gap-4">
            {[
              { icon: User, bg: 'bg-blue-500', value: todayStats.total, label: '今日预约' },
              { icon: Timer, bg: 'bg-orange-500', value: todayStats.waiting, label: '等待中' },
              { icon: Bell, bg: 'bg-cyan-500', value: todayStats.inService, label: '服务中' },
              { icon: Check, bg: 'bg-green-500', value: todayStats.completed, label: '已完成' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="appointments-card mt-4">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <CardTitle className="text-lg font-semibold">服务预约订单</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate('/merchant/queue')}>
                <Bell className="h-4 w-4 mr-1" />前往排队管理
                {queueCount > 0 && <Badge variant="destructive" className="ml-2">{queueCount}人排队</Badge>}
              </Button>
              <Button onClick={() => void fetchAppointments()}><RefreshCw className="h-4 w-4 mr-1" />刷新</Button>
              <Button className="bg-green-600 hover:bg-green-700" onClick={exportAppointments}><Download className="h-4 w-4 mr-1" />导出</Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex gap-2 mb-4 border-b border-gray-200">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                className={`px-4 py-2 text-sm font-medium transition-colors relative ${filterStatus === tab.value ? 'text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setFilterStatus(tab.value)}
              >
                {tab.label}
                {filterStatus === tab.value && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索预约编号" className="w-[160px]" />
            <Input value={searchUserName} onChange={(e) => setSearchUserName(e.target.value)} placeholder="搜索用户名称" className="w-[160px]" />
            <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-[180px]" />
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
          ) : paginatedAppointments.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无预约数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    {['预约编号', '用户名称', '服务名称', '宠物名称', '预约时间', '排队号', '总价', '状态', '备注', '操作'].map((label) => (
                      <th key={label} className="py-3 px-4 text-left text-sm font-medium text-gray-600">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedAppointments.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4 text-sm text-gray-700">{item.id}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{item.userName}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{item.serviceName}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{item.petName}</td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-700">{dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm')}</div>
                        <Badge variant="secondary" className="text-xs">{getTimeSlot(item.appointmentTime)}</Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {item.queueNumber ? <Badge variant="outline" className="text-lg px-3 py-1">{item.queueNumber}</Badge> : <span className="text-gray-400">-</span>}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">¥{item.totalPrice.toFixed(2)}</td>
                      <td className="py-3 px-4">{statusBadge(item.status)}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{item.remark || '-'}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {item.status === 'paid' && (
                            <>
                              <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => { setCurrentAppointment(item); setDialogVisible(true) }}>查看</Button>
                              <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => void updateStatus(item.id, 'no_show', undefined, '已标记为爽约')}>爽约</Button>
                            </>
                          )}
                          {item.status === 'checked_in' && (
                            <>
                              <Button variant="link" size="sm" className="h-auto p-0 text-green-600" onClick={() => void updateStatus(item.id, 'in_service', undefined, '叫号成功，请开始服务', '叫号失败，请稍后重试')}>叫号</Button>
                              <Badge variant="outline" className="text-xs">排队第{item.queueNumber || '?'}位</Badge>
                            </>
                          )}
                          {item.status === 'in_service' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-green-600" onClick={() => void updateStatus(item.id, 'completed', undefined, '服务已完成')}>完成</Button>
                          )}
                          {item.status === 'completed' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-gray-600" onClick={() => { setCurrentAppointment(item); setDialogVisible(true) }}>详情</Button>
                          )}
                          {item.status === 'pending_payment' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => void updateStatus(item.id, 'cancelled', undefined, '已取消')}>取消</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <DataPagination
            currentPage={page}
            pageSize={pageSize}
            total={filteredAppointments.length}
            onPageChange={setPage}
            onSizeChange={(size) => { setPageSize(size); setPage(1) }}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={(open) => { if (!open) closeDialog() }}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>预约详情</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">查看预约详细信息</DialogDescription>
          {currentAppointment && (
            <div className="space-y-3">
              {detailRow('预约编号', <span className="text-sm">{currentAppointment.id}</span>)}
              {detailRow('用户名称', <span className="text-sm">{currentAppointment.userName}</span>)}
              {detailRow('服务名称', <span className="text-sm">{currentAppointment.serviceName}</span>)}
              {detailRow('宠物名称', <span className="text-sm">{currentAppointment.petName}</span>)}
              {detailRow('预约时间', (
                <div className="flex items-center gap-2">
                  <span className="text-sm">{dayjs(currentAppointment.appointmentTime).format('YYYY-MM-DD HH:mm')}</span>
                  <Badge variant="secondary" className="text-xs">{getTimeSlot(currentAppointment.appointmentTime)}</Badge>
                </div>
              ))}
              {currentAppointment.queueNumber && detailRow('排队号', <Badge variant="outline" className="text-lg px-3 py-1">{currentAppointment.queueNumber}</Badge>)}
              {detailRow('总价', <span className="text-sm">¥{currentAppointment.totalPrice.toFixed(2)}</span>)}
              {detailRow('状态', statusBadge(currentAppointment.status))}
              {currentAppointment.remark && detailRow('备注', <span className="text-sm">{currentAppointment.remark}</span>)}
            </div>
          )}
          <DialogFooter>
            {currentAppointment && currentAppointment.status === 'pending_payment' ? (
              <Button variant="destructive" onClick={() => setRejectDialogVisible(true)}><X className="h-4 w-4 mr-1" />拒单</Button>
            ) : (
              <Button variant="outline" onClick={closeDialog}>关闭</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectDialogVisible} onOpenChange={(open) => { if (!open) { setRejectDialogVisible(false); setRejectReason('') } }}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader><DialogTitle>拒单原因</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">请填写拒单原因</DialogDescription>
          <div className="space-y-4">
            <Label className="text-gray-500">请填写拒单原因</Label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
              rows={4}
              placeholder="请输入拒单原因"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectDialogVisible(false); setRejectReason('') }}>取消</Button>
            <Button variant="destructive" onClick={confirmReject}>确认拒单</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
