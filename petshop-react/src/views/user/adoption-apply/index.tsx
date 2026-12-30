import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, ImagePlus, Loader2, Send, X } from 'lucide-react'
import {
  getAdoptionPetDetail,
  getAdoptionPets,
  submitAdoptionApplication,
  type AdoptionPet,
} from '@/api/adoption'
import { uploadFile } from '@/api/upload'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'

const parseList = (raw: unknown): AdoptionPet[] => {
  if (Array.isArray(raw)) return raw as AdoptionPet[]
  const source = raw as { data?: unknown; records?: unknown } | null
  if (Array.isArray(source?.data)) return source.data as AdoptionPet[]
  if (Array.isArray(source?.records)) return source.records as AdoptionPet[]
  return []
}

const parsePet = (raw: unknown): AdoptionPet | null => {
  if (!raw || typeof raw !== 'object') return null
  return raw as AdoptionPet
}

const AdoptionApplyPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryPetId = Number(searchParams.get('petId'))
  const [loading, setLoading] = useState(false)
  const [pets, setPets] = useState<AdoptionPet[]>([])
  const [selectedPet, setSelectedPet] = useState<AdoptionPet | null>(null)
  const [petId, setPetId] = useState(Number.isFinite(queryPetId) && queryPetId > 0 ? String(queryPetId) : '')

  const [adoptionReason, setAdoptionReason] = useState('')
  const [petExperience, setPetExperience] = useState('')
  const [housingType, setHousingType] = useState('apartment')
  const [hasOtherPets, setHasOtherPets] = useState(false)
  const [hasChildren, setHasChildren] = useState(false)
  const [hasYard, setHasYard] = useState(false)
  const [carePlan, setCarePlan] = useState('')
  const [userAddress, setUserAddress] = useState('')
  const [userPhone, setUserPhone] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadPetOptions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdoptionPets({ status: 'available', page: 1, pageSize: 100 })
      setPets(parseList(res))
    } catch {
      toast.error('加载可领养宠物失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPetOptions()
  }, [loadPetOptions])

  useEffect(() => {
    if (!petId) {
      setSelectedPet(null)
      return
    }
    const cached = pets.find((item) => String(item.id) === petId)
    if (cached) {
      setSelectedPet(cached)
      return
    }
    let active = true
    getAdoptionPetDetail(Number(petId))
      .then((res) => {
        if (active) setSelectedPet(parsePet(res))
      })
      .catch(() => {
        if (active) setSelectedPet(null)
      })
    return () => {
      active = false
    }
  }, [petId, pets])

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (files.length === 0) return
    setUploading(true)
    try {
      const uploaded: string[] = []
      for (const file of files) {
        const res = await uploadFile(file, 'adoption')
        const result = res as unknown as { url?: string; data?: { url?: string } }
        const url = result?.url || result?.data?.url
        if (!url) throw new Error('upload failed')
        uploaded.push(url)
      }
      setImages((prev) => [...prev, ...uploaded])
      toast.success('图片上传成功')
    } catch {
      toast.error('图片上传失败，请稍后重试')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async () => {
    if (!petId || !selectedPet) {
      toast.warning('请选择要领养的宠物')
      return
    }
    if (!adoptionReason.trim()) {
      toast.warning('请填写领养原因')
      return
    }
    if (!petExperience.trim()) {
      toast.warning('请填写养宠经验')
      return
    }
    if (!userPhone.trim()) {
      toast.warning('请填写联系电话')
      return
    }
    setSubmitting(true)
    try {
      await submitAdoptionApplication({
        petId: Number(petId),
        petName: selectedPet.name,
        petType: selectedPet.type,
        petBreed: selectedPet.breed,
        petAge: selectedPet.age !== undefined ? String(selectedPet.age) : undefined,
        adoptionReason: adoptionReason.trim(),
        petExperience: petExperience.trim(),
        housingType,
        hasOtherPets,
        hasChildren,
        hasYard,
        carePlan: carePlan.trim(),
        userAddress: userAddress.trim(),
        userPhone: userPhone.trim(),
        images,
      })
      toast.success('领养申请提交成功')
      navigate(`/user/adoption/${petId}`)
    } catch {
      toast.error('领养申请提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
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
            <div>
              <h1 className="text-2xl font-bold">领养申请</h1>
              <p className="mt-1 text-sm text-muted-foreground">填写领养申请信息，提交后等待审核</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user/adoptions')}>
            返回领养列表
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">选择宠物</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                加载宠物列表...
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="adoption-pet">要领养的宠物</Label>
                <Select value={petId} onValueChange={setPetId}>
                  <SelectTrigger id="adoption-pet" aria-label="要领养的宠物">
                    <SelectValue placeholder="请选择宠物" />
                  </SelectTrigger>
                  <SelectContent>
                    {pets.length === 0 && petId ? (
                      <SelectItem value={petId}>宠物 #{petId}</SelectItem>
                    ) : null}
                    {pets.map((pet) => (
                      <SelectItem key={pet.id} value={String(pet.id)}>
                        {pet.name}
                        {pet.breed ? `（${pet.breed}）` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedPet && (
              <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-muted/30 p-3">
                {selectedPet.image || selectedPet.images?.[0] ? (
                  <img
                    src={selectedPet.image || selectedPet.images?.[0]}
                    alt={selectedPet.name}
                    className="h-20 w-20 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded bg-muted text-3xl">
                    🐾
                  </div>
                )}
                <div className="text-sm">
                  <div className="text-base font-medium">{selectedPet.name}</div>
                  <div className="mt-1 text-muted-foreground">
                    {[selectedPet.type, selectedPet.breed, selectedPet.age ? `${selectedPet.age}岁` : '']
                      .filter(Boolean)
                      .join(' · ') || '-'}
                  </div>
                  <div className="mt-1 text-muted-foreground">
                    健康：{selectedPet.healthStatus || '-'} · 疫苗：{selectedPet.vaccinationStatus || '-'}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">申请人信息</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="apply-phone">联系电话 *</Label>
              <Input
                id="apply-phone"
                value={userPhone}
                onChange={(event) => setUserPhone(event.target.value)}
                placeholder="请输入联系电话"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apply-housing">住房类型</Label>
              <Select value={housingType} onValueChange={setHousingType}>
                <SelectTrigger id="apply-housing" aria-label="住房类型">
                  <SelectValue placeholder="住房类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartment">公寓</SelectItem>
                  <SelectItem value="house">住宅</SelectItem>
                  <SelectItem value="villa">别墅</SelectItem>
                  <SelectItem value="other">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="apply-address">居住地址</Label>
              <Input
                id="apply-address"
                value={userAddress}
                onChange={(event) => setUserAddress(event.target.value)}
                placeholder="请输入居住地址"
              />
            </div>
            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={hasOtherPets} onCheckedChange={(v) => setHasOtherPets(Boolean(v))} />
                家中已有其他宠物
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={hasChildren} onCheckedChange={(v) => setHasChildren(Boolean(v))} />
                家中有小孩
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={hasYard} onCheckedChange={(v) => setHasYard(Boolean(v))} />
                有独立院子
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">领养说明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apply-reason">领养原因 *</Label>
              <Textarea
                id="apply-reason"
                value={adoptionReason}
                onChange={(event) => setAdoptionReason(event.target.value)}
                placeholder="请说明您希望领养它的原因"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apply-experience">养宠经验 *</Label>
              <Textarea
                id="apply-experience"
                value={petExperience}
                onChange={(event) => setPetExperience(event.target.value)}
                placeholder="请介绍您的养宠经验"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apply-care">照料计划</Label>
              <Textarea
                id="apply-care"
                value={carePlan}
                onChange={(event) => setCarePlan(event.target.value)}
                placeholder="请描述领养后的照料计划"
              />
            </div>
            <div className="space-y-2">
              <Label>补充图片</Label>
              <div className="flex flex-wrap gap-3">
                {images.map((url) => (
                  <div key={url} className="relative h-20 w-20 overflow-hidden rounded border">
                    <img src={url} alt="领养申请图片" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      aria-label="移除图片"
                      className="absolute right-0 top-0 rounded-bl bg-black/60 p-1 text-white"
                      onClick={() => setImages((prev) => prev.filter((item) => item !== url))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded border border-dashed text-muted-foreground hover:border-primary">
                  {uploading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5" />
                      <span className="mt-1 text-xs">上传图片</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(event) => void handleUpload(event)}
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => navigate(-1)}
              >
                取消
              </Button>
              <Button type="button" disabled={submitting || uploading} onClick={() => void handleSubmit()}>
                {submitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                提交申请
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdoptionApplyPage
