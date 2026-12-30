import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2, RefreshCw, Search } from 'lucide-react'
import {
  getInsuranceProducts,
  purchaseInsurance,
  type InsuranceProduct,
} from '@/api/insurance'
import { getUserPets } from '@/api/user'
import { loadUserProfile } from '@/auth'
import { useUserStore } from '@/stores/useUserStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

interface PetOption {
  id: number
  name?: string
}

const normalizePage = <T,>(input: unknown): { list: T[]; total: number } => {
  if (Array.isArray(input)) return { list: input as T[], total: input.length }
  const obj = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const rawList = Array.isArray(obj.records)
    ? (obj.records as T[])
    : Array.isArray(obj.content)
      ? (obj.content as T[])
      : []
  const total = Number(obj.total ?? obj.totalElements ?? rawList.length)
  return { list: rawList, total: Number.isFinite(total) ? total : rawList.length }
}

const typeText = (type: string) => {
  if (type === 'pet_medical') return '宠物医疗'
  if (type === 'live_quality') return '活体质保'
  return type || '-'
}

const formatMoney = (amount?: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(amount || 0))

const resolveUserId = async (): Promise<number | null> => {
  const candidate = Number(useUserStore.getState().userInfo?.id)
  if (Number.isFinite(candidate) && candidate > 0) return candidate
  try {
    const info = await loadUserProfile()
    const id = Number(info?.id)
    return Number.isFinite(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

export function InsuranceProducts() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<InsuranceProduct[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [company, setCompany] = useState('')
  const [detailProduct, setDetailProduct] = useState<InsuranceProduct | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [purchaseProduct, setPurchaseProduct] = useState<InsuranceProduct | null>(null)
  const [pets, setPets] = useState<PetOption[]>([])
  const [petId, setPetId] = useState('')
  const [coverageAmount, setCoverageAmount] = useState('')
  const [premium, setPremium] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getInsuranceProducts({
        name: name.trim() || undefined,
        type: type || undefined,
        insuranceCompany: company.trim() || undefined,
        status: 'active',
        page,
        size: pageSize,
      })
      const normalized = normalizePage<InsuranceProduct>(res)
      setProducts(normalized.list)
      setTotal(normalized.total)
    } catch {
      toast.error('获取保险产品列表失败')
      setProducts([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [name, type, company, page, pageSize])

  useEffect(() => {
    void fetchProducts()
  }, [fetchProducts])

  const openPurchase = async (product: InsuranceProduct) => {
    setPurchaseProduct(product)
    setCoverageAmount(String(product.coverageAmount ?? ''))
    setPremium(String(product.minPremium ?? ''))
    setPetId('')
    setPurchaseOpen(true)
    try {
      const list = await getUserPets()
      setPets(Array.isArray(list) ? list : [])
    } catch {
      setPets([])
    }
  }

  const handlePurchase = async () => {
    if (!purchaseProduct) return
    const userId = await resolveUserId()
    if (!userId) {
      toast.error('无法获取当前用户信息，请先登录')
      return
    }
    const numericPetId = Number(petId)
    if (!Number.isFinite(numericPetId) || numericPetId <= 0) {
      toast.warning('请选择被保宠物')
      return
    }
    const numericCoverage = Number(coverageAmount)
    const numericPremium = Number(premium)
    if (!Number.isFinite(numericCoverage) || numericCoverage <= 0) {
      toast.warning('请输入有效的保额')
      return
    }
    if (!Number.isFinite(numericPremium) || numericPremium <= 0) {
      toast.warning('请输入有效的保费')
      return
    }
    setSubmitting(true)
    try {
      await purchaseInsurance({
        userId,
        petId: numericPetId,
        productId: purchaseProduct.id,
        coverageAmount: numericCoverage,
        premium: numericPremium,
      })
      toast.success('投保成功')
      setPurchaseOpen(false)
      navigate('/user/finance/insurance/my-policies')
    } catch {
      toast.error('投保失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>保险产品列表</CardTitle>
            <Button variant="outline" size="sm" onClick={fetchProducts} disabled={loading}>
              <RefreshCw className="mr-1 h-4 w-4" />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-5 flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>产品名称</Label>
              <Input
                className="w-[180px]"
                placeholder="请输入产品名称"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>保险类型</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部类型</SelectItem>
                  <SelectItem value="pet_medical">宠物医疗</SelectItem>
                  <SelectItem value="live_quality">活体质保</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>保险公司</Label>
              <Input
                className="w-[180px]"
                placeholder="请输入保险公司"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setPage(1)
                  void fetchProducts()
                }}
              >
                <Search className="mr-1 h-4 w-4" />
                查询
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setName('')
                  setType('')
                  setCompany('')
                  setPage(1)
                }}
              >
                重置
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : products.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无保险产品</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="min-w-[150px] p-3 text-left text-sm font-medium">产品名称</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">保险类型</th>
                    <th className="w-36 p-3 text-left text-sm font-medium">保险公司</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">保额</th>
                    <th className="w-24 p-3 text-left text-sm font-medium">费率</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">最低保费</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">保障期限</th>
                    <th className="w-24 p-3 text-left text-sm font-medium">等待期</th>
                    <th className="w-36 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm">{row.name}</td>
                      <td className="p-3 text-sm">
                        <Badge variant={row.type === 'pet_medical' ? 'default' : 'secondary'}>
                          {typeText(row.type)}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm">{row.insuranceCompany}</td>
                      <td className="p-3 text-sm">{formatMoney(row.coverageAmount)}</td>
                      <td className="p-3 text-sm">{(Number(row.premiumRate || 0) * 100).toFixed(2)}%</td>
                      <td className="p-3 text-sm">{formatMoney(row.minPremium)}</td>
                      <td className="p-3 text-sm">{row.coveragePeriod} 天</td>
                      <td className="p-3 text-sm">{row.waitingPeriod} 天</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button
                            variant="link"
                            className="h-auto p-0"
                            onClick={() => {
                              setDetailProduct(row)
                              setDetailOpen(true)
                            }}
                          >
                            详情
                          </Button>
                          <Button variant="link" className="h-auto p-0" onClick={() => openPurchase(row)}>
                            立即投保
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {total > 0 ? (
            <div className="mt-4">
              <DataPagination
                currentPage={page}
                pageSize={pageSize}
                total={total}
                pageSizes={[10, 20, 50]}
                onPageChange={setPage}
                onSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>产品详情</DialogTitle>
          </DialogHeader>
          {detailProduct ? (
            <div className="grid grid-cols-2 gap-4 py-2">
              {[
                ['产品名称', detailProduct.name],
                ['保险类型', typeText(detailProduct.type)],
                ['保险公司', detailProduct.insuranceCompany],
                ['保额', formatMoney(detailProduct.coverageAmount)],
                ['费率', `${(Number(detailProduct.premiumRate || 0) * 100).toFixed(2)}%`],
                ['最低保费', formatMoney(detailProduct.minPremium)],
                ['保障期限', `${detailProduct.coveragePeriod} 天`],
                ['等待期', `${detailProduct.waitingPeriod} 天`],
              ].map(([label, value]) => (
                <div key={label} className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">{label}</div>
                  <div className="flex-1 px-4 py-3 text-sm">{value}</div>
                </div>
              ))}
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">产品描述</div>
                <div className="flex-1 px-4 py-3 text-sm">{detailProduct.description || '-'}</div>
              </div>
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">保险条款</div>
                <div className="flex-1 px-4 py-3 text-sm whitespace-pre-wrap">{detailProduct.terms || '-'}</div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>投保信息</DialogTitle>
          </DialogHeader>
          {purchaseProduct ? (
            <div className="space-y-4 py-2">
              <div className="text-sm text-muted-foreground">
                产品：{purchaseProduct.name}（{purchaseProduct.insuranceCompany}）
              </div>
              <div className="space-y-2">
                <Label>被保宠物</Label>
                <Select value={petId} onValueChange={setPetId}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择宠物" />
                  </SelectTrigger>
                  <SelectContent>
                    {pets.map((pet) => (
                      <SelectItem key={pet.id} value={String(pet.id)}>
                        {pet.name || `宠物#${pet.id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>保额</Label>
                <Input
                  type="number"
                  value={coverageAmount}
                  onChange={(event) => setCoverageAmount(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>保费</Label>
                <Input
                  type="number"
                  value={premium}
                  onChange={(event) => setPremium(event.target.value)}
                />
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseOpen(false)}>
              取消
            </Button>
            <Button loading={submitting} onClick={handlePurchase}>
              确认投保
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InsuranceProducts
