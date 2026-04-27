<template>
  <div class="service-template-edit">
    <el-page-header @back="handleBack">
      <template #content>
        <span class="page-title">{{ isEdit ? '编辑服务模板' : '新建服务模板' }}</span>
      </template>
    </el-page-header>

    <el-card class="form-card" style="margin-top: 20px">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="template-form"
      >
        <el-form-item label="模板名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入模板名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="模板描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入模板描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="适用类目" prop="category">
          <el-select v-model="formData.category" placeholder="请选择适用类目" style="width: 100%">
            <el-option label="宠物美容" value="grooming" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物训练" value="training" />
            <el-option label="宠物寄养" value="boarding" />
            <el-option label="宠物摄影" value="photography" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <el-divider content-position="left">
          <span class="divider-text">服务项配置</span>
        </el-divider>

        <div class="service-items-section">
          <div class="section-header">
            <span class="section-title">服务项列表</span>
            <el-button type="primary" @click="handleAddServiceItem">
              <el-icon><Plus /></el-icon>
              添加服务项
            </el-button>
          </div>

          <el-table :data="formData.serviceItems" border class="service-items-table">
            <el-table-column label="序号" width="60" type="index" align="center" />
            <el-table-column label="服务名称" min-width="180">
              <template #default="{ row, $index }">
                <el-input v-model="row.name" placeholder="服务名称" />
              </template>
            </el-table-column>
            <el-table-column label="服务描述" min-width="200">
              <template #default="{ row }">
                <el-input v-model="row.description" placeholder="服务描述" />
              </template>
            </el-table-column>
            <el-table-column label="价格 (元)" width="120">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.price"
                  :min="0"
                  :precision="2"
                  :step="0.01"
                  placeholder="0.00"
                  controls-position="right"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="时长 (分钟)" width="120">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.duration"
                  :min="1"
                  placeholder="分钟"
                  controls-position="right"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="排序" width="80">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.sort"
                  :min="0"
                  placeholder="0"
                  controls-position="right"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center" fixed="right">
              <template #default="{ $index }">
                <el-button
                  link
                  type="danger"
                  @click="handleDeleteServiceItem($index)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="service-items-summary">
            <el-statistic title="服务项数量" :value="formData.serviceItems.length" />
            <el-statistic title="总时长 (分钟)" :value="totalDuration" />
            <el-statistic title="总价 (元)" :value="totalPrice" :precision="2" />
          </div>
        </div>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            保存模板
          </el-button>
          <el-button @click="handlePreview">预览模板</el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog v-model="previewVisible" title="模板预览" width="800px">
      <div class="preview-content">
        <h3>{{ formData.name }}</h3>
        <p class="preview-description">{{ formData.description }}</p>
        <el-divider />
        <div class="preview-meta">
          <span>类目：{{ getCategoryLabel(formData.category) }}</span>
          <span>服务项：{{ formData.serviceItems.length }} 个</span>
          <span>总时长：{{ formatDuration(totalDuration) }}</span>
          <span>总价：¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <el-divider />
        <el-table :data="formData.serviceItems" border stripe>
          <el-table-column prop="name" label="服务名称" />
          <el-table-column prop="description" label="描述" show-overflow-tooltip />
          <el-table-column prop="price" label="价格 (元)" align="right">
            <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="duration" label="时长 (分钟)" align="right" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary">确认使用此模板</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  getServiceTemplateDetail,
  createServiceTemplate,
  updateServiceTemplate
} from '@/api/serviceTemplate'

interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface FormData {
  name: string
  description: string
  category: string
  serviceItems: ServiceItem[]
}

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const submitLoading = ref(false)
const previewVisible = ref(false)

const isEdit = computed(() => !!route.query.id)

const formData = reactive<FormData>({
  name: '',
  description: '',
  category: '',
  serviceItems: []
})

const formRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入模板名称', trigger: 'blur' },
    { max: 100, message: '模板名称不能超过 100 个字符', trigger: 'blur' }
  ],
  description: [
    { max: 500, message: '模板描述不能超过 500 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择适用类目', trigger: 'change' }
  ],
  serviceItems: [
    { required: true, message: '请至少添加一个服务项', type: 'array', trigger: 'change' }
  ]
})

const totalDuration = computed(() => {
  return formData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return formData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const getCategoryLabel = (category: string): string => {
  const categoryMap: Record<string, string> = {
    grooming: '宠物美容',
    medical: '宠物医疗',
    training: '宠物训练',
    boarding: '宠物寄养',
    photography: '宠物摄影',
    other: '其他'
  }
  return categoryMap[category] || category
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const validateServiceItems = (): boolean => {
  if (formData.serviceItems.length === 0) {
    ElMessage.warning('请至少添加一个服务项')
    return false
  }

  for (let i = 0; i < formData.serviceItems.length; i++) {
    const item = formData.serviceItems[i]
    if (!item.name || !item.name.trim()) {
      ElMessage.warning(`第${i + 1}个服务项的名称不能为空`)
      return false
    }
    if (item.price < 0) {
      ElMessage.warning(`第${i + 1}个服务项的价格不能为负数`)
      return false
    }
    if (item.duration < 1) {
      ElMessage.warning(`第${i + 1}个服务项的时长不能小于 1 分钟`)
      return false
    }
  }
  return true
}

const handleAddServiceItem = () => {
  formData.serviceItems.push({
    name: '',
    description: '',
    price: 0,
    duration: 30,
    sort: formData.serviceItems.length
  })
}

const handleDeleteServiceItem = (index: number) => {
  formData.serviceItems.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return
    if (!validateServiceItems()) return

    submitLoading.value = true
    try {
      const data = {
        ...formData,
        serviceItems: formData.serviceItems.map((item, index) => ({
          ...item,
          sort: index
        }))
      }

      if (isEdit.value && route.query.id) {
        await updateServiceTemplate(route.query.id, data)
        ElMessage.success('更新成功')
      } else {
        await createServiceTemplate(data)
        ElMessage.success('创建成功')
      }

      router.push('/admin/service-templates')
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      submitLoading.value = false
    }
  })
}

const handlePreview = () => {
  if (!validateServiceItems()) return
  previewVisible.value = true
}

const handleBack = () => {
  router.back()
}

const loadTemplate = async () => {
  if (!route.query.id) return

  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const template = res.data

    formData.name = template.name
    formData.description = template.description
    formData.category = template.category
    formData.serviceItems = template.serviceItems || []
  } catch (error) {
    ElMessage.error('加载模板详情失败')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadTemplate()
  } else {
    formData.serviceItems = [{
      name: '',
      description: '',
      price: 0,
      duration: 30,
      sort: 0
    }]
  }
})
</script>

<style scoped lang="scss">
.service-template-edit {
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 500;
}

.form-card {
  .template-form {
    max-width: 1200px;
  }

  .divider-text {
    font-size: 16px;
    font-weight: 500;
  }
}

.service-items-section {
  margin: 20px 0;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .section-title {
      font-size: 16px;
      font-weight: 500;
    }
  }

  .service-items-table {
    margin-bottom: 20px;
  }

  .service-items-summary {
    display: flex;
    gap: 40px;
    padding: 20px;
    background: var(--el-fill-color-light);
    border-radius: 4px;
  }
}

.preview-content {
  h3 {
    margin: 0 0 10px;
    color: var(--el-text-color-primary);
  }

  .preview-description {
    color: var(--el-text-color-secondary);
    margin: 0 0 20px;
  }

  .preview-meta {
    display: flex;
    gap: 20px;
    color: var(--el-text-color-regular);
    margin-bottom: 20px;
  }
}
</style>
