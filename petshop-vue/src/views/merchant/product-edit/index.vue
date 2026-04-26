<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Delete, Upload } from '@element-plus/icons-vue'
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
const categoryCascaderProps = {
  value: 'id',
  label: 'name',
  children: 'children',
  checkStrictly: false,
  emitPath: false
}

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
  // request.ts拦截器已解包，res直接是数据数组
  categoryOptions.value = res || []
}

const loadPetTypes = async () => {
  const res = await getPetTypes()
  // request.ts拦截器已解包，res直接是数据数组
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
    ElMessage.error('获取商品信息失败')
    router.push('/merchant/products')
  }
}

const handleCategoryChange = (value: any) => {
  const category = findCategoryById(categoryOptions.value, value)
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
      ElMessage.success('更新成功')
    } else {
      await addProduct(submitData as Omit<Product, 'id'>)
      ElMessage.success('添加成功')
    }

    router.push('/merchant/products')
  } catch (error) {
    ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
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
  <div class="product-edit">
    <el-card v-loading="fetchLoading">
      <template #header>
        <div class="header">
          <h2>{{ pageTitle }}</h2>
        </div>
      </template>

      <el-form
        :model="formData"
        label-width="140px"
        class="product-form"
      >
        <el-divider content-position="left">基本信息</el-divider>

        <el-form-item label="商品类型" required>
          <el-radio-group v-model="formData.type">
            <el-radio-button value="live_pet">活体宠物商品</el-radio-button>
            <el-radio-button value="pet_supplies">宠物周边商品</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="商品名称" required>
          <el-input
            v-model="formData.name"
            placeholder="请输入商品名称"
            maxlength="100"
            show-word-limit
            :class="{ 'is-error': errors.name }"
          />
          <div v-if="errors.name" class="error-message">{{ errors.name }}</div>
        </el-form-item>

        <el-form-item label="商品分类" required>
          <el-cascader
            v-model="formData.categoryId"
            :options="categoryOptions"
            :props="categoryCascaderProps"
            placeholder="请选择分类"
            style="width: 100%"
            clearable
            @change="handleCategoryChange"
            :class="{ 'is-error': errors.categoryId }"
          />
          <div v-if="errors.categoryId" class="error-message">{{ errors.categoryId }}</div>
        </el-form-item>

        <el-form-item label="宠物类型" v-if="isLivePet">
          <el-select v-model="formData.petTypeId" placeholder="请选择宠物类型" style="width: 100%" clearable>
            <el-option
              v-for="item in petTypeOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="交易模式" required>
          <el-select v-model="formData.tradeMode" placeholder="请选择交易模式" style="width: 100%">
            <el-option
              v-for="item in tradeModeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="交付方式" required>
          <el-checkbox-group v-model="formData.deliveryMethods">
            <el-checkbox
              v-for="item in deliveryMethodOptions"
              :key="item.value"
              :label="item.value"
            >
              {{ item.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="价格（元）" required>
          <el-input-number
            v-model="formData.price"
            :min="0"
            :precision="2"
            placeholder="请输入价格"
            style="width: 100%"
          />
          <div v-if="errors.price" class="error-message">{{ errors.price }}</div>
        </el-form-item>

        <el-form-item label="库存" required>
          <el-input-number
            v-model="formData.stock"
            :min="0"
            :precision="0"
            placeholder="请输入库存"
            style="width: 100%"
          />
          <div v-if="errors.stock" class="error-message">{{ errors.stock }}</div>
        </el-form-item>

        <el-form-item label="库存预警">
          <el-input-number
            v-model="formData.lowStockThreshold"
            :min="0"
            :precision="0"
            placeholder="库存低于此值时提醒"
            style="width: 100%"
          />
          <div class="form-tip">当库存低于此值时，系统将提醒您及时补货</div>
        </el-form-item>

        <el-form-item label="商品图片">
          <el-input v-model="formData.image" placeholder="请输入图片 URL" />
          <div v-if="formData.image" class="image-preview">
            <el-image
              :src="formData.image"
              fit="cover"
              style="width: 120px; height: 120px; border-radius: 8px;"
            />
          </div>
        </el-form-item>

        <el-form-item label="商品描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-divider content-position="left">特殊属性配置</el-divider>

        <el-form-item label="保质期截止">
          <el-date-picker
            v-model="formData.expiryDate"
            type="date"
            placeholder="请选择保质期截止日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="临期商品">
          <el-switch v-model="formData.isNearExpiry" />
          <div class="form-tip">开启后商品将显示临期警告</div>
        </el-form-item>

        <el-form-item label="处方商品">
          <el-switch v-model="formData.prescriptionRequired" />
          <div class="form-tip">开启后需要用户上传处方才能购买</div>
        </el-form-item>

        <el-form-item label="限购数量">
          <el-input-number
            v-model="formData.purchaseLimit"
            :min="1"
            :precision="0"
            placeholder="不限制则留空"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="区域限售">
          <el-select
            v-model="formData.restrictedRegions"
            multiple
            collapse-tags
            collapse-tags-tooltip
            placeholder="请选择限售省份"
            style="width: 100%"
          >
            <el-option
              v-for="province in provinceOptions"
              :key="province.value"
              :label="province.label"
              :value="province.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="二手商品成色" v-if="!isLivePet">
          <el-input
            v-model="formData.secondHandCondition"
            type="textarea"
            :rows="3"
            placeholder="请输入二手商品成色描述（如：99 新、95 新等）"
          />
        </el-form-item>

        <el-form-item label="尺码选项" v-if="needsSizeOptions">
          <div class="size-options-editor">
            <div class="preset-buttons">
              <el-button size="small" @click="applySizePreset('clothing')">服装尺码</el-button>
              <el-button size="small" @click="applySizePreset('shoes')">鞋子尺码</el-button>
              <el-button size="small" @click="applySizePreset('collar')">项圈尺码</el-button>
            </div>
            <div class="size-list">
              <div v-for="(size, index) in formData.sizeOptions" :key="index" class="size-item">
                <el-input v-model="formData.sizeOptions[index]" placeholder="尺码名称" style="width: 150px" />
                <el-button type="danger" :icon="Delete" circle @click="removeSizeOption(index)" />
              </div>
              <el-button type="primary" :icon="Plus" @click="addSizeOption">添加尺码</el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="定制字段" v-if="!isLivePet">
          <div class="custom-fields-editor">
            <div class="custom-field-list">
              <div v-for="(field, index) in formData.customFields" :key="index" class="custom-field-item">
                <el-input v-model="field.label" placeholder="字段标签（如：刻字内容）" style="width: 200px" />
                <el-input v-model="field.value" placeholder="字段值" style="width: 200px" />
                <el-button type="danger" :icon="Delete" circle @click="removeCustomField(index)" />
              </div>
            </div>
            <el-button type="primary" :icon="Plus" @click="addCustomField">添加定制字段</el-button>
          </div>
        </el-form-item>

        <template v-if="isAuction">
          <el-divider content-position="left">拍卖配置</el-divider>

          <el-form-item label="起拍价（元）">
            <el-input-number
              v-model="formData.auctionConfig.startingPrice"
              :min="0"
              :precision="2"
              placeholder="请输入起拍价"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="加价幅度（元）">
            <el-input-number
              v-model="formData.auctionConfig.bidIncrement"
              :min="0"
              :precision="2"
              placeholder="请输入加价幅度"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="截止时间">
            <el-date-picker
              v-model="formData.auctionConfig.endTime"
              type="datetime"
              placeholder="请选择拍卖截止时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </template>

        <template v-if="isCrowdfunding">
          <el-divider content-position="left">众筹配置</el-divider>

          <el-form-item label="目标金额（元）">
            <el-input-number
              v-model="formData.crowdfundingConfig.targetAmount"
              :min="0"
              :precision="2"
              placeholder="请输入目标金额"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="众筹截止时间">
            <el-date-picker
              v-model="formData.crowdfundingConfig.endTime"
              type="datetime"
              placeholder="请选择众筹截止时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>

          <el-form-item label="承诺发货时间">
            <el-date-picker
              v-model="formData.crowdfundingConfig.deliveryTime"
              type="date"
              placeholder="请选择承诺发货时间"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </template>

        <template v-if="isLivePet">
          <el-divider content-position="left">活体宠物信息</el-divider>

          <el-form-item label="宠物品种">
            <el-input v-model="formData.petBreed" placeholder="请输入宠物品种" />
          </el-form-item>

          <el-form-item label="性别">
            <el-select v-model="formData.petGender" placeholder="请选择性别" style="width: 100%" clearable>
              <el-option label="公" value="male" />
              <el-option label="母" value="female" />
            </el-select>
          </el-form-item>

          <el-form-item label="出生日期">
            <el-date-picker
              v-model="formData.birthDate"
              type="date"
              placeholder="请选择出生日期"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>

          <el-form-item label="体重 (kg)">
            <el-input-number
              v-model="formData.weight"
              :min="0"
              :precision="2"
              placeholder="请输入体重"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="毛色">
            <el-input v-model="formData.coatColor" placeholder="请输入毛色" />
          </el-form-item>

          <el-form-item label="花纹">
            <el-input v-model="formData.coatPattern" placeholder="请输入花纹" />
          </el-form-item>

          <el-form-item label="品相描述">
            <el-input
              v-model="formData.appearanceDescription"
              type="textarea"
              :rows="3"
              placeholder="请输入品相描述"
            />
          </el-form-item>

          <el-form-item label="血统等级">
            <el-input v-model="formData.bloodlineGrade" placeholder="请输入血统等级" />
          </el-form-item>

          <el-form-item label="父母信息">
            <el-input
              v-model="formData.parentInfo"
              type="textarea"
              :rows="3"
              placeholder="请输入父母信息"
            />
          </el-form-item>

          <el-form-item label="是否绝育">
            <el-switch v-model="formData.neutered" />
          </el-form-item>

          <el-form-item label="疫苗记录">
            <el-input
              v-model="formData.vaccinationRecords"
              type="textarea"
              :rows="3"
              placeholder="请输入疫苗记录"
            />
          </el-form-item>

          <el-form-item label="驱虫记录">
            <el-input
              v-model="formData.dewormingRecords"
              type="textarea"
              :rows="3"
              placeholder="请输入驱虫记录"
            />
          </el-form-item>

          <el-form-item label="检疫证明">
            <el-input v-model="formData.quarantineCertificate" placeholder="请输入检疫证明编号或 URL" />
          </el-form-item>

          <el-form-item label="芯片编号">
            <el-input v-model="formData.chipNumber" placeholder="请输入芯片编号" />
          </el-form-item>

          <el-form-item label="实拍图">
            <div class="photo-list">
              <div v-for="(photo, index) in formData.actualPhotos" :key="index" class="photo-item">
                <el-input v-model="formData.actualPhotos[index]" placeholder="请输入图片 URL" />
                <el-button type="danger" :icon="Delete" circle @click="removeActualPhoto(index)" />
              </div>
              <el-button type="primary" :icon="Plus" @click="addActualPhoto">添加图片</el-button>
            </div>
          </el-form-item>

          <el-form-item label="短视频 URL">
            <el-input v-model="formData.shortVideoUrl" placeholder="请输入短视频 URL" />
          </el-form-item>

          <el-form-item label="详细介绍文本">
            <el-input
              v-model="formData.detailedDescription"
              type="textarea"
              :rows="6"
              placeholder="请输入详细介绍文本"
            />
          </el-form-item>

          <el-form-item label="交付方式">
            <el-select v-model="formData.deliveryMethod" placeholder="请选择交付方式" style="width: 100%" clearable>
              <el-option label="物流配送" value="logistics" />
              <el-option label="到店自提" value="pickup" />
            </el-select>
          </el-form-item>
        </template>

        <el-form-item>
          <el-button
            type="primary"
            :loading="isSubmitting"
            @click="handleSubmit(onSubmit)"
          >
            {{ isEdit ? '保存' : '添加' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.product-edit {
  max-width: 1000px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.product-form {
  max-width: 100%;
  margin: 0 auto;
}

.image-preview {
  margin-top: 12px;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.error-message {
  margin-top: 4px;
  font-size: 12px;
  color: #f56c6c;
  line-height: 1;
}

.is-error :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
}

.photo-list {
  width: 100%;
}

.photo-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.photo-item .el-input {
  flex: 1;
}

.size-options-editor,
.custom-fields-editor {
  width: 100%;
}

.preset-buttons {
  margin-bottom: 12px;
  display: flex;
  gap: 8px;
}

.size-list,
.custom-field-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.size-item,
.custom-field-item {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
