import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Check, HeartPulse, Loader2, Package, ShoppingCart } from 'lucide-react'
import {
  getMyHealthPackages,
  getUserHealthPackages,
  purchaseUserHealthPackage,
  type UserHealthPackage,
} from '@/api/user-medical'
import { getUserPets, type Pet } from '@/api/user'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'

const parseList = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[]
  const data = (raw as { data?: unknown } | null)?.data
  if (Array.isArray(data)) return data as T[]
  return []
}

const parseServices = (value?: string): string[] => {
  if (!value) return []
  const text = value.trim()
  if (!text) return []
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text)
      if (Array.isArray(parsed)) return parsed.map((item) => String(item))
    } catch {
      return [text]
    }
  }
  return text
    .split(/[,，;；\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const formatMoney = (value?: number | string) => {
  const num = Number(value ?? 0)
  return Number.isFinite(num) ? `¥${num.toFixed(2)}` : `¥${value}`
}

const HealthPackagePage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [packages, setPackages] = useState<UserHealthPackage[]>([])
  const [myPackages, setMyPackages] = useState<Record<string, unknown>[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [activeTab, setActiveTab] = useState('available')
  const [selectedPackage, setSelectedPackage] = useState<UserHealthPackage | null>(null)
  const [selectedPetId, setSelectedPetId] = useState('')
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [pkgRes, myRes, petRes] = await Promise.all([
        getUserHealthPackages().catch(() => []),
        getMyHealthPackages().catch(() => []),
        getUserPets().catch(() => []),
      ])
      setPackages(parseList<UserHealthPackage>(pkgRes))
      setMyPackages(parseList<Record<string, unknown>>(myRes))
      setPets(parseList<Pet>(petRes))
    } catch {
      toast.error('加载健康套餐失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const petMap = useMemo(() => {
    const map = new Map<string, string>()
    pets.forEach((pet) => map.set(String(pet.id), pet.name))
    return map
  }, [pets])

  const openPurchase = (pkg: UserHealthPackage) => {
    setSelectedPackage(pkg)
    setSelectedPetId(pets[0] ? String(pets[0].id) : '')
    setPurchaseOpen(true)
  }

  const handlePurchase = async () => {
    if (!selectedPackage) return
    if (!selectedPetId) {
      toast.warning('请先选择宠物')
      return
    }
    setSubmitting(true)
    try {
      await purchaseUserHealthPackage({
        packageId: selectedPackage.id,
        petId: Number(selectedPetId),
      })
      toast.success('健康套餐购买成功')
      setPurchaseOpen(false)
      setSelectedPackage(null)
      await loadData()
    } catch {
      toast.error('健康套餐购买失败')
    } finally {
      setSubmitting(false)
    }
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
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <HeartPulse className="h-6 w-6 text-rose-500" />
                健康套餐
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">为爱宠选择合适的健康管理套餐</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user')}>
            返回个人中心
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="available">可选套餐</TabsTrigger>
            <TabsTrigger value="mine">已购套餐</TabsTrigger>
          </TabsList>

          <TabsContent value="available">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                加载中...
              </div>
            ) : packages.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <Package className="mb-3 h-12 w-12 opacity-30" />
                  <p>暂无健康套餐</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg) => {
                  const services = parseServices(pkg.servicesIncluded)
                  return (
                    <Card key={pkg.id} className="flex flex-col">
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="text-lg">{pkg.name}</CardTitle>
                          <Badge variant="outline">{pkg.status === 'active' ? '在售' : pkg.status || '在售'}</Badge>
                        </div>
                        <div className="text-2xl font-bold text-rose-600">{formatMoney(pkg.price)}</div>
                        <div className="text-sm text-muted-foreground">
                          有效期 {pkg.durationDays ?? '-'} 天
                        </div>
                      </CardHeader>
                      <CardContent className="flex flex-1 flex-col gap-3">
                        <p className="text-sm text-muted-foreground">{pkg.description || '暂无套餐说明'}</p>
                        {services.length > 0 && (
                          <ul className="space-y-1 text-sm">
                            {services.map((service) => (
                              <li key={service} className="flex items-start gap-2">
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                                <span>{service}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <Button
                          type="button"
                          className="mt-auto w-full"
                          onClick={() => openPurchase(pkg)}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          立即购买
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="mine">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                加载中...
              </div>
            ) : myPackages.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <Package className="mb-3 h-12 w-12 opacity-30" />
                  <p>暂无已购套餐</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {myPackages.map((item, index) => (
                  <Card key={String(item.id ?? index)}>
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <div className="font-medium">
                          {String(item.packageName ?? item.name ?? '健康套餐')}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          宠物：{petMap.get(String(item.petId)) || String(item.petName ?? '-')} · 到期：
                          {String(item.endDate ?? item.expiryDate ?? '-')}
                        </div>
                      </div>
                      <Badge variant="success">{String(item.status ?? '生效中')}</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>购买健康套餐</DialogTitle>
          </DialogHeader>
          {selectedPackage && (
            <div className="space-y-4 text-sm">
              <div className="rounded-md bg-muted p-3">
                <div className="font-medium">{selectedPackage.name}</div>
                <div className="mt-1 text-muted-foreground">
                  {formatMoney(selectedPackage.price)} · 有效期 {selectedPackage.durationDays ?? '-'} 天
                </div>
              </div>
              <div>
                <div className="mb-2 text-sm font-medium">选择宠物</div>
                {pets.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    暂无宠物，请先前往
                    <button
                      type="button"
                      className="mx-1 text-primary underline"
                      onClick={() => navigate('/user/pets')}
                    >
                      我的宠物
                    </button>
                    添加
                  </p>
                ) : (
                  <Select value={selectedPetId} onValueChange={setSelectedPetId}>
                    <SelectTrigger aria-label="选择宠物">
                      <SelectValue placeholder="请选择宠物" />
                    </SelectTrigger>
                    <SelectContent>
                      {pets.map((pet) => (
                        <SelectItem key={pet.id} value={String(pet.id)}>
                          {pet.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setPurchaseOpen(false)}
            >
              取消
            </Button>
            <Button
              type="button"
              disabled={submitting || pets.length === 0}
              onClick={() => void handlePurchase()}
            >
              {submitting ? '提交中...' : '确认购买'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default HealthPackagePage
