import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
  Star,
  Heart,
  CalendarPlus,
  Store,
  Loader2,
  Inbox,
} from 'lucide-react'
import {
  getServiceById,
  getMerchantInfoById,
  getMerchantReviewsById,
  getUserPets,
  getServiceFavorites,
  addServiceFavorite,
  removeServiceFavorite,
  type Service,
  type MerchantInfo,
  type MerchantReview,
  type Pet,
} from '@/api/user'
import { getAvailableSlots, createAppointment, type TimeSlot } from '@/api/appointment'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { formatCurrency } from '@/utils/format'

function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export default function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const serviceId = Number(id)
  const [loading, setLoading] = useState(false)
  const [service, setService] = useState<Service | null>(null)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [reviews, setReviews] = useState<MerchantReview[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [favorited, setFavorited] = useState(false)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [date, setDate] = useState(todayStr())
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [slotLoading, setSlotLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null)
  const [selectedPet, setSelectedPet] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDetail = async () => {
    if (!serviceId || Number.isNaN(serviceId)) {
      toast.error('无效的服务编号')
      return
    }
    setLoading(true)
    try {
      const svc = await getServiceById(serviceId)
      setService(svc || null)
      if (svc?.merchantId) {
        const [merchantRes, reviewRes] = await Promise.allSettled([
          getMerchantInfoById(svc.merchantId),
          getMerchantReviewsById(svc.merchantId),
        ])
        if (merchantRes.status === 'fulfilled') setMerchant(merchantRes.value || null)
        if (reviewRes.status === 'fulfilled') {
          setReviews(Array.isArray(reviewRes.value) ? reviewRes.value : [])
        }
      }
      const [favRes, petRes] = await Promise.allSettled([getServiceFavorites(), getUserPets()])
      if (favRes.status === 'fulfilled') {
        const list = Array.isArray(favRes.value) ? favRes.value : []
        setFavorited(list.some((item) => Number(item.serviceId ?? item.id) === serviceId))
      }
      if (petRes.status === 'fulfilled') setPets(Array.isArray(petRes.value) ? petRes.value : [])
    } catch {
      toast.error('服务详情加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDetail()
  }, [serviceId])

  const loadSlots = async (targetDate: string) => {
    if (!serviceId || !targetDate) return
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
  }

  const openBooking = () => {
    setDate(todayStr())
    setSelectedSlot(null)
    setSelectedPet(pets[0]?.id ?? null)
    setNotes('')
    setDialogOpen(true)
    void loadSlots(todayStr())
  }

  const toggleFavorite = async () => {
    try {
      if (favorited) {
        await removeServiceFavorite(serviceId)
        setFavorited(false)
        toast.success('已取消收藏')
      } else {
        await addServiceFavorite(serviceId)
        setFavorited(true)
        toast.success('已收藏服务')
      }
    } catch {
      toast.error('收藏操作失败')
    }
  }

  const handleSubmit = async () => {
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
      await createAppointment({
        serviceId,
        timeSlotId: selectedSlot,
        petId: selectedPet,
        remark: notes.trim() || undefined,
      })
      toast.success('预约提交成功，请前往我的预约查看')
      setDialogOpen(false)
      navigate('/user/appointments')
    } catch {
      toast.error('预约提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  const availableSlots = useMemo(
    () =>
      slots.filter((slot) => {
        const enabled = slot.available ?? slot.isAvailable ?? true
        const count = slot.availableSlots ?? 0
        return enabled && (slot.availableSlots == null || count > 0)
      }),
    [slots]
  )

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!service) {
    return (
      <div className="max-w-[1000px] mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Inbox className="w-12 h-12 mb-3 opacity-40" />
            <div>服务不存在或已下架</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/services/list')}>
              返回服务列表
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-[1000px] mx-auto space-y-5">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-1" />返回
      </Button>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-64 h-48 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
              {service.image ? (
                <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-6xl">🛁</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800 m-0">{service.name}</h1>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {service.serviceType && <Badge variant="secondary">{service.serviceType}</Badge>}
                    {service.category && <Badge variant="outline">{service.category}</Badge>}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={toggleFavorite}>
                  <Heart className={`w-4 h-4 mr-1 ${favorited ? 'fill-red-500 text-red-500' : ''}`} />
                  {favorited ? '已收藏' : '收藏'}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-600">
                <span className="text-2xl font-bold text-red-500">{formatCurrency(Number(service.price) || 0)}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {service.duration || 60} 分钟
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-4 whitespace-pre-line">
                {service.description || '暂无服务描述'}
              </p>
              <div className="flex flex-wrap gap-2 mt-5">
                <Button onClick={openBooking}>
                  <CalendarPlus className="w-4 h-4 mr-1" />立即预约
                </Button>
                {service.merchantId && (
                  <Button variant="outline" onClick={() => navigate(`/user/shop/${service.merchantId}`)}>
                    <Store className="w-4 h-4 mr-1" />进入店铺
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {merchant && (
        <Card>
          <CardHeader className="border-b">
            <span className="font-bold text-gray-800">商家信息</span>
          </CardHeader>
          <CardContent className="p-4 space-y-2 text-sm text-gray-600">
            <div className="font-medium text-gray-800">{merchant.name}</div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {merchant.address || '暂无地址'}
            </div>
            {merchant.phone && (
              <div className="flex items-center gap-1">
                <Phone className="w-4 h-4" />
                {merchant.phone}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="border-b">
          <span className="font-bold text-gray-800">用户评价（{reviews.length}）</span>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">暂无评价</div>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="border-b last:border-b-0 pb-4 last:pb-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-800">{review.userName || '匿名用户'}</span>
                  <span className="flex items-center text-amber-500 text-sm">
                    <Star className="w-4 h-4 fill-amber-400 mr-1" />
                    {review.rating ?? 0}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-2">{review.content || '暂无评价内容'}</p>
                <div className="text-xs text-gray-400 mt-1">{review.createTime || ''}</div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>预约 {service.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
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
                <div className="text-sm text-muted-foreground py-4 bg-gray-50 rounded text-center">
                  当前日期暂无可预约时段
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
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
                <div className="text-sm text-muted-foreground">
                  您还没有宠物，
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? '提交中...' : '提交预约'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
