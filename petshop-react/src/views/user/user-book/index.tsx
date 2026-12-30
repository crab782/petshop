import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CalendarPlus, Clock, Loader2, PawPrint, Store } from 'lucide-react'
import { getServiceById, getUserPets, type Service, type Pet } from '@/api/user'
import { getAvailableSlots, createAppointment, payAppointment, type TimeSlot } from '@/api/appointment'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { formatCurrency } from '@/utils/format'

function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

const PAY_METHODS = [
  { value: 'wechat', label: '微信支付' },
  { value: 'alipay', label: '支付宝' },
  { value: 'card', label: '银行卡' },
]

export default function UserBookPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const serviceId = Number(searchParams.get('serviceId') || 0)

  const [service, setService] = useState<Service | null>(null)
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(false)
  const [date, setDate] = useState(todayStr())
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [slotLoading, setSlotLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null)
  const [selectedPet, setSelectedPet] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resultOpen, setResultOpen] = useState(false)
  const [created, setCreated] = useState<{ appointmentId: number; totalPrice?: number } | null>(null)
  const [paying, setPaying] = useState(false)
  const [payMethod, setPayMethod] = useState('wechat')

  const loadSlots = useCallback(
    async (targetDate: string) => {
      if (!serviceId) return
      setSlotLoading(true)
      setSelectedSlot(null)
      try {
        const list = await getAvailableSlots(serviceId, targetDate)
        setSlots(Array.isArray(list) ? list : [])
      } catch {
        setSlots([])
        toast.error('可预约时段加载失败')
      } finally {
        setSlotLoading(false)
      }
    },
    [serviceId]
  )

  useEffect(() => {
    const load = async () => {
      if (!serviceId) return
      setLoading(true)
      try {
        const [svc, petRes] = await Promise.allSettled([getServiceById(serviceId), getUserPets()])
        if (svc.status === 'fulfilled') setService(svc.value || null)
        if (petRes.status === 'fulfilled') {
          const list = Array.isArray(petRes.value) ? petRes.value : []
          setPets(list)
          if (list[0]?.id) setSelectedPet(list[0].id)
        }
        await loadSlots(todayStr())
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [serviceId, loadSlots])

  const availableSlots = slots.filter((slot) => {
    const enabled = slot.available ?? slot.isAvailable ?? true
    return enabled && (slot.availableSlots == null || slot.availableSlots > 0)
  })

  const handleSubmit = async () => {
    if (!serviceId || !service) {
      toast.warning('请先选择服务')
      return
    }
    if (!selectedSlot) {
      toast.warning('请选择预约时段')
      return
    }
    if (!selectedPet) {
      toast.warning('请选择预约宠物')
      return
    }
    setSubmitting(true)
    try {
      const res = await createAppointment({
        serviceId,
        timeSlotId: selectedSlot,
        petId: selectedPet,
        remark: notes.trim() || undefined,
      })
      const appointmentId = Number((res as { appointmentId?: number; id?: number })?.appointmentId ?? (res as { id?: number })?.id ?? 0)
      setCreated({
        appointmentId,
        totalPrice: Number((res as { totalPrice?: number })?.totalPrice ?? service.price ?? 0),
      })
      setResultOpen(true)
    } catch {
      toast.error('预约提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePayNow = async () => {
    if (!created?.appointmentId) {
      toast.error('未获取到预约编号，请前往我的预约支付')
      setResultOpen(false)
      navigate('/user/appointments')
      return
    }
    setPaying(true)
    try {
      await payAppointment(created.appointmentId, payMethod)
      toast.success('支付成功')
      setResultOpen(false)
      navigate('/user/appointments')
    } catch {
      toast.error('支付失败，可在我的预约中继续支付')
    } finally {
      setPaying(false)
    }
  }

  if (!serviceId) {
    return (
      <div className="max-w-[760px] mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <CalendarPlus className="w-12 h-12 mb-3 opacity-40" />
            <div>请先选择需要预约的服务</div>
            <Button className="mt-4" onClick={() => navigate('/user/services/list')}>
              浏览服务
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-[820px] mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-1" />返回
      </Button>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : !service ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Store className="w-12 h-12 mb-3 opacity-40" />
            <div>服务不存在或已下架</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/services/list')}>
              返回服务列表
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-800">预约服务</span>
              <Button variant="link" size="sm" onClick={() => navigate('/user/appointments')}>
                我的预约
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-5 space-y-5">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="font-bold text-gray-800">{service.name}</div>
              <div className="text-xs text-gray-500 mt-1">{service.merchantName || '商家'}</div>
              <div className="flex items-center gap-4 mt-2 text-sm">
                <span className="text-red-500 font-bold">{formatCurrency(Number(service.price) || 0)}</span>
                <span className="text-gray-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {service.duration || 60} 分钟
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">预约日期</label>
              <Input
                type="date"
                value={date}
                min={todayStr()}
                onChange={(e) => {
                  setDate(e.target.value)
                  void loadSlots(e.target.value)
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">预约时段</label>
              {slotLoading ? (
                <div className="text-sm text-muted-foreground py-4">加载时段中...</div>
              ) : availableSlots.length === 0 ? (
                <div className="text-sm text-muted-foreground py-6 bg-gray-50 rounded text-center">
                  当前日期暂无可预约时段
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableSlots.map((slot) => {
                    const slotId = slot.id ?? slot.scheduleId
                    const active = selectedSlot === slotId
                    return (
                      <button
                        key={slotId}
                        type="button"
                        onClick={() => setSelectedSlot(slotId as number)}
                        className={`border rounded px-3 py-2 text-sm text-left transition-colors ${
                          active ? 'border-primary bg-primary/5 text-primary' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-medium">{slot.timeRange || `${slot.startTime}-${slot.endTime}`}</div>
                        <div className="text-xs text-gray-400">余 {slot.availableSlots ?? 0}</div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">预约宠物</label>
              {pets.length === 0 ? (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <PawPrint className="w-4 h-4" />还没有宠物档案，
                  <button className="text-primary underline" onClick={() => navigate('/user/pets/add')}>
                    去添加
                  </button>
                </div>
              ) : (
                <select
                  value={selectedPet ?? ''}
                  onChange={(e) => setSelectedPet(Number(e.target.value) || null)}
                  className="w-full border rounded-md h-10 px-3 text-sm bg-white"
                >
                  <option value="">请选择宠物</option>
                  {pets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.name}（{pet.type || '宠物'}）
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">备注</label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="可填写特殊要求" />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => navigate(-1)}>
                取消
              </Button>
              <Button onClick={handleSubmit} disabled={submitting || loading}>
                {submitting ? '提交中...' : '提交预约'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={resultOpen} onOpenChange={setResultOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>预约提交成功</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="text-gray-600">
              预约金额：<span className="text-red-500 font-bold">{formatCurrency(created?.totalPrice || 0)}</span>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">支付方式</label>
              <div className="grid grid-cols-3 gap-2">
                {PAY_METHODS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setPayMethod(m.value)}
                    className={`border rounded px-2 py-2 text-xs ${
                      payMethod === m.value ? 'border-primary text-primary bg-primary/5' : ''
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setResultOpen(false)
                navigate('/user/appointments')
              }}
            >
              稍后支付
            </Button>
            <Button onClick={handlePayNow} disabled={paying}>
              {paying ? '支付中...' : '立即支付'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
