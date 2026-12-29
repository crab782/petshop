// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/product-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { computed, onMounted, ref, watch } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Trash2, Upload } from '@/migration/compat/icons'
import { addProduct, updateProduct, getProductById, type Product, getCategories, getPetTypes } from '@/api/merchant'
import { createAsync } from '@/migration/compat/useAsync'
import { createForm } from '@/migration/compat/hooks'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const productId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!productId.value)
const pageTitle = computed(() => isEdit.value ? '编辑商品' : '添加商品')

const initialFormData = {
  name: '',
  categoryId: undefined as number | undefined,
  categoryPath: [] as number[],
  categoryName: '',
  petTypeId: undefined as number | undefined,
  petTypeName: '',
  price: 0,
  stock: 0,
  lowStockThreshold: 10,
  image: '',
  description: '',
  type: 'pet_supplies' as 'live_pet' | 'pet_supplies',
  tradeMode: 'retail' as 'retail' | 'wholesale' | 'auction' | 'crowdfunding',
  deliveryMethods: [] as string[],
  
  petBreed: '',
  petGender: '' as 'male' | 'female' | '',
  birthDate: '',
  vaccinationRecords: '',
  dewormingRecords: '',
  quarantineCertificate: '',
  chipNumber: '',
  parentInfo: '',
  deliveryMethod: '' as 'logistics' | 'pickup' | '',
  neutered: false,
  bloodlineGrade: '',
  appearanceDescription: '',
  actualPhotos: [] as string[],
  shortVideoUrl: '',
  detailedDescription: '',
  weight: undefined as number | undefined,
  coatColor: '',
  coatPattern: '',
  
  expiryDate: '' as string | undefined,
  isNearExpiry: false,
  prescriptionRequired: false,
  purchaseLimit: undefined as number | undefined,
  restrictedRegions: [] as string[],
  sizeOptions: [] as string[],
  customFields: [] as { label: string; value: string }[],
  secondHandCondition: '' as string | undefined,
  
  auctionConfig: {
    startingPrice: 0,
    bidIncrement: 0,
    endTime: ''
  },
  
  crowdfundingConfig: {
    targetAmount: 0,
    endTime: '',
    deliveryTime: ''
  }
}

const {
  formData,
  errors,
  isSubmitting,
  validate,
  handleSubmit,
  reset
} = createForm(initialFormData)

const {
  loading: fetchLoading,
  execute: fetchProduct
} = createAsync(async (id: number) => {
  const res = await getProductById(id)
  return res
})

const categoryOptions = ref<any[]>([])
const petTypeOptions = ref<any[]>([])

const tradeModeOptions = [
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' }
]

const deliveryMethodOptions = [
  { label: '物流配送', value: 'logistics' },
  { label: '到店自提', value: 'pickup' },
  { label: '同城配送', value: 'local_delivery' }
]

