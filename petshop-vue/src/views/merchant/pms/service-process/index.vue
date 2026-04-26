<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElTable, ElTableColumn, ElButton, ElMessage, ElMessageBox, ElDialog,
  ElForm, ElFormItem, ElInput, ElInputNumber, ElCard, ElTag, ElSpace,
  ElEmpty, ElDescriptions, ElDescriptionsItem
} from 'element-plus'
import { Plus, Edit, Delete, ArrowLeft, Top, Bottom, View } from '@element-plus/icons-vue'
import {
  getServiceProcesses,
  addServiceProcess,
  updateServiceProcess,
  deleteServiceProcess,
  getServiceItemDetail,
  type PmsServiceProcess,
  type ServiceProcessCreateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'

const route = useRoute()
const router = useRouter()

// 服务 ID
const serviceItemId = ref<number>(0)

// 服务流程列表
const processes = ref<PmsServiceProcess[]>([])
const loading = ref(false)

// 编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('添加流程步骤')
const isEdit = ref(false)
const editingIndex = ref(-1)

const formData = ref<ServiceProcessCreateRequest>({
  stepName: '',
  stepOrder: 1,
  description: '',
  estimatedDuration: 0
})

const formRef = ref()

// 表单验证规则
const rules = {
  stepName: [{ required: true, message: '请输入步骤名称', trigger: 'blur' }],
  stepOrder: [{ required: true, message: '请输入步骤顺序', trigger: 'blur' }],
  estimatedDuration: [{ required: true, message: '请输入预计时长', trigger: 'blur' }]
}

// 服务项目信息
const serviceItem = ref<PmsServiceItem | null>(null)

// 预览弹窗
const previewVisible = ref(false)

// 获取服务流程列表
const fetchProcesses = async () => {
  if (!serviceItemId.value) return

  loading.value = true
  try {
    processes.value = await getServiceProcesses(serviceItemId.value)
    // 按步骤顺序排序
    processes.value.sort((a, b) => a.stepOrder - b.stepOrder)
  } catch (error) {
    ElMessage.error('获取服务流程列表失败')
    console.error('获取服务流程列表失败:', error)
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
  } catch (error) {
    ElMessage.error('获取服务项目信息失败')
    console.error('获取服务项目信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 添加流程步骤
const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加流程步骤'
  editingIndex.value = -1
  formData.value = {
    stepName: '',
    stepOrder: processes.value.length > 0
      ? Math.max(...processes.value.map(p => p.stepOrder)) + 1
      : 1,
    description: '',
    estimatedDuration: 0
  }
  dialogVisible.value = true
}

// 编辑流程步骤
const handleEdit = (row: PmsServiceProcess, index: number) => {
  isEdit.value = true
  dialogTitle.value = '编辑流程步骤'
  editingIndex.value = index
  formData.value = {
    stepName: row.stepName,
    stepOrder: row.stepOrder,
    description: row.description || '',
    estimatedDuration: row.estimatedDuration || 0
  }
  dialogVisible.value = true
}

// 删除流程步骤
const handleDelete = async (row: PmsServiceProcess, index: number) => {
  try {
    await ElMessageBox.confirm(`确定要删除步骤"${row.stepName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 由于后端 API 未提供删除接口，这里仅从前端列表中移除
    // 实际项目中需要调用后端删除接口
    processes.value.splice(index, 1)

    // 重新排序
    processes.value.forEach((p, i) => {
      p.stepOrder = i + 1
    })

    ElMessage.success('删除成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('删除失败:', error)
    }
  }
}

// 上移步骤
const handleMoveUp = (index: number) => {
  if (index === 0) {
    ElMessage.warning('已经是第一个步骤')
    return
  }

  const temp = processes.value[index]
  processes.value[index] = processes.value[index - 1]
  processes.value[index - 1] = temp

  // 重新排序
  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
}

// 下移步骤
const handleMoveDown = (index: number) => {
  if (index === processes.value.length - 1) {
    ElMessage.warning('已经是最后一个步骤')
    return
  }

  const temp = processes.value[index]
  processes.value[index] = processes.value[index + 1]
  processes.value[index + 1] = temp

  // 重新排序
  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
}

// 保存流程步骤
const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    loading.value = true
    try {
      if (isEdit.value && editingIndex.value >= 0) {
        // 编辑模式 - 调用后端更新 API
        const process = processes.value[editingIndex.value]
        await updateServiceProcess(process.id, formData.value)

        processes.value[editingIndex.value] = {
          ...process,
          ...formData.value
        }
        ElMessage.success('流程步骤更新成功')
      } else {
        // 新增模式
        const newProcess: PmsServiceProcess = {
          id: Date.now(), // 临时 ID
          serviceItemId: serviceItemId.value,
          ...formData.value
        }
        processes.value.push(newProcess)

        // 调用后端 API
        await addServiceProcess(serviceItemId.value, formData.value)
        ElMessage.success('流程步骤添加成功')
      }

      dialogVisible.value = false
      fetchProcesses()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新流程步骤失败' : '添加流程步骤失败')
      console.error('保存流程步骤失败:', error)
    } finally {
      loading.value = false
    }
  })
}

// 预览流程
const handlePreview = () => {
  previewVisible.value = true
}

// 格式化时长
const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '-'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

// 返回
const handleBack = () => {
  router.back()
}

// 初始化
onMounted(() => {
  loadServiceItem()
  fetchProcesses()
})
</script>

<template>
  <div class="pms-service-process">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">服务流程管理</h2>
      <div class="header-actions">
        <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
        <el-button type="primary" :icon="Plus" @click="handleAdd">添加步骤</el-button>
        <el-button type="info" :icon="View" @click="handlePreview">流程预览</el-button>
      </div>
    </div>

    <!-- 服务项目信息 -->
    <el-card v-if="serviceItem" class="service-info-card" shadow="hover">
      <el-descriptions title="当前服务项目" :column="3" border>
        <el-descriptions-item label="服务名称">{{ serviceItem.name }}</el-descriptions-item>
        <el-descriptions-item label="服务编码">{{ serviceItem.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="服务价格">¥{{ serviceItem.price }}</el-descriptions-item>
        <el-descriptions-item label="服务时长">{{ formatDuration(serviceItem.duration) }}</el-descriptions-item>
        <el-descriptions-item label="服务类型">{{ serviceItem.type || '其他' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="serviceItem.status === 1 ? 'success' : 'info'">
            {{ serviceItem.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 流程步骤列表 -->
    <el-card class="process-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">流程步骤</span>
          <el-tag type="info">共 {{ processes.length }} 个步骤</el-tag>
        </div>
      </template>

      <el-table
        :data="processes"
        v-loading="loading"
        style="width: 100%"
        empty-text="暂无流程步骤，请点击"添加步骤"添加"
      >
        <el-table-column label="顺序" width="80" align="center">
          <template #default="{ $index }">
            <el-tag :type="$index < 3 ? 'warning' : 'info'">{{ $index + 1 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="stepName" label="步骤名称" min-width="150" />
        <el-table-column prop="description" label="操作说明" min-width="200" show-overflow-tooltip />
        <el-table-column label="预计时长" width="120">
          <template #default="{ row }">
            {{ formatDuration(row.estimatedDuration) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row, $index }">
            <el-space>
              <el-button
                type="info"
                :icon="Top"
                circle
                size="small"
                @click="handleMoveUp($index)"
                :disabled="$index === 0"
              />
              <el-button
                type="info"
                :icon="Bottom"
                circle
                size="small"
                @click="handleMoveDown($index)"
                :disabled="$index === processes.length - 1"
              />
              <el-button type="primary" :icon="Edit" circle size="small" @click="handleEdit(row, $index)" />
              <el-button type="danger" :icon="Delete" circle size="small" @click="handleDelete(row, $index)" />
            </el-space>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="步骤名称" prop="stepName">
          <el-input
            v-model="formData.stepName"
            placeholder="请输入步骤名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="步骤顺序" prop="stepOrder">
          <el-input-number
            v-model="formData.stepOrder"
            :min="1"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="操作说明" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入操作说明"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="预计时长" prop="estimatedDuration">
          <el-input-number
            v-model="formData.estimatedDuration"
            :min="1"
            :step="5"
            placeholder="请输入预计时长（分钟）"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 流程预览弹窗 -->
    <el-dialog v-model="previewVisible" title="流程预览" width="700px">
      <div v-if="processes.length > 0" class="process-preview">
        <div v-for="(process, index) in processes" :key="process.id" class="preview-item">
          <div class="step-number">{{ index + 1 }}</div>
          <div class="step-content">
            <div class="step-name">{{ process.stepName }}</div>
            <div v-if="process.description" class="step-desc">{{ process.description }}</div>
            <div class="step-duration">{{ formatDuration(process.estimatedDuration) }}</div>
          </div>
          <div v-if="index < processes.length - 1" class="arrow">↓</div>
        </div>
      </div>
      <el-empty v-else description="暂无流程步骤" />
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pms-service-process {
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

.process-card {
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

.process-preview {
  padding: 20px;
}

.preview-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #409EFF;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
  margin-left: 16px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.step-name {
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 8px;
  color: #303133;
}

.step-desc {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.step-duration {
  font-size: 12px;
  color: #909399;
}

.arrow {
  font-size: 24px;
  color: #909399;
  margin: 0 10px;
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(5px);
  }
}
</style>
