import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import {
  addProduct, updateProduct, getProductById, type MerchantProduct as Product,
  getCategories, getPetTypes,
} from '@/api/merchant'

interface CustomField { label: string; value: string }

interface ProductForm {
  name: string
  categoryId?: number
  categoryPath: number[]
  categoryName: string
  petTypeId?: number
  petTypeName: string
  price: number
  stock: number
  lowStockThreshold: number
  image: string
  description: string
  type: 'live_pet' | 'pet_supplies'
  tradeMode: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  deliveryMethods: string[]
  petBreed: string
  petGender: 'male' | 'female' | ''
  birthDate: string
  vaccinationRecords: string
  dewormingRecords: string
  quarantineCertificate: string
  chipNumber: string
  parentInfo: string
  deliveryMethod: 'logistics' | 'pickup' | ''
  neutered: boolean
  bloodlineGrade: string
  appearanceDescription: string
  actualPhotos: string[]
  shortVideoUrl: string
  detailedDescription: string
  weight?: number
  coatColor: string
  coatPattern: string
  expiryDate?: string
  isNearExpiry: boolean
  prescriptionRequired: boolean
  purchaseLimit?: number
  restrictedRegions: string[]
  sizeOptions: string[]
  customFields: CustomField[]
  secondHandCondition?: string
  auctionConfig: { startingPrice: number; bidIncrement: number; endTime: string }
  crowdfundingConfig: { targetAmount: number; endTime: string; deliveryTime: string }
}

const createInitialForm = (): ProductForm => ({
  name: '',
  categoryId: undefined,
  categoryPath: [],
  categoryName: '',
  petTypeId: undefined,
  petTypeName: '',
  price: 0,
  stock: 0,
  lowStockThreshold: 10,
  image: '',
  description: '',
  type: 'pet_supplies',
  tradeMode: 'retail',
  deliveryMethods: [],
  petBreed: '',
  petGender: '',
  birthDate: '',
  vaccinationRecords: '',
  dewormingRecords: '',
  quarantineCertificate: '',
  chipNumber: '',
  parentInfo: '',
  deliveryMethod: '',
  neutered: false,
  bloodlineGrade: '',
  appearanceDescription: '',
  actualPhotos: [],
  shortVideoUrl: '',
  detailedDescription: '',
  weight: undefined,
  coatColor: '',
  coatPattern: '',
  expiryDate: undefined,
  isNearExpiry: false,
  prescriptionRequired: false,
  purchaseLimit: undefined,
  restrictedRegions: [],
  sizeOptions: [],
  customFields: [],
  secondHandCondition: undefined,
  auctionConfig: { startingPrice: 0, bidIncrement: 0, endTime: '' },
  crowdfundingConfig: { targetAmount: 0, endTime: '', deliveryTime: '' },
})

const tradeModeOptions = [
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' },
]

const deliveryMethodOptions = [
  { label: '物流配送', value: 'logistics' },
  { label: '到店自提', value: 'pickup' },
  { label: '同城配送', value: 'local_delivery' },
]

const sizeOptionPresets = {
  clothing: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
  shoes: ['33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
  collar: ['XS', 'S', 'M', 'L', 'XL'],
}

const provinceOptions = [
  ['北京市', '110000'], ['天津市', '120000'], ['上海市', '310000'], ['重庆市', '500000'],
  ['河北省', '130000'], ['山西省', '140000'], ['辽宁省', '210000'], ['吉林省', '220000'],
  ['黑龙江省', '230000'], ['江苏省', '320000'], ['浙江省', '330000'], ['安徽省', '340000'],
  ['福建省', '350000'], ['江西省', '360000'], ['山东省', '370000'], ['河南省', '410000'],
  ['湖北省', '420000'], ['湖南省', '430000'], ['广东省', '440000'], ['海南省', '460000'],
  ['四川省', '510000'], ['贵州省', '520000'], ['云南省', '530000'], ['陕西省', '610000'],
  ['甘肃省', '620000'], ['青海省', '630000'], ['广西壮族自治区', '450000'], ['西藏自治区', '540000'],
  ['宁夏回族自治区', '640000'], ['新疆维吾尔自治区', '650000'],
]

const parseJson = <T,>(value: unknown, fallback: T): T => {
  if (!value) return fallback
  if (typeof value !== 'string') return value as T
  try { return JSON.parse(value) as T } catch { return fallback }
}

const findCategoryById = (categories: any[], id: number): any | null => {
  for (const category of categories) {
    if (category.id === id) return category
    if (category.children) {
      const found = findCategoryById(category.children, id)
      if (found) return found
    }
  }
  return null
}

const Field = ({ label, required, error, hint, children }: {
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: React.ReactNode
}) => (
  <div className="space-y-2">
    <label className="text-sm font-medium leading-none">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && <div className="text-xs text-red-500">{error}</div>}
    {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
  </div>
)

const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    {...props}
    className={`flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${props.className || ''}`}
  />
)

const NativeSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...props}
    className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${props.className || ''}`}
  />
)

export default function ProductEditPage() {
  const { id: paramId } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const rawId = paramId || searchParams.get('id')
  const parsedId = rawId ? Number(rawId) : null
  const productId = parsedId !== null && Number.isFinite(parsedId) && parsedId > 0 ? parsedId : null
  const isEdit = !!productId

  const [formData, setFormData] = useState<ProductForm>(createInitialForm)
  const [errors, setErrors] = useState<Partial<Record<'name' | 'categoryId' | 'price' | 'stock', string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(false)
  const [categoryOptions, setCategoryOptions] = useState<any[]>([])
  const [petTypeOptions, setPetTypeOptions] = useState<any[]>([])

  const update = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }))

  useEffect(() => {
    let active = true
    Promise.all([getCategories(), getPetTypes()])
      .then(([categories, petTypes]) => {
        if (!active) return
        setCategoryOptions(categories || [])
        setPetTypeOptions(petTypes || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!productId) {
      setFormData(createInitialForm())
      setErrors({})
      setFetchLoading(false)
      return
    }
    let active = true
    setFetchLoading(true)
    getProductById(productId)
      .then((product) => {
        if (!active) return
        if (!product) {
          toast.error('获取商品信息失败')
          navigate('/merchant/products')
          return
        }
        setFormData({
          ...createInitialForm(),
          name: product.name || '',
          categoryId: product.categoryId,
          categoryPath: product.categoryId ? [product.categoryId] : [],
          categoryName: product.category || '',
          petTypeId: product.petTypeId,
          petTypeName: product.petType || '',
          price: product.price || 0,
          stock: product.stock || 0,
          lowStockThreshold: product.lowStockThreshold || 10,
          image: product.image || '',
          description: product.description || '',
          type: product.type || 'pet_supplies',
          tradeMode: product.tradeMode || 'retail',
          deliveryMethods: parseJson<string[]>(product.deliveryMethods, []),
          petBreed: product.petBreed || '',
          petGender: product.petGender || '',
          birthDate: product.birthDate || '',
          vaccinationRecords: product.vaccinationRecords || '',
          dewormingRecords: product.dewormingRecords || '',
          quarantineCertificate: product.quarantineCertificate || '',
          chipNumber: product.chipNumber || '',
          parentInfo: product.parentInfo || '',
          deliveryMethod: product.deliveryMethod || '',
          neutered: product.neutered || false,
          bloodlineGrade: product.bloodlineGrade || '',
          appearanceDescription: product.appearanceDescription || '',
          actualPhotos: parseJson<string[]>(product.actualPhotos, []),
          shortVideoUrl: product.shortVideoUrl || '',
          detailedDescription: product.detailedDescription || '',
          weight: product.weight,
          coatColor: product.coatColor || '',
          coatPattern: product.coatPattern || '',
          expiryDate: product.expiryDate || undefined,
          isNearExpiry: product.isNearExpiry || false,
          prescriptionRequired: product.prescriptionRequired || false,
          purchaseLimit: product.purchaseLimit || undefined,
          restrictedRegions: parseJson<string[]>(product.restrictedRegions, []),
          sizeOptions: parseJson<string[]>(product.sizeOptions, []),
          customFields: parseJson<CustomField[]>(product.customFields, []),
          secondHandCondition: product.secondHandCondition || undefined,
          auctionConfig: parseJson<ProductForm['auctionConfig']>(product.auctionConfig, { startingPrice: 0, bidIncrement: 0, endTime: '' }),
          crowdfundingConfig: parseJson<ProductForm['crowdfundingConfig']>(product.crowdfundingConfig, { targetAmount: 0, endTime: '', deliveryTime: '' }),
        })
      })
      .catch(() => {
        if (active) {
          toast.error('获取商品信息失败')
          navigate('/merchant/products')
        }
      })
      .finally(() => { if (active) setFetchLoading(false) })
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId])

  const isLivePet = formData.type === 'live_pet'
  const isAuction = formData.tradeMode === 'auction'
  const isCrowdfunding = formData.tradeMode === 'crowdfunding'
  const needsSizeOptions = useMemo(
    () => ['服装', '鞋子', '项圈', '衣服'].some((keyword) => formData.categoryName?.includes(keyword)),
    [formData.categoryName]
  )

  const validate = () => {
    const nextErrors: typeof errors = {}
    if (!formData.name || !formData.name.trim()) nextErrors.name = '请输入商品名称'
    else if (formData.name.length > 100) nextErrors.name = '商品名称长度不能超过 100 个字符'
    if (!formData.categoryId) nextErrors.categoryId = '请选择商品分类'
    if (formData.price === undefined || formData.price === null) nextErrors.price = '请输入价格'
    else if (formData.price < 0) nextErrors.price = '价格必须大于等于 0'
    if (formData.stock === undefined || formData.stock === null) nextErrors.stock = '请输入库存'
    else if (formData.stock < 0) nextErrors.stock = '库存必须大于等于 0'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleCategoryChange = (id: number) => {
    const category = findCategoryById(categoryOptions, id)
    update('categoryId', id)
    update('categoryName', category?.name || '')
  }

  const handleDeliveryMethodChange = (value: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      deliveryMethods: checked
        ? Array.from(new Set([...prev.deliveryMethods, value]))
        : prev.deliveryMethods.filter((method) => method !== value),
    }))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setIsSubmitting(true)
    try {
      const data = formData
      const submitData: Partial<Product> = {
        name: data.name,
        categoryId: data.categoryId,
        category: data.categoryName,
        petTypeId: data.petTypeId,
        petType: data.petTypeName,
        price: data.price,
        stock: data.stock,
        lowStockThreshold: data.lowStockThreshold,
        type: data.type,
        tradeMode: data.tradeMode,
        deliveryMethods: JSON.stringify(data.deliveryMethods),
      }
      if (data.image) submitData.image = data.image
      if (data.description) submitData.description = data.description
      if (data.type === 'live_pet') {
        if (data.petBreed) submitData.petBreed = data.petBreed
        if (data.petGender) submitData.petGender = data.petGender
        if (data.birthDate) submitData.birthDate = data.birthDate
        if (data.vaccinationRecords) submitData.vaccinationRecords = data.vaccinationRecords
        if (data.dewormingRecords) submitData.dewormingRecords = data.dewormingRecords
        if (data.quarantineCertificate) submitData.quarantineCertificate = data.quarantineCertificate
        if (data.chipNumber) submitData.chipNumber = data.chipNumber
        if (data.parentInfo) submitData.parentInfo = data.parentInfo
        if (data.deliveryMethod) submitData.deliveryMethod = data.deliveryMethod
        submitData.neutered = data.neutered
        if (data.bloodlineGrade) submitData.bloodlineGrade = data.bloodlineGrade
        if (data.appearanceDescription) submitData.appearanceDescription = data.appearanceDescription
        if (data.actualPhotos.length > 0) submitData.actualPhotos = JSON.stringify(data.actualPhotos.filter(Boolean))
        if (data.shortVideoUrl) submitData.shortVideoUrl = data.shortVideoUrl
        if (data.detailedDescription) submitData.detailedDescription = data.detailedDescription
        if (data.weight !== undefined) submitData.weight = data.weight
        if (data.coatColor) submitData.coatColor = data.coatColor
        if (data.coatPattern) submitData.coatPattern = data.coatPattern
      }
      if (data.expiryDate) submitData.expiryDate = data.expiryDate
      submitData.isNearExpiry = data.isNearExpiry
      submitData.prescriptionRequired = data.prescriptionRequired
      if (data.purchaseLimit !== undefined) submitData.purchaseLimit = data.purchaseLimit
      if (data.restrictedRegions.length > 0) submitData.restrictedRegions = JSON.stringify(data.restrictedRegions)
      if (data.sizeOptions.length > 0) submitData.sizeOptions = JSON.stringify(data.sizeOptions)
      if (data.customFields.length > 0) submitData.customFields = JSON.stringify(data.customFields)
      if (data.secondHandCondition) submitData.secondHandCondition = data.secondHandCondition
      if (isAuction) submitData.auctionConfig = JSON.stringify(data.auctionConfig)
      if (isCrowdfunding) submitData.crowdfundingConfig = JSON.stringify(data.crowdfundingConfig)

      if (isEdit && productId) await updateProduct(productId, submitData)
      else await addProduct(submitData as Omit<Product, 'id'>)
      toast.success(isEdit ? '更新成功' : '添加成功')
      navigate('/merchant/products')
    } catch {
      toast.error(isEdit ? '更新失败' : '添加失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="product-edit max-w-[1000px] mx-auto p-6">
      {fetchLoading ? (
        <Card>
          <CardContent className="py-12 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <svg className="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="text-sm text-muted-foreground">加载中...</span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader><CardTitle>{isEdit ? '编辑商品' : '添加商品'}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4 pb-2 border-b">基本信息</h3>
                <div className="space-y-4">
                  <Field label="商品类型" required>
                    <div className="flex gap-2">
                      <Button type="button" variant={formData.type === 'live_pet' ? 'default' : 'outline'} size="sm" onClick={() => update('type', 'live_pet')}>活体宠物商品</Button>
                      <Button type="button" variant={formData.type === 'pet_supplies' ? 'default' : 'outline'} size="sm" onClick={() => update('type', 'pet_supplies')}>宠物周边商品</Button>
                    </div>
                  </Field>
                  <Field label="商品名称" required error={errors.name} hint={`${formData.name?.length || 0}/100`}>
                    <Input value={formData.name} onChange={(e) => update('name', e.target.value)} placeholder="请输入商品名称" maxLength={100} className={errors.name ? 'border-red-500' : ''} />
                  </Field>
                  <Field label="商品分类" required error={errors.categoryId}>
                    <NativeSelect value={formData.categoryId ?? ''} onChange={(e) => handleCategoryChange(Number(e.target.value))}>
                      <option value="" disabled>请选择分类</option>
                      {categoryOptions.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </NativeSelect>
                  </Field>
                  {isLivePet && (
                    <Field label="宠物类型">
                      <NativeSelect value={formData.petTypeId ?? ''} onChange={(e) => {
                        const id = Number(e.target.value)
                        update('petTypeId', id)
                        const found = petTypeOptions.find((item) => item.id === id)
                        update('petTypeName', found?.name || '')
                      }}>
                        <option value="" disabled>请选择宠物类型</option>
                        {petTypeOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </NativeSelect>
                    </Field>
                  )}
                  <Field label="交易模式" required>
                    <NativeSelect value={formData.tradeMode} onChange={(e) => update('tradeMode', e.target.value as ProductForm['tradeMode'])}>
                      {tradeModeOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                    </NativeSelect>
                  </Field>
                  <Field label="交付方式" required>
                    <div className="flex flex-wrap gap-4">
                      {deliveryMethodOptions.map((item) => (
                        <label key={item.value} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={formData.deliveryMethods.includes(item.value)}
                            onChange={(e) => handleDeliveryMethodChange(item.value, e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                          <span className="text-sm">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </Field>
                  <Field label="价格（元）" required error={errors.price}>
                    <Input type="number" min={0} step={0.01} placeholder="请输入价格" value={formData.price}
                      onChange={(e) => update('price', e.target.value === '' ? undefined as any : Number(e.target.value))}
                      className={errors.price ? 'border-red-500' : ''} />
                  </Field>
                  <Field label="库存" required error={errors.stock}>
                    <Input type="number" min={0} step={1} placeholder="请输入库存" value={formData.stock}
                      onChange={(e) => update('stock', e.target.value === '' ? undefined as any : Number(e.target.value))}
                      className={errors.stock ? 'border-red-500' : ''} />
                  </Field>
                  <Field label="库存预警" hint="当库存低于此值时，系统将提醒您及时补货">
                    <Input type="number" min={0} step={1} placeholder="库存低于此值时提醒" value={formData.lowStockThreshold}
                      onChange={(e) => update('lowStockThreshold', Number(e.target.value))} />
                  </Field>
                  <Field label="商品图片">
                    <Input value={formData.image} onChange={(e) => update('image', e.target.value)} placeholder="请输入图片 URL" />
                    {formData.image && <img src={formData.image} alt="预览" className="mt-2 w-[120px] h-[120px] rounded-lg object-cover" />}
                  </Field>
                  <Field label="商品描述" hint={`${formData.description?.length || 0}/500`}>
                    <TextArea value={formData.description} onChange={(e) => update('description', e.target.value)} rows={4} maxLength={500} placeholder="请输入商品描述" />
                  </Field>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4 pb-2 border-b">特殊属性配置</h3>
                <div className="space-y-4">
                  <Field label="保质期截止">
                    <Input type="date" value={formData.expiryDate || ''} onChange={(e) => update('expiryDate', e.target.value || undefined)} />
                  </Field>
                  <div className="flex items-center justify-between">
                    <div><label className="text-sm font-medium leading-none">临期商品</label><div className="text-xs text-muted-foreground">开启后商品将显示临期警告</div></div>
                    <input aria-label="临期商品" type="checkbox" checked={formData.isNearExpiry} onChange={(e) => update('isNearExpiry', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div><label className="text-sm font-medium leading-none">处方商品</label><div className="text-xs text-muted-foreground">开启后需要用户上传处方才能购买</div></div>
                    <input aria-label="处方商品" type="checkbox" checked={formData.prescriptionRequired} onChange={(e) => update('prescriptionRequired', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  </div>
                  <Field label="限购数量">
                    <Input type="number" min={1} placeholder="不限制则留空" value={formData.purchaseLimit ?? ''}
                      onChange={(e) => update('purchaseLimit', e.target.value === '' ? undefined : Number(e.target.value))} />
                  </Field>
                  <Field label="区域限售">
                    <select multiple value={formData.restrictedRegions} onChange={(e) => update('restrictedRegions', Array.from(e.target.selectedOptions, (o) => o.value))}
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {provinceOptions.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>
                  {!isLivePet && (
                    <Field label="二手商品成色">
                      <TextArea value={formData.secondHandCondition || ''} onChange={(e) => update('secondHandCondition', e.target.value)} rows={3} placeholder="请输入二手商品成色描述（如：99 新、95 新等）" />
                    </Field>
                  )}
                  {needsSizeOptions && (
                    <Field label="尺码选项">
                      <div className="space-y-3">
                        <div className="flex gap-2 flex-wrap">
                          {(Object.keys(sizeOptionPresets) as Array<keyof typeof sizeOptionPresets>).map((preset) => (
                            <Button key={preset} type="button" size="sm" variant="outline" onClick={() => update('sizeOptions', [...sizeOptionPresets[preset]])}>
                              {preset === 'clothing' ? '服装尺码' : preset === 'shoes' ? '鞋子尺码' : '项圈尺码'}
                            </Button>
                          ))}
                        </div>
                        {formData.sizeOptions.map((size, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input value={size} onChange={(e) => update('sizeOptions', formData.sizeOptions.map((s, i) => i === index ? e.target.value : s))} placeholder="尺码名称" className="w-[150px]" />
                            <Button type="button" variant="destructive" size="icon" onClick={() => update('sizeOptions', formData.sizeOptions.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        ))}
                        <Button type="button" size="sm" onClick={() => update('sizeOptions', [...formData.sizeOptions, ''])}><Plus className="mr-1 h-4 w-4" />添加尺码</Button>
                      </div>
                    </Field>
                  )}
                  {!isLivePet && (
                    <Field label="定制字段">
                      <div className="space-y-3">
                        {formData.customFields.map((field, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input value={field.label} onChange={(e) => update('customFields', formData.customFields.map((f, i) => i === index ? { ...f, label: e.target.value } : f))} placeholder="字段标签（如：刻字内容）" className="w-[200px]" />
                            <Input value={field.value} onChange={(e) => update('customFields', formData.customFields.map((f, i) => i === index ? { ...f, value: e.target.value } : f))} placeholder="字段值" className="w-[200px]" />
                            <Button type="button" variant="destructive" size="icon" onClick={() => update('customFields', formData.customFields.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        ))}
                        <Button type="button" size="sm" onClick={() => update('customFields', [...formData.customFields, { label: '', value: '' }])}><Plus className="mr-1 h-4 w-4" />添加定制字段</Button>
                      </div>
                    </Field>
                  )}
                </div>
              </div>

              {isAuction && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 pb-2 border-b">拍卖配置</h3>
                  <div className="space-y-4">
                    <Field label="起拍价（元）">
                      <Input type="number" min={0} step={0.01} placeholder="请输入起拍价" value={formData.auctionConfig.startingPrice}
                        onChange={(e) => update('auctionConfig', { ...formData.auctionConfig, startingPrice: Number(e.target.value) })} />
                    </Field>
                    <Field label="加价幅度（元）">
                      <Input type="number" min={0} step={0.01} placeholder="请输入加价幅度" value={formData.auctionConfig.bidIncrement}
                        onChange={(e) => update('auctionConfig', { ...formData.auctionConfig, bidIncrement: Number(e.target.value) })} />
                    </Field>
                    <Field label="截止时间">
                      <Input type="datetime-local" value={formData.auctionConfig.endTime}
                        onChange={(e) => update('auctionConfig', { ...formData.auctionConfig, endTime: e.target.value })} />
                    </Field>
                  </div>
                </div>
              )}

              {isCrowdfunding && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 pb-2 border-b">众筹配置</h3>
                  <div className="space-y-4">
                    <Field label="目标金额（元）">
                      <Input type="number" min={0} step={0.01} placeholder="请输入目标金额" value={formData.crowdfundingConfig.targetAmount}
                        onChange={(e) => update('crowdfundingConfig', { ...formData.crowdfundingConfig, targetAmount: Number(e.target.value) })} />
                    </Field>
                    <Field label="众筹截止时间">
                      <Input type="datetime-local" value={formData.crowdfundingConfig.endTime}
                        onChange={(e) => update('crowdfundingConfig', { ...formData.crowdfundingConfig, endTime: e.target.value })} />
                    </Field>
                    <Field label="承诺发货时间">
                      <Input type="date" value={formData.crowdfundingConfig.deliveryTime}
                        onChange={(e) => update('crowdfundingConfig', { ...formData.crowdfundingConfig, deliveryTime: e.target.value })} />
                    </Field>
                  </div>
                </div>
              )}

              {isLivePet && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 pb-2 border-b">活体宠物信息</h3>
                  <div className="space-y-4">
                    <Field label="宠物品种"><Input value={formData.petBreed} onChange={(e) => update('petBreed', e.target.value)} placeholder="请输入宠物品种" /></Field>
                    <Field label="性别">
                      <NativeSelect value={formData.petGender} onChange={(e) => update('petGender', e.target.value as ProductForm['petGender'])}>
                        <option value="" disabled>请选择性别</option>
                        <option value="male">公</option>
                        <option value="female">母</option>
                      </NativeSelect>
                    </Field>
                    <Field label="出生日期"><Input type="date" value={formData.birthDate} onChange={(e) => update('birthDate', e.target.value)} /></Field>
                    <Field label="体重 (kg)"><Input type="number" min={0} step={0.01} placeholder="请输入体重" value={formData.weight ?? ''} onChange={(e) => update('weight', e.target.value === '' ? undefined : Number(e.target.value))} /></Field>
                    <Field label="毛色"><Input value={formData.coatColor} onChange={(e) => update('coatColor', e.target.value)} placeholder="请输入毛色" /></Field>
                    <Field label="花纹"><Input value={formData.coatPattern} onChange={(e) => update('coatPattern', e.target.value)} placeholder="请输入花纹" /></Field>
                    <Field label="品相描述"><TextArea value={formData.appearanceDescription} onChange={(e) => update('appearanceDescription', e.target.value)} rows={3} placeholder="请输入品相描述" /></Field>
                    <Field label="血统等级"><Input value={formData.bloodlineGrade} onChange={(e) => update('bloodlineGrade', e.target.value)} placeholder="请输入血统等级" /></Field>
                    <Field label="父母信息"><TextArea value={formData.parentInfo} onChange={(e) => update('parentInfo', e.target.value)} rows={3} placeholder="请输入父母信息" /></Field>
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium leading-none">是否绝育</label>
                      <input aria-label="是否绝育" type="checkbox" checked={formData.neutered} onChange={(e) => update('neutered', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                    </div>
                    <Field label="疫苗记录"><TextArea value={formData.vaccinationRecords} onChange={(e) => update('vaccinationRecords', e.target.value)} rows={3} placeholder="请输入疫苗记录" /></Field>
                    <Field label="驱虫记录"><TextArea value={formData.dewormingRecords} onChange={(e) => update('dewormingRecords', e.target.value)} rows={3} placeholder="请输入驱虫记录" /></Field>
                    <Field label="检疫证明"><Input value={formData.quarantineCertificate} onChange={(e) => update('quarantineCertificate', e.target.value)} placeholder="请输入检疫证明编号或 URL" /></Field>
                    <Field label="芯片编号"><Input value={formData.chipNumber} onChange={(e) => update('chipNumber', e.target.value)} placeholder="请输入芯片编号" /></Field>
                    <Field label="实拍图">
                      <div className="space-y-2">
                        {formData.actualPhotos.map((photo, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input value={photo} onChange={(e) => update('actualPhotos', formData.actualPhotos.map((p, i) => i === index ? e.target.value : p))} placeholder="请输入图片 URL" className="flex-1" />
                            <Button type="button" variant="destructive" size="icon" onClick={() => update('actualPhotos', formData.actualPhotos.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        ))}
                        <Button type="button" size="sm" onClick={() => update('actualPhotos', [...formData.actualPhotos, ''])}><Plus className="mr-1 h-4 w-4" />添加图片</Button>
                      </div>
                    </Field>
                    <Field label="短视频 URL"><Input value={formData.shortVideoUrl} onChange={(e) => update('shortVideoUrl', e.target.value)} placeholder="请输入短视频 URL" /></Field>
                    <Field label="详细介绍文本"><TextArea value={formData.detailedDescription} onChange={(e) => update('detailedDescription', e.target.value)} rows={6} placeholder="请输入详细介绍文本" /></Field>
                    <Field label="交付方式">
                      <NativeSelect value={formData.deliveryMethod} onChange={(e) => update('deliveryMethod', e.target.value as ProductForm['deliveryMethod'])}>
                        <option value="" disabled>请选择交付方式</option>
                        <option value="logistics">物流配送</option>
                        <option value="pickup">到店自提</option>
                      </NativeSelect>
                    </Field>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button type="submit" loading={isSubmitting}>{isEdit ? '保存' : '添加'}</Button>
                <Button type="button" variant="outline" onClick={() => navigate('/merchant/products')}>取消</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