const sizeOptionPresets = {
  clothing: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
  shoes: ['33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
  collar: ['XS', 'S', 'M', 'L', 'XL']
}

const provinceOptions = [
  { label: '北京市', value: '110000' },
  { label: '天津市', value: '120000' },
  { label: '上海市', value: '310000' },
  { label: '重庆市', value: '500000' },
  { label: '河北省', value: '130000' },
  { label: '山西省', value: '140000' },
  { label: '辽宁省', value: '210000' },
  { label: '吉林省', value: '220000' },
  { label: '黑龙江省', value: '230000' },
  { label: '江苏省', value: '320000' },
  { label: '浙江省', value: '330000' },
  { label: '安徽省', value: '340000' },
  { label: '福建省', value: '350000' },
  { label: '江西省', value: '360000' },
  { label: '山东省', value: '370000' },
  { label: '河南省', value: '410000' },
  { label: '湖北省', value: '420000' },
  { label: '湖南省', value: '430000' },
  { label: '广东省', value: '440000' },
  { label: '海南省', value: '460000' },
  { label: '四川省', value: '510000' },
  { label: '贵州省', value: '520000' },
  { label: '云南省', value: '530000' },
  { label: '陕西省', value: '610000' },
  { label: '甘肃省', value: '620000' },
  { label: '青海省', value: '630000' },
  { label: '广西壮族自治区', value: '450000' },
  { label: '西藏自治区', value: '540000' },
  { label: '宁夏回族自治区', value: '640000' },
  { label: '新疆维吾尔自治区', value: '650000' }
]

const isLivePet = computed(() => formData.type === 'live_pet')
const isAuction = computed(() => formData.tradeMode === 'auction')
const isCrowdfunding = computed(() => formData.tradeMode === 'crowdfunding')
const isSecondHand = computed(() => !!formData.secondHandCondition)
const needsSizeOptions = computed(() => {
  const categoryKeywords = ['服装', '鞋子', '项圈', '衣服']
  return categoryKeywords.some(keyword => formData.categoryName?.includes(keyword))
})

const validationRules = {
  name: (value: string) => {
    if (!value || !value.trim()) return '请输入商品名称'
    if (value.length > 100) return '商品名称长度不能超过 100 个字符'
    return null
  },
  categoryId: (value: number | undefined) => {
    if (!value) return '请选择商品分类'
    return null
  },
  price: (value: number) => {
    if (value === undefined || value === null) return '请输入价格'
    if (value < 0) return '价格必须大于等于 0'
    return null
  },
  stock: (value: number) => {
    if (value === undefined || value === null) return '请输入库存'
    if (value < 0) return '库存必须大于等于 0'
    return null
  }
}

const loadCategories = async () => {
  const res = await getCategories()
  categoryOptions.value = res || []
}

const loadPetTypes = async () => {
  const res = await getPetTypes()
  petTypeOptions.value = res || []
}

const loadProductData = async () => {
  if (!productId.value) return

  const product = await fetchProduct(productId.value)
  if (product) {
    const auctionConfigObj = product.auctionConfig ? JSON.parse(product.auctionConfig) : null
    const crowdfundingConfigObj = product.crowdfundingConfig ? JSON.parse(product.crowdfundingConfig) : null
    const sizeOptionsArr = product.sizeOptions ? JSON.parse(product.sizeOptions) : []
    const customFieldsArr = product.customFields ? JSON.parse(product.customFields) : []
    const restrictedRegionsArr = product.restrictedRegions ? JSON.parse(product.restrictedRegions) : []

    reset({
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
      deliveryMethods: product.deliveryMethods ? JSON.parse(product.deliveryMethods) : [],
      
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
      actualPhotos: product.actualPhotos ? JSON.parse(product.actualPhotos) : [],
      shortVideoUrl: product.shortVideoUrl || '',
      detailedDescription: product.detailedDescription || '',
      weight: product.weight,
      coatColor: product.coatColor || '',
      coatPattern: product.coatPattern || '',
      
      expiryDate: product.expiryDate || undefined,
      isNearExpiry: product.isNearExpiry || false,
      prescriptionRequired: product.prescriptionRequired || false,
      purchaseLimit: product.purchaseLimit || undefined,
      restrictedRegions: restrictedRegionsArr,
      sizeOptions: sizeOptionsArr,
      customFields: customFieldsArr,
      secondHandCondition: product.secondHandCondition || undefined,
      
      auctionConfig: auctionConfigObj || {
        startingPrice: 0,
        bidIncrement: 0,
        endTime: ''
      },
      
      crowdfundingConfig: crowdfundingConfigObj || {
        targetAmount: 0,
        endTime: '',
        deliveryTime: ''
      }
    })
  } else {
    toast.error('获取商品信息失败')
    router.push('/merchant/products')
  }
}

const handleCategoryChange = (categoryId: number) => {
  const category = findCategoryById(categoryOptions.value, categoryId)
  if (category) {
    formData.categoryName = category.name
  }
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

const addActualPhoto = () => {
  formData.actualPhotos.push('')
}

const removeActualPhoto = (index: number) => {
  formData.actualPhotos.splice(index, 1)
}

const addSizeOption = () => {
  formData.sizeOptions.push('')
}

const removeSizeOption = (index: number) => {
  formData.sizeOptions.splice(index, 1)
}

const addCustomField = () => {
  formData.customFields.push({ label: '', value: '' })
}

const removeCustomField = (index: number) => {
  formData.customFields.splice(index, 1)
}

const applySizePreset = (preset: keyof typeof sizeOptionPresets) => {
  formData.sizeOptions = [...sizeOptionPresets[preset]]
}

const handleDeliveryMethodChange = (value: string, event: Event) => {
  const target = event.target as HTMLInputElement
  const methods = formData.deliveryMethods
  if (target.checked) {
    if (!methods.includes(value)) {
      methods.push(value)
    }
  } else {
    const index = methods.indexOf(value)
    if (index > -1) {
      methods.splice(index, 1)
    }
  }
  formData.deliveryMethods = [...methods]
}

const onSubmit = async (data: typeof formData) => {
  if (!validate(validationRules)) {
    return
  }

  try {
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
      deliveryMethods: JSON.stringify(data.deliveryMethods)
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
      if (data.neutered !== undefined) submitData.neutered = data.neutered
      if (data.bloodlineGrade) submitData.bloodlineGrade = data.bloodlineGrade
      if (data.appearanceDescription) submitData.appearanceDescription = data.appearanceDescription
      if (data.actualPhotos && data.actualPhotos.length > 0) submitData.actualPhotos = JSON.stringify(data.actualPhotos.filter(url => url))
      if (data.shortVideoUrl) submitData.shortVideoUrl = data.shortVideoUrl
      if (data.detailedDescription) submitData.detailedDescription = data.detailedDescription
      if (data.weight !== undefined) submitData.weight = data.weight
      if (data.coatColor) submitData.coatColor = data.coatColor
      if (data.coatPattern) submitData.coatPattern = data.coatPattern
    }

    if (data.expiryDate) submitData.expiryDate = data.expiryDate
    if (data.isNearExpiry !== undefined) submitData.isNearExpiry = data.isNearExpiry
    if (data.prescriptionRequired !== undefined) submitData.prescriptionRequired = data.prescriptionRequired
    if (data.purchaseLimit !== undefined) submitData.purchaseLimit = data.purchaseLimit
    if (data.restrictedRegions && data.restrictedRegions.length > 0) submitData.restrictedRegions = JSON.stringify(data.restrictedRegions)
    if (data.sizeOptions && data.sizeOptions.length > 0) submitData.sizeOptions = JSON.stringify(data.sizeOptions)
    if (data.customFields && data.customFields.length > 0) submitData.customFields = JSON.stringify(data.customFields)
    if (data.secondHandCondition) submitData.secondHandCondition = data.secondHandCondition

    if (isAuction.value) {
      submitData.auctionConfig = JSON.stringify(data.auctionConfig)
    }

    if (isCrowdfunding.value) {
      submitData.crowdfundingConfig = JSON.stringify(data.crowdfundingConfig)
    }

    if (isEdit.value && productId.value) {
      await updateProduct(productId.value, submitData)
      toast.success('更新成功')
    } else {
      await addProduct(submitData as Omit<Product, 'id'>)
      toast.success('添加成功')
    }

    router.push('/merchant/products')
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleCancel = () => {
  router.push('/merchant/products')
}

onMounted(async () => {
  await Promise.all([loadCategories(), loadPetTypes()])
  if (isEdit.value) {
    loadProductData()
  }
})

    return { __jsx: () => (
<div className={"vs-3v54pu product-edit max-w-[1000px] mx-auto p-6"}><ElCompat __tag="Card"><ElCompat __tag="CardContent"><div className={"flex flex-col items-center gap-2"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></ElCompat></ElCompat>
null</div>
    ) }
  })
  return __vm.__jsx()
}
