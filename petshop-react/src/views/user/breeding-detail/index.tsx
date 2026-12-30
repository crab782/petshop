import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  MapPin,
  PawPrint,
  Phone,
  Star,
  User,
} from 'lucide-react'
import {
  getBreedingPetDetail,
  getMyBreedingAppointment,
  submitBreedingAppointment,
  type BreedingPet,
} from '@/api/breeding'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'

interface BreedingAppointment {
  id?: number
  status?: string
  preferredDate?: string
  message?: string
  createdAt?: string
}

const typeLabels: Record<string, string> = { cat: '猫', dog: '狗', other: '其他' }
const genderLabels: Record<string, string> = { male: '公', female: '母' }

const appointmentStatusLabels: Record<string, string> = {
  pending: '待确认',
  approved: '已通过',
  rejected: '已拒绝',
  completed: '已完成',
  cancelled: '已取消',
}

const parseObject = <T,>(raw: unknown): T | null => {
  if (!raw || typeof raw !== 'object') return null
  return raw as T
}

const formatPrice = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '面议'
  const num = Number(value)
  return Number.isFinite(num) ? `¥${num.toFixed(2)}` : `¥${value}`
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

const BreedingDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const petId = Number(id)
  const validId = Number.isFinite(petId) && petId > 0
  const [loading, setLoading] = useState(false)
  const [pet, setPet] = useState<BreedingPet | null>(null)
  const [appointment, setAppointment] = useState<BreedingAppointment | null>(null)
  const [activeImage, setActiveImage] = useState('')
  const [applyOpen, setApplyOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDetail = useCallback(async () => {
    if (!validId) return
    setLoading(true)
    try {
      const detailRes = await getBreedingPetDetail(petId)
      const detail = parseObject<BreedingPet>(detailRes)
      setPet(detail)
      setActiveImage(detail?.image || detail?.avatar || detail?.images?.[0] || '')
      const appointmentRes = await getMyBreedingAppointment(petId).catch(() => null)
      setAppointment(parseObject<BreedingAppointment>(appointmentRes))
    } catch {
      toast.error('获取配对详情失败')
      setPet(null)
    } finally {
      setLoading(false)
    }
  }, [petId, validId])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  const openApply = () => {
    setPhone('')
    setPreferredDate('')
    setMessage('')
    setApplyOpen(true)
  }

  const handleApply = async () => {
    if (!phone.trim()) {
      toast.warning('请填写联系电话')
      return
    }
    if (!preferredDate) {
      toast.warning('请选择期望日期')
      return
    }
    setSubmitting(true)
    try {
      await submitBreedingAppointment(petId, {
        userPhone: phone.trim(),
        preferredDate,
        message: message.trim(),
      })
      toast.success('配对申请提交成功')
      setApplyOpen(false)
      await loadDetail()
    } catch {
      toast.error('配对申请提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (!validId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center text-muted-foreground">
        <p className="mb-4">无效的配对宠物编号</p>
        <Button type="button" onClick={() => navigate('/user/breeding')}>
          返回配对列表
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="返回"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <HeartHandshake className="h-6 w-6 text-pink-500" />
              配对详情
            </h1>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user/breeding')}>
            返回配对列表
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : !pet ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <PawPrint className="mb-3 h-12 w-12 opacity-30" />
              <p>配对信息不存在</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <Card className="overflow-hidden">
                <div className="h-72 w-full bg-muted">
                  {activeImage ? (
                    <img src={activeImage} alt={pet.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-6xl">
                      {pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾'}
                    </div>
                  )}
                </div>
                {(pet.images?.length || 0) > 1 && (
                  <CardContent className="flex flex-wrap gap-2 pt-4">
                    {pet.images?.map((img, index) => (
                      <button
                        key={`${img}-${index}`}
                        type="button"
                        className={`h-16 w-16 overflow-hidden rounded border-2 ${
                          activeImage === img ? 'border-primary' : 'border-transparent'
                        }`}
                        onClick={() => setActiveImage(img)}
                      >
                        <img src={img} alt={`${pet.name}-${index}`} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </CardContent>
                )}
              </Card>
              {pet.owner && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="h-4 w-4" />
                      主人信息
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="font-medium">{pet.owner.name || '-'}</div>
                    {pet.owner.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5" />
                        <span>{pet.owner.phone}</span>
                      </div>
                    )}
                    {pet.owner.address && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{pet.owner.address}</span>
                      </div>
                    )}
                    {pet.owner.rating !== undefined && (
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="h-4 w-4" />
                        <span>{pet.owner.rating}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6 lg:col-span-3">
              <Card>
                <CardHeader className="flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="text-2xl">{pet.name}</CardTitle>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant="outline">{typeLabels[pet.type || ''] || pet.type || '-'}</Badge>
                      {pet.breed && <Badge variant="outline">{pet.breed}</Badge>}
                      {pet.gender && (
                        <Badge variant="outline">{genderLabels[pet.gender] || pet.gender}</Badge>
                      )}
                      {pet.age !== undefined && pet.age !== null && (
                        <Badge variant="outline">{pet.age} 岁</Badge>
                      )}
                      {pet.status && (
                        <Badge variant={pet.status === 'available' ? 'success' : 'secondary'}>
                          {pet.status === 'available' ? '可配对' : pet.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-lg bg-pink-50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">配种费用</span>
                      <span className="text-2xl font-bold text-pink-600">
                        {formatPrice(pet.studFee ?? pet.price)}
                      </span>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">血统 / 品相</div>
                      <div className="mt-1 font-medium">
                        {[pet.bloodline, pet.pedigree].filter(Boolean).join(' / ') || '-'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">健康状况</div>
                      <div className="mt-1 font-medium">{pet.healthStatus || '-'}</div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">疫苗 / 绝育</div>
                      <div className="mt-1 font-medium">
                        {pet.vaccinated ? '已接种' : '未接种'} / {pet.neutered ? '已绝育' : '未绝育'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">所在地</div>
                      <div className="mt-1 flex items-center gap-1 font-medium">
                        <MapPin className="h-3.5 w-3.5" />
                        {pet.location || '-'}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 font-medium">宠物介绍</div>
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {pet.description || '暂无介绍'}
                    </p>
                  </div>

                  {appointment ? (
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <span className="font-medium">我的配对申请</span>
                        <Badge variant={appointment.status === 'approved' ? 'success' : 'warning'}>
                          {appointmentStatusLabels[appointment.status || 'pending'] ||
                            appointment.status ||
                            '待确认'}
                        </Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>期望日期：{formatDate(appointment.preferredDate)}</span>
                      </div>
                      {appointment.message && (
                        <p className="mt-1 text-muted-foreground">备注：{appointment.message}</p>
                      )}
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="lg"
                      className="w-full"
                      disabled={pet.status && pet.status !== 'available'}
                      onClick={openApply}
                    >
                      <HeartHandshake className="mr-2 h-5 w-5" />
                      申请配对
                    </Button>
                  )}
                </CardContent>
              </Card>

              {(pet.reviews?.length || 0) > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      用户评价（{pet.reviewCount ?? pet.reviews?.length ?? 0}）
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {pet.reviews?.map((review) => (
                      <div key={review.id} className="rounded-lg border p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{review.userName || '匿名用户'}</span>
                          <span className="flex items-center gap-1 text-amber-500">
                            <Star className="h-3.5 w-3.5" />
                            {review.rating ?? '-'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{review.content || '-'}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>申请配对</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="breeding-phone">联系电话 *</Label>
              <Input
                id="breeding-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="请输入联系电话"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="breeding-date">期望日期 *</Label>
              <Input
                id="breeding-date"
                type="date"
                value={preferredDate}
                onChange={(event) => setPreferredDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="breeding-message">补充说明</Label>
              <Textarea
                id="breeding-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="请输入补充说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setApplyOpen(false)}
            >
              取消
            </Button>
            <Button type="button" disabled={submitting} onClick={() => void handleApply()}>
              {submitting ? '提交中...' : '提交申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default BreedingDetailPage
