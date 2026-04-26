<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { addProduct, updateProduct, getProductById, type Product } from '@/api/merchant'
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
  category: '',
  price: 0,
  stock: 0,
  lowStockThreshold: 10,
  image: '',
  description: '',
  type: 'pet_supplies' as 'live_pet' | 'pet_supplies',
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
  coatPattern: ''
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

const categoryOptions = [
  { label: '狗粮', value: '狗粮' },
  { label: '猫粮', value: '猫粮' },
  { label: '宠物零食', value: '宠物零食' },
  { label: '宠物玩具', value: '宠物玩具' },
  { label: '宠物用品', value: '宠物用品' },
  { label: '宠物美容', value: '宠物美容' },
  { label: '其他', value: '其他' }
]

const genderOptions = [
  { label: '公', value: 'male' },
  { label: '母', value: 'female' }
]

const deliveryMethodOptions = [
  { label: '物流配送', value: 'logistics' },
  { label: '到店自提', value: 'pickup' }
]

const isLivePet = computed(() => formData.type === 'live_pet')

const validationRules = {
  name: (value: string) => {
    if (!value || !value.trim()) return '请输入商品名称'
    if (value.length > 100) return '商品名称长度不能超过100个字符'
    return null
  },
  category: (value: string) => {
    if (!value) return '请选择商品分类'
    return null
  },
  price: (value: number) => {
    if (value === undefined || value === null) return '请输入价格'
    if (value < 0) return '价格必须大于等于0'
    return null
  },
  stock: (value: number) => {
    if (value === undefined || value === null) return '请输入库存'
    if (value < 0) return '库存必须大于等于0'
    return null
  }
}

const loadProductData = async () => {
  if (!productId.value) return

  const product = await fetchProduct(productId.value)
  if (product) {
    reset({
      name: product.name || '',
      category: product.category || '',
      price: product.price || 0,
      stock: product.stock || 0,
      lowStockThreshold: product.lowStockThreshold || 10,
      image: product.image || '',
      description: product.description || '',
      type: product.type || 'pet_supplies',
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
      actualPhotos: product.actualPhotos || [],
      shortVideoUrl: product.shortVideoUrl || '',
      detailedDescription: product.detailedDescription || '',
      weight: product.weight,
      coatColor: product.coatColor || '',
      coatPattern: product.coatPattern || ''
    })
  } else {
    ElMessage.error('获取商品信息失败')
    router.push('/merchant/products')
  }
}

const addActualPhoto = () => {
  formData.actualPhotos.push('')
}

const removeActualPhoto = (index: number) => {
  formData.actualPhotos.splice(index, 1)
}

const onSubmit = async (data: typeof formData) => {
  if (!validate(validationRules)) {
    return
  }

  try {
    const submitData: Partial<Product> = {
      name: data.name,
      category: data.category,
      price: data.price,
      stock: data.stock,
      lowStockThreshold: data.lowStockThreshold,
      type: data.type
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
      if (data.actualPhotos && data.actualPhotos.length > 0) submitData.actualPhotos = data.actualPhotos.filter(url => url)
      if (data.shortVideoUrl) submitData.shortVideoUrl = data.shortVideoUrl
      if (data.detailedDescription) submitData.detailedDescription = data.detailedDescription
      if (data.weight !== undefined) submitData.weight = data.weight
      if (data.coatColor) submitData.coatColor = data.coatColor
      if (data.coatPattern) submitData.coatPattern = data.coatPattern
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

onMounted(() => {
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
        label-width="120px"
        class="product-form"
      >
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
          <el-select v-model="formData.category" placeholder="请选择商品分类" style="width: 100%">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <div v-if="errors.category" class="error-message">{{ errors.category }}</div>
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
          <el-input v-model="formData.image" placeholder="请输入图片URL" />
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

        <template v-if="isLivePet">
          <el-divider content-position="left">活体宠物信息</el-divider>

          <el-form-item label="宠物品种">
            <el-input v-model="formData.petBreed" placeholder="请输入宠物品种" />
          </el-form-item>

          <el-form-item label="性别">
            <el-select v-model="formData.petGender" placeholder="请选择性别" style="width: 100%">
              <el-option label="请选择" value="" />
              <el-option
                v-for="item in genderOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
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

          <el-form-item label="体重(kg)">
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
            <el-input v-model="formData.quarantineCertificate" placeholder="请输入检疫证明编号或URL" />
          </el-form-item>

          <el-form-item label="芯片编号">
            <el-input v-model="formData.chipNumber" placeholder="请输入芯片编号" />
          </el-form-item>

          <el-form-item label="实拍图">
            <div class="photo-list">
              <div v-for="(photo, index) in formData.actualPhotos" :key="index" class="photo-item">
                <el-input v-model="formData.actualPhotos[index]" placeholder="请输入图片URL" />
                <el-button type="danger" :icon="Delete" circle @click="removeActualPhoto(index)" />
              </div>
              <el-button type="primary" :icon="Plus" @click="addActualPhoto">添加图片</el-button>
            </div>
          </el-form-item>

          <el-form-item label="短视频URL">
            <el-input v-model="formData.shortVideoUrl" placeholder="请输入短视频URL" />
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
            <el-select v-model="formData.deliveryMethod" placeholder="请选择交付方式" style="width: 100%">
              <el-option label="请选择" value="" />
              <el-option
                v-for="item in deliveryMethodOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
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
  max-width: 800px;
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
</style>
