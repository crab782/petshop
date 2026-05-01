<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Trash2, Upload } from 'lucide-vue-next'
import { addProduct, updateProduct, getProductById, type Product, getCategories, getPetTypes } from '@/api/merchant'
import { useAsync } from '@/composables/useAsync'
import { useForm } from '@/composables/useForm'

const route = useRoute()
const router = useRouter()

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
} = useForm(initialFormData)

const {
  loading: fetchLoading,
  execute: fetchProduct
} = useAsync(async (id: number) => {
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
</script>

<template>
  <div class="product-edit max-w-[1000px] mx-auto p-6">
    <Card v-if="fetchLoading">
      <CardContent class="py-12 flex items-center justify-center">
        <div class="flex flex-col items-center gap-2">
          <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span class="text-sm text-muted-foreground">加载中...</span>
        </div>
      </CardContent>
    </Card>

    <Card v-else>
      <CardHeader>
        <CardTitle>{{ pageTitle }}</CardTitle>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleSubmit(onSubmit)" class="space-y-6">
          <div>
            <h3 class="text-lg font-semibold mb-4 pb-2 border-b">基本信息</h3>
            <div class="space-y-4">
              <div class="space-y-2">
                <label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  商品类型 <span class="text-red-500">*</span>
                </label>
                <div class="flex gap-2">
                  <Button
                    type="button"
                    :variant="formData.type === 'live_pet' ? 'default' : 'outline'"
                    size="sm"
                    @click="formData.type = 'live_pet'"
                  >
                    活体宠物商品
                  </Button>
                  <Button
                    type="button"
                    :variant="formData.type === 'pet_supplies' ? 'default' : 'outline'"
                    size="sm"
                    @click="formData.type = 'pet_supplies'"
                  >
                    宠物周边商品
                  </Button>
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">
                  商品名称 <span class="text-red-500">*</span>
                </label>
                <Input
                  v-model="formData.name"
                  placeholder="请输入商品名称"
                  maxlength="100"
                  :class="errors.name ? 'border-red-500' : ''"
                />
                <div v-if="errors.name" class="text-xs text-red-500">{{ errors.name }}</div>
                <div class="text-xs text-muted-foreground">{{ formData.name?.length || 0 }}/100</div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">
                  商品分类 <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="formData.categoryId"
                  @change="handleCategoryChange(Number(formData.categoryId))"
                  class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="" disabled>请选择分类</option>
                  <option v-for="cat in categoryOptions" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                </select>
                <div v-if="errors.categoryId" class="text-xs text-red-500">{{ errors.categoryId }}</div>
              </div>

              <div v-if="isLivePet" class="space-y-2">
                <label class="text-sm font-medium leading-none">宠物类型</label>
                <select
                  v-model="formData.petTypeId"
                  class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="" disabled>请选择宠物类型</option>
                  <option v-for="item in petTypeOptions" :key="item.id" :value="item.id">{{ item.name }}</option>
                </select>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">交易模式 <span class="text-red-500">*</span></label>
                <select
                  v-model="formData.tradeMode"
                  class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option v-for="item in tradeModeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">交付方式 <span class="text-red-500">*</span></label>
                <div class="flex flex-wrap gap-4">
                  <label v-for="item in deliveryMethodOptions" :key="item.value" class="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="formData.deliveryMethods.includes(item.value)"
                      @change="handleDeliveryMethodChange(item.value, $event)"
                      class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span class="text-sm">{{ item.label }}</span>
                  </label>
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">价格（元）<span class="text-red-500">*</span></label>
                <Input
                  v-model.number="formData.price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="请输入价格"
                  :class="errors.price ? 'border-red-500' : ''"
                />
                <div v-if="errors.price" class="text-xs text-red-500">{{ errors.price }}</div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">库存 <span class="text-red-500">*</span></label>
                <Input
                  v-model.number="formData.stock"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="请输入库存"
                  :class="errors.stock ? 'border-red-500' : ''"
                />
                <div v-if="errors.stock" class="text-xs text-red-500">{{ errors.stock }}</div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">库存预警</label>
                <Input
                  v-model.number="formData.lowStockThreshold"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="库存低于此值时提醒"
                />
                <div class="text-xs text-muted-foreground">当库存低于此值时，系统将提醒您及时补货</div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">商品图片</label>
                <Input v-model="formData.image" placeholder="请输入图片 URL" />
                <div v-if="formData.image" class="mt-2">
                  <img :src="formData.image" alt="预览" class="w-[120px] h-[120px] rounded-lg object-cover" />
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">商品描述</label>
                <textarea
                  v-model="formData.description"
                  rows="4"
                  maxlength="500"
                  placeholder="请输入商品描述"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                ></textarea>
                <div class="text-xs text-muted-foreground">{{ formData.description?.length || 0 }}/500</div>
              </div>
            </div>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-4 pb-2 border-b">特殊属性配置</h3>
            <div class="space-y-4">
              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">保质期截止</label>
                <Input v-model="formData.expiryDate" type="date" />
              </div>

              <div class="flex items-center justify-between">
                <div>
                  <label class="text-sm font-medium leading-none">临期商品</label>
                  <div class="text-xs text-muted-foreground">开启后商品将显示临期警告</div>
                </div>
                <input
                  type="checkbox"
                  v-model="formData.isNearExpiry"
                  class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>

              <div class="flex items-center justify-between">
                <div>
                  <label class="text-sm font-medium leading-none">处方商品</label>
                  <div class="text-xs text-muted-foreground">开启后需要用户上传处方才能购买</div>
                </div>
                <input
                  type="checkbox"
                  v-model="formData.prescriptionRequired"
                  class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">限购数量</label>
                <Input
                  v-model.number="formData.purchaseLimit"
                  type="number"
                  min="1"
                  placeholder="不限制则留空"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">区域限售</label>
                <select
                  v-model="formData.restrictedRegions"
                  multiple
                  class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option v-for="province in provinceOptions" :key="province.value" :value="province.value">
                    {{ province.label }}
                  </option>
                </select>
              </div>

              <div v-if="!isLivePet" class="space-y-2">
                <label class="text-sm font-medium leading-none">二手商品成色</label>
                <textarea
                  v-model="formData.secondHandCondition"
                  rows="3"
                  placeholder="请输入二手商品成色描述（如：99 新、95 新等）"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ></textarea>
              </div>

              <div v-if="needsSizeOptions" class="space-y-2">
                <label class="text-sm font-medium leading-none">尺码选项</label>
                <div class="space-y-3">
                  <div class="flex gap-2 flex-wrap">
                    <Button type="button" size="sm" variant="outline" @click="applySizePreset('clothing')">服装尺码</Button>
                    <Button type="button" size="sm" variant="outline" @click="applySizePreset('shoes')">鞋子尺码</Button>
                    <Button type="button" size="sm" variant="outline" @click="applySizePreset('collar')">项圈尺码</Button>
                  </div>
                  <div class="space-y-2">
                    <div v-for="(size, index) in formData.sizeOptions" :key="index" class="flex items-center gap-2">
                      <Input v-model="formData.sizeOptions[index]" placeholder="尺码名称" class="w-[150px]" />
                      <Button type="button" variant="destructive" size="icon" @click="removeSizeOption(index)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button type="button" size="sm" @click="addSizeOption">
                    <Plus class="mr-1 h-4 w-4" /> 添加尺码
                  </Button>
                </div>
              </div>

              <div v-if="!isLivePet" class="space-y-2">
                <label class="text-sm font-medium leading-none">定制字段</label>
                <div class="space-y-3">
                  <div class="space-y-2">
                    <div v-for="(field, index) in formData.customFields" :key="index" class="flex items-center gap-2">
                      <Input v-model="field.label" placeholder="字段标签（如：刻字内容）" class="w-[200px]" />
                      <Input v-model="field.value" placeholder="字段值" class="w-[200px]" />
                      <Button type="button" variant="destructive" size="icon" @click="removeCustomField(index)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button type="button" size="sm" @click="addCustomField">
                    <Plus class="mr-1 h-4 w-4" /> 添加定制字段
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="isAuction">
            <h3 class="text-lg font-semibold mb-4 pb-2 border-b">拍卖配置</h3>
            <div class="space-y-4">
              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">起拍价（元）</label>
                <Input
                  v-model.number="formData.auctionConfig.startingPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="请输入起拍价"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">加价幅度（元）</label>
                <Input
                  v-model.number="formData.auctionConfig.bidIncrement"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="请输入加价幅度"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">截止时间</label>
                <Input v-model="formData.auctionConfig.endTime" type="datetime-local" />
              </div>
            </div>
          </div>

          <div v-if="isCrowdfunding">
            <h3 class="text-lg font-semibold mb-4 pb-2 border-b">众筹配置</h3>
            <div class="space-y-4">
              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">目标金额（元）</label>
                <Input
                  v-model.number="formData.crowdfundingConfig.targetAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="请输入目标金额"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">众筹截止时间</label>
                <Input v-model="formData.crowdfundingConfig.endTime" type="datetime-local" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">承诺发货时间</label>
                <Input v-model="formData.crowdfundingConfig.deliveryTime" type="date" />
              </div>
            </div>
          </div>

          <div v-if="isLivePet">
            <h3 class="text-lg font-semibold mb-4 pb-2 border-b">活体宠物信息</h3>
            <div class="space-y-4">
              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">宠物品种</label>
                <Input v-model="formData.petBreed" placeholder="请输入宠物品种" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">性别</label>
                <select
                  v-model="formData.petGender"
                  class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="" disabled>请选择性别</option>
                  <option value="male">公</option>
                  <option value="female">母</option>
                </select>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">出生日期</label>
                <Input v-model="formData.birthDate" type="date" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">体重 (kg)</label>
                <Input
                  v-model.number="formData.weight"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="请输入体重"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">毛色</label>
                <Input v-model="formData.coatColor" placeholder="请输入毛色" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">花纹</label>
                <Input v-model="formData.coatPattern" placeholder="请输入花纹" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">品相描述</label>
                <textarea
                  v-model="formData.appearanceDescription"
                  rows="3"
                  placeholder="请输入品相描述"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ></textarea>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">血统等级</label>
                <Input v-model="formData.bloodlineGrade" placeholder="请输入血统等级" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">父母信息</label>
                <textarea
                  v-model="formData.parentInfo"
                  rows="3"
                  placeholder="请输入父母信息"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ></textarea>
              </div>

              <div class="flex items-center justify-between">
                <label class="text-sm font-medium leading-none">是否绝育</label>
                <input
                  type="checkbox"
                  v-model="formData.neutered"
                  class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">疫苗记录</label>
                <textarea
                  v-model="formData.vaccinationRecords"
                  rows="3"
                  placeholder="请输入疫苗记录"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ></textarea>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">驱虫记录</label>
                <textarea
                  v-model="formData.dewormingRecords"
                  rows="3"
                  placeholder="请输入驱虫记录"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ></textarea>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">检疫证明</label>
                <Input v-model="formData.quarantineCertificate" placeholder="请输入检疫证明编号或 URL" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">芯片编号</label>
                <Input v-model="formData.chipNumber" placeholder="请输入芯片编号" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">实拍图</label>
                <div class="space-y-2">
                  <div v-for="(photo, index) in formData.actualPhotos" :key="index" class="flex items-center gap-2">
                    <Input v-model="formData.actualPhotos[index]" placeholder="请输入图片 URL" class="flex-1" />
                    <Button type="button" variant="destructive" size="icon" @click="removeActualPhoto(index)">
                      <Trash2 class="h-4 w-4" />
                    </Button>
                  </div>
                  <Button type="button" size="sm" @click="addActualPhoto">
                    <Plus class="mr-1 h-4 w-4" /> 添加图片
                  </Button>
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">短视频 URL</label>
                <Input v-model="formData.shortVideoUrl" placeholder="请输入短视频 URL" />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">详细介绍文本</label>
                <textarea
                  v-model="formData.detailedDescription"
                  rows="6"
                  placeholder="请输入详细介绍文本"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ></textarea>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium leading-none">交付方式</label>
                <select
                  v-model="formData.deliveryMethod"
                  class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="" disabled>请选择交付方式</option>
                  <option value="logistics">物流配送</option>
                  <option value="pickup">到店自提</option>
                </select>
              </div>
            </div>
          </div>

          <div class="flex gap-2 pt-4">
            <Button type="submit" :loading="isSubmitting">
              {{ isEdit ? '保存' : '添加' }}
            </Button>
            <Button type="button" variant="outline" @click="handleCancel">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>


