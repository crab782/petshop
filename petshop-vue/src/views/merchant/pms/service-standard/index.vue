<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElTable, ElTableColumn, ElButton, ElMessage, ElMessageBox, ElDialog,
  ElForm, ElFormItem, ElInput, ElCard, ElTag, ElSwitch, ElDescriptions,
  ElDescriptionsItem, ElEmpty, ElRadioGroup, ElRadio
} from 'element-plus'
import { Plus, Edit, Delete, ArrowLeft } from '@element-plus/icons-vue'
import {
  updateServiceStandard,
  getServiceItemDetail,
  type PmsServiceStandard,
  type ServiceStandardUpdateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'

const route = useRoute()
const router = useRouter()

// 服务 ID
const serviceItemId = ref<number>(0)

// 服务标准数据
const standard = ref<PmsServiceStandard | null>(null)
const loading = ref(false)

// 编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('编辑服务标准')

const formData = ref<ServiceStandardUpdateRequest>({
  standardName: '',
  standardType: 'quality',
  standardContent: '',
  status: 1
})

const formRef = ref()

// 表单验证规则
const rules = {
  standardName: [{ required: true, message: '请输入标准名称', trigger: 'blur' }],
  standardType: [{ required: true, message: '请选择标准类型', trigger: 'change' }],
  standardContent: [{ required: true, message: '请输入标准要求', trigger: 'blur' }]
}

// 服务项目信息
const serviceItem = ref<PmsServiceItem | null>(null)

// 标准类型选项
const standardTypes = [
  { value: 'quality', label: '质量标准' },
  { value: 'hygiene', label: '卫生标准' },
  { value: 'safety', label: '安全标准' },
  { value: 'service', label: '服务标准' },
  { value: 'technical', label: '技术标准' },
  { value: 'other', label: '其他标准' }
]

// 获取服务标准
const fetchStandard = async () => {
  if (!serviceItemId.value) return

  loading.value = true
  try {
    // 由于后端 API 没有直接获取标准的接口，我们通过服务 ID 获取
    // 实际项目中应该有专门的接口获取服务标准
    // 这里我们模拟从服务项中获取标准 ID，然后获取标准详情
    // 暂时使用空数据，等待用户编辑时创建
    standard.value = null
  } catch (error) {
    ElMessage.error('获取服务标准失败')
    console.error('获取服务标准失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载服务项目信息
const loadServiceItem = async () => {
  const id = route.query.serviceItemId as string
  if (!id) {
    ElMessage.warning('未指定服务项目')
    router.back()
    return
  }

  serviceItemId.value = parseInt(id)
  loading.value = true
  try {
    serviceItem.value = await getServiceItemDetail(serviceItemId.value)

    // 如果有标准 ID，加载标准数据
    if (serviceItem.value.standardId) {
      // TODO: 调用获取标准详情的 API
      // standard.value = await getServiceStandardDetail(serviceItem.value.standardId)
    }
  } catch (error) {
    ElMessage.error('获取服务项目信息失败')
    console.error('获取服务项目信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 编辑服务标准
const handleEdit = () => {
  if (standard.value) {
    // 编辑现有标准
    formData.value = {
      standardName: standard.value.standardName,
      standardType: standard.value.standardType,
      standardContent: standard.value.standardContent,
      status: standard.value.status
    }
  } else {
    // 创建新标准
    formData.value = {
      standardName: '',
      standardType: 'quality',
      standardContent: '',
      status: 1
    }
  }
  dialogTitle.value = standard.value ? '编辑服务标准' : '添加服务标准'
  dialogVisible.value = true
}

// 保存服务标准
const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    loading.value = true
    try {
      await updateServiceStandard(serviceItemId.value, formData.value)
      ElMessage.success('服务标准保存成功')
      dialogVisible.value = false
      fetchStandard()
    } catch (error) {
      ElMessage.error('保存服务标准失败')
      console.error('保存服务标准失败:', error)
    } finally {
      loading.value = false
    }
  })
}

// 返回
const handleBack = () => {
  router.back()
}

// 初始化
onMounted(() => {
  loadServiceItem()
  fetchStandard()
})
</script>

<template>
  <div class="pms-service-standard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">服务标准管理</h2>
      <div class="header-actions">
        <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
        <el-button type="primary" :icon="Plus" @click="handleEdit">
          {{ standard ? '编辑标准' : '添加标准' }}
        </el-button>
      </div>
    </div>

    <!-- 服务项目信息 -->
    <el-card v-if="serviceItem" class="service-info-card" shadow="hover">
      <el-descriptions title="当前服务项目" :column="3" border>
        <el-descriptions-item label="服务名称">{{ serviceItem.name }}</el-descriptions-item>
        <el-descriptions-item label="服务编码">{{ serviceItem.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="服务价格">¥{{ serviceItem.price }}</el-descriptions-item>
        <el-descriptions-item label="服务时长">{{ serviceItem.duration }}分钟</el-descriptions-item>
        <el-descriptions-item label="服务类型">{{ serviceItem.type || '其他' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="serviceItem.status === 1 ? 'success' : 'info'">
            {{ serviceItem.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 服务标准列表 -->
    <el-card class="standard-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">质量标准</span>
        </div>
      </template>

      <div v-loading="loading">
        <div v-if="standard" class="standard-content">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="标准名称">{{ standard.standardName }}</el-descriptions-item>
            <el-descriptions-item label="标准类型">
              <el-tag>
                {{ standardTypes.find(t => t.value === standard.standardType)?.label || standard.standardType }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="标准要求" :span="2">
              <div class="standard-detail">{{ standard.standardContent }}</div>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="standard.status === 1 ? 'success' : 'info'">
                {{ standard.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ standard.updatedAt ? new Date(standard.updatedAt).toLocaleString('zh-CN') : '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        <el-empty v-else description="暂无服务标准，请点击"添加标准"添加" />
      </div>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="标准名称" prop="standardName">
          <el-input
            v-model="formData.standardName"
            placeholder="请输入标准名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="标准类型" prop="standardType">
          <el-radio-group v-model="formData.standardType">
            <el-radio
              v-for="type in standardTypes"
              :key="type.value"
              :label="type.value"
            >
              {{ type.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="标准要求" prop="standardContent">
          <el-input
            v-model="formData.standardContent"
            type="textarea"
            :rows="6"
            placeholder="请输入标准要求的详细内容"
            maxlength="2000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="启用状态" prop="status">
          <el-switch
            v-model="formData.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pms-service-standard {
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

.header-actions {
  display: flex;
  gap: 10px;
}

.service-info-card {
  margin-bottom: 20px;
}

.standard-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-weight: 600;
  font-size: 16px;
}

.standard-content {
  padding: 10px 0;
}

.standard-detail {
  white-space: pre-wrap;
  line-height: 1.8;
  color: #606266;
}
</style>
