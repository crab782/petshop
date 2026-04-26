<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ElForm, ElFormItem, ElInput, ElButton, ElMessage, ElCard, ElDivider,
  ElSelect, ElOption, ElInputNumber, ElSwitch, ElUpload, ElImage, ElRadioGroup,
  ElRadio
} from 'element-plus'
import { UploadFilled, ArrowLeft } from '@element-plus/icons-vue'
import {
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  type ServiceItemCreateRequest,
  type ServiceItemUpdateRequest
} from '@/api/pms/serviceItem'

const router = useRouter()
const route = useRoute()

// 表单数据
const formData = ref<ServiceItemCreateRequest & { id?: number; status?: 0 | 1 }>({
  name: '',
  code: '',
  description: '',
  type: 'other',
  duration: 60,
  price: 0,
  costPrice: 0,
  unit: '次',
  categoryId: undefined,
  icon: '',
  images: '',
  isPopular: 0,
  sortOrder: 0,
  status: 1
})

const formRef = ref()
const loading = ref(false)
const isEdit = ref(false)
const imageUrl = ref('')

// 服务类型选项
const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

// 单位选项
const unitOptions = [
  { value: '次', label: '次' },
  { value: '小时', label: '小时' },
  { value: '天', label: '天' },
  { value: '套餐', label: '套餐' }
]

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入服务名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格必须大于等于 0', trigger: 'blur' }
  ],
  duration: [
    { required: true, message: '请输入时长', trigger: 'blur' },
    { type: 'number', min: 1, message: '时长必须大于 0', trigger: 'blur' }
  ],
  code: [
    { max: 50, message: '编码长度不能超过 50 个字符', trigger: 'blur' }
  ]
}

// 图片上传处理
const handleImageChange = (file: any) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string
    formData.value.images = imageUrl.value
  }
  reader.readAsDataURL(file.raw)
}

// 图片移除
const handleImageRemove = () => {
  imageUrl.value = ''
  formData.value.images = ''
}

// 自动生成服务编码
const generateCode = () => {
  if (!formData.value.name) {
    ElMessage.warning('请先输入服务名称')
    return
  }
  const prefix = formData.value.type ? formData.value.type.substring(0, 3).toUpperCase() : 'SVC'
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.random().toString(36).substring(2, 5).toUpperCase()
  formData.value.code = `${prefix}-${timestamp}-${random}`
}

// 保存服务项目
const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    loading.value = true
    try {
      const data = {
        ...formData.value,
        images: formData.value.images || undefined,
        icon: formData.value.icon || undefined,
        categoryId: formData.value.categoryId || undefined
      }

      if (isEdit.value && formData.value.id) {
        await updateServiceItem(formData.value.id, data as ServiceItemUpdateRequest)
        ElMessage.success('服务项目更新成功')
      } else {
        await createServiceItem(data as ServiceItemCreateRequest)
        ElMessage.success('服务项目创建成功')
      }

      router.push('/merchant/pms/service-items')
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新服务项目失败' : '创建服务项目失败')
      console.error('保存服务项目失败:', error)
    } finally {
      loading.value = false
    }
  })
}

// 取消并返回
const handleCancel = () => {
  router.back()
}

// 加载服务项目详情
const loadServiceItemDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  isEdit.value = true
  loading.value = true
  try {
    const detail = await getServiceItemDetail(parseInt(id))
    formData.value = {
      id: detail.id,
      name: detail.name,
      code: detail.code || '',
      description: detail.description || '',
      type: detail.type || 'other',
      duration: detail.duration,
      price: Number(detail.price),
      costPrice: detail.costPrice ? Number(detail.costPrice) : 0,
      unit: detail.unit || '次',
      categoryId: detail.categoryId || undefined,
      icon: detail.icon || '',
      images: detail.images || '',
      isPopular: detail.isPopular || 0,
      sortOrder: detail.sortOrder || 0,
      status: detail.status
    }

    if (detail.images) {
      imageUrl.value = detail.images.split(',')[0]
    }
  } catch (error) {
    ElMessage.error('获取服务项目详情失败')
    console.error('获取服务项目详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(() => {
  if (route.query.id) {
    loadServiceItemDetail()
  }
})
</script>

<template>
  <div class="pms-service-item-edit">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑服务项目' : '添加服务项目' }}</h2>
      <el-button :icon="ArrowLeft" @click="handleCancel">返回列表</el-button>
    </div>

    <el-card v-loading="loading">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        label-position="top"
      >
        <!-- 基本信息 -->
        <el-divider content-position="left">基本信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务名称" prop="name">
              <el-input
                v-model="formData.name"
                placeholder="请输入服务名称"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="服务编码" prop="code">
              <el-input
                v-model="formData.code"
                placeholder="请输入服务编码或点击生成"
                maxlength="50"
              >
                <template #append>
                  <el-button @click="generateCode">生成编码</el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择服务类型" style="width: 100%">
                <el-option
                  v-for="item in serviceTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="计量单位" prop="unit">
              <el-select v-model="formData.unit" placeholder="请选择计量单位" style="width: 100%">
                <el-option
                  v-for="item in unitOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="服务描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入服务描述"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <!-- 价格和时间 -->
        <el-divider content-position="left">价格和时间</el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="服务价格" prop="price">
              <el-input-number
                v-model="formData.price"
                :min="0"
                :precision="2"
                :step="1"
                placeholder="请输入价格"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="成本价格" prop="costPrice">
              <el-input-number
                v-model="formData.costPrice"
                :min="0"
                :precision="2"
                :step="1"
                placeholder="请输入成本价格"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="服务时长" prop="duration">
              <el-input-number
                v-model="formData.duration"
                :min="1"
                :step="5"
                placeholder="请输入时长（分钟）"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 图片和展示 -->
        <el-divider content-position="left">图片和展示</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务图标" prop="icon">
              <el-input
                v-model="formData.icon"
                placeholder="请输入图标 URL 或使用默认图标"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="服务图片">
              <el-upload
                class="image-uploader"
                action="#"
                :auto-upload="false"
                :show-file-list="false"
                :on-change="handleImageChange"
                :on-remove="handleImageRemove"
                accept="image/*"
              >
                <el-image
                  v-if="imageUrl"
                  :src="imageUrl"
                  fit="cover"
                  style="width: 200px; height: 150px; border-radius: 8px;"
                />
                <el-icon v-else class="uploader-icon"><UploadFilled /></el-icon>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="是否热门" prop="isPopular">
              <el-radio-group v-model="formData.isPopular">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="状态" prop="status">
              <el-switch
                v-model="formData.status"
                :active-value="1"
                :inactive-value="0"
                active-text="启用"
                inactive-text="禁用"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number
                v-model="formData.sortOrder"
                :min="0"
                :step="1"
                placeholder="数字越小越靠前"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 操作按钮 -->
        <el-divider />

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSave">
            保存
          </el-button>
          <el-button @click="handleCancel">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.pms-service-item-edit {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

:deep(.el-card) {
  border-radius: 8px;
}

:deep(.el-divider) {
  margin: 20px 0;
}

:deep(.el-divider__text) {
  font-weight: 600;
  color: #303133;
}

.image-uploader {
  width: 100%;
}

.image-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 200px;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.uploader-icon {
  font-size: 48px;
  color: #8c939d;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
