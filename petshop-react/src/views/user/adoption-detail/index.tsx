import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Loader2,
  MapPin,
  PawPrint,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import {
  getAdoptionPetDetail,
  getMyAdoptionApplication,
  type AdoptionApplication,
  type AdoptionPet,
} from '@/api/adoption'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const statusLabels: Record<string, string> = {
  available: '待领养',
  pending: '审核中',
  adopted: '已领养',
  offline: '已下架',
}

const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  available: 'success',
  pending: 'warning',
  adopted: 'default',
  offline: 'secondary',
}

const applicationStatusLabels: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
  cancelled: '已取消',
}

const applicationStatusVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'destructive',
  cancelled: 'secondary',
}

const typeLabels: Record<string, string> = { cat: '猫', dog: '狗', other: '其他' }
const genderLabels: Record<string, string> = { male: '公', female: '母' }

const parseObject = <T,>(raw: unknown): T | null => {
  if (!raw || typeof raw !== 'object') return null
  return raw as T
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

const AdoptionDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const petId = Number(id)
  const validId = Number.isFinite(petId) && petId > 0
  const [loading, setLoading] = useState(false)
  const [pet, setPet] = useState<AdoptionPet | null>(null)
  const [application, setApplication] = useState<AdoptionApplication | null>(null)
  const [activeImage, setActiveImage] = useState('')

  const loadDetail = useCallback(async () => {
    if (!validId) return
    setLoading(true)
    try {
      const petRes = await getAdoptionPetDetail(petId)
      const detail = parseObject<AdoptionPet>(petRes)
      setPet(detail)
      setActiveImage(detail?.image || detail?.images?.[0] || '')
      const appRes = await getMyAdoptionApplication(petId).catch(() => null)
      setApplication(parseObject<AdoptionApplication>(appRes))
    } catch {
      toast.error('加载领养详情失败')
      setPet(null)
    } finally {
      setLoading(false)
    }
  }, [petId, validId])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  if (!validId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center text-muted-foreground">
        <p className="mb-4">无效的宠物编号</p>
        <Button type="button" onClick={() => navigate('/user/adoptions')}>
          返回领养列表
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
              <Heart className="h-6 w-6 text-rose-500" />
              领养详情
            </h1>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user/adoptions')}>
            返回领养列表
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
              <p>领养信息不存在</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <Card className="overflow-hidden">
                <div className="h-72 w-full bg-muted">
                  {activeImage || pet.image ? (
                    <img
                      src={activeImage || pet.image}
                      alt={pet.name}
                      className="h-full w-full object-cover"
                    />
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
            </div>

            <div className="space-y-6 lg:col-span-3">
              <Card>
                <CardHeader className="flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="text-2xl">{pet.name}</CardTitle>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant={statusVariants[pet.status] || 'secondary'}>
                        {statusLabels[pet.status] || pet.status || '-'}
                      </Badge>
                      <Badge variant="outline">{typeLabels[pet.type] || pet.type || '-'}</Badge>
                      {pet.breed && <Badge variant="outline">{pet.breed}</Badge>}
                      {pet.age !== undefined && pet.age !== null && (
                        <Badge variant="outline">{pet.age} 岁</Badge>
                      )}
                      {pet.gender && (
                        <Badge variant="outline">{genderLabels[pet.gender] || pet.gender}</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">健康状态</div>
                      <div className="mt-1 font-medium">{pet.healthStatus || '-'}</div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">疫苗情况</div>
                      <div className="mt-1 font-medium">{pet.vaccinationStatus || '-'}</div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">绝育情况</div>
                      <div className="mt-1 font-medium">{pet.sterilized ? '已绝育' : '未绝育'}</div>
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
                  {pet.story && (
                    <div>
                      <div className="mb-1 font-medium">它的故事</div>
                      <p className="whitespace-pre-wrap text-muted-foreground">{pet.story}</p>
                    </div>
                  )}
                  {pet.personality && (
                    <div>
                      <div className="mb-1 font-medium">性格特点</div>
                      <p className="text-muted-foreground">{pet.personality}</p>
                    </div>
                  )}
                  {pet.specialNeeds && (
                    <div>
                      <div className="mb-1 font-medium">特殊需求</div>
                      <p className="text-muted-foreground">{pet.specialNeeds}</p>
                    </div>
                  )}
                  {pet.adoptionRequirements && (
                    <div>
                      <div className="mb-1 font-medium">领养要求</div>
                      <p className="whitespace-pre-wrap text-muted-foreground">
                        {pet.adoptionRequirements}
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{pet.contactPhone || '暂无联系方式'}</span>
                    </div>
                    <div className="text-muted-foreground">发布于 {formatDate(pet.createdAt)}</div>
                  </div>
                  {application ? (
                    <div className="rounded-lg border bg-muted/30 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-primary" />
                        <span className="font-medium">我的领养申请</span>
                        <Badge
                          variant={
                            applicationStatusVariants[application.status || 'pending'] || 'secondary'
                          }
                        >
                          {applicationStatusLabels[application.status || 'pending'] ||
                            application.status ||
                            '-'}
                        </Badge>
                      </div>
                      {application.reviewNotes && (
                        <p className="mt-2 text-muted-foreground">审核备注：{application.reviewNotes}</p>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        申请时间：{formatDate(application.createdAt)}
                      </p>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="lg"
                      className="w-full"
                      disabled={pet.status !== 'available'}
                      onClick={() => navigate(`/user/adoption-apply?petId=${pet.id}`)}
                    >
                      <CheckCircle2 className="mr-2 h-5 w-5" />
                      {pet.status === 'available' ? '申请领养' : '暂不可申请'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdoptionDetailPage
