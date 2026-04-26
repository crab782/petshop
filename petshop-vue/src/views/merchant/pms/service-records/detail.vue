<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElCard,
  ElDescriptions,
  ElDescriptionsItem,
  ElButton,
  ElTag,
  ElMessage,
  ElEmpty,
  ElImage,
  ElTabs,
  ElTabPane,
  ElTable,
  ElTableColumn,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElRate,
  Icon
} from 'element-plus'
import {
  ArrowLeft,
  Camera,
  Document,
  User,
  Pet,
  Service,
  Check,
  Warning,
  Star
} from '@element-plus/icons-vue'
import { getServiceRecordDetail, getQualityChecks, type ServiceRecordDTO, type PmsServiceQualityCheck } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const record = ref<ServiceRecordDTO | null>(null)
const loading = ref(false)
const qualityChecks = ref<PmsServiceQualityCheck[]>([])
const photoDialogVisible = ref(false)
const currentPhotos = ref<string[]>([])
const photoDialogTitle = ref('')

const recordId = computed(() => {
  return parseInt(route.query.id as string) || 0
})

const getStatusType = (status: string): 'primary' | 'danger' | 'success' | 'warning' | 'info' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'info'> = {
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const fetchRecordDetail = async () => {
  if (!recordId.value) {
    ElMessage.error('记录 ID 无效')
    return
  }

  loading.value = true
  try {
    const data = await getServiceRecordDetail(recordId.value)
    record.value = data
    
    // 获取质量检查结果
    if (data.id) {
      const checks = await getQualityChecks(data.id)
      qualityChecks.value = checks || []
    }
  } catch (error) {
    console.error('获取服务记录详情失败:', error)
    ElMessage.error('获取服务记录详情失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const handleViewPhotos = (photos: string[], title: string) => {
  if (!photos || photos.length === 0) {
    ElMessage.warning('暂无照片')
    return
  }
  currentPhotos.value = photos
  photoDialogTitle.value = title
  photoDialogVisible.value = true
}

const handleBack = () => {
  router.back()
}

const getQualityCheckStatus = (passStatus: number) => {
  const map: Record<number, { text: string; type: 'success' | 'danger' | 'warning' }> = {
    1: { text: '通过', type: 'success' },
    2: { text: '不通过', type: 'danger' },
    3: { text: '待复查', type: 'warning' }
  }
  return map[passStatus] || { text: '未知', type: 'info' }
}

onMounted(() => {
  fetchRecordDetail()
})
</script>

<template>
  <div class="service-record-detail">
    <el-card shadow="hover" class="detail-card">
      <template #header>
        <div class="card-header">
          <el-button type="primary" :icon="ArrowLeft" link @click="handleBack">
            返回列表
          </el-button>
          <span class="card-title">服务记录详情</span>
          <el-tag v-if="record" :type="getStatusType(record.status)" size="large">
            {{ getStatusText(record.status) }}
          </el-tag>
        </div>
      </template>

      <div v-loading="loading" class="detail-content">
        <el-descriptions v-if="record" title="基本信息" :column="2" border>
          <el-descriptions-item label="记录编号">
            {{ record.recordNo || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="预约编号">
            {{ record.appointmentNo || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="用户名称">
            <el-icon><User /></el-icon>
            {{ record.userName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="宠物名称">
            <el-icon><Pet /></el-icon>
            {{ record.petName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="服务名称" :span="2">
            <el-icon><Service /></el-icon>
            {{ record.serviceItemName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="服务技师">
            {{ record.technicianName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="实际时长">
            {{ record.actualDuration ? `${record.actualDuration}分钟` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">
            {{ record.startTime ? dayjs(record.startTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="结束时间">
            {{ record.endTime ? dayjs(record.endTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="质量评分">
            <el-rate v-if="record.qualityScore" v-model="record.qualityScore" disabled show-score text-color="#ff9900" />
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="客户满意度">
            <el-rate v-if="record.customerSatisfaction" v-model="record.customerSatisfaction" disabled show-score text-color="#ff9900" />
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item v-if="record.serviceResult" label="服务结果" :span="2">
            {{ record.serviceResult }}
          </el-descriptions-item>
        </el-descriptions>

        <el-empty v-else description="暂无服务记录数据" />

        <el-tabs v-if="record" type="border-card" style="margin-top: 20px;">
          <el-tab-pane label="服务前照片">
            <div class="photo-grid">
              <div v-if="record.beforePhotos && record.beforePhotos.length > 0" class="photo-list">
                <el-image
                  v-for="(photo, index) in record.beforePhotos"
                  :key="index"
                  :src="photo"
                  :preview-src-list="record.beforePhotos"
                  :initial-index="index"
                  fit="cover"
                  class="photo-item"
                >
                  <template #placeholder>
                    <div class="image-loading">加载中...</div>
                  </template>
                </el-image>
              </div>
              <el-empty v-else description="暂无服务前照片" />
            </div>
          </el-tab-pane>

          <el-tab-pane label="服务后照片">
            <div class="photo-grid">
              <div v-if="record.afterPhotos && record.afterPhotos.length > 0" class="photo-list">
                <el-image
                  v-for="(photo, index) in record.afterPhotos"
                  :key="index"
                  :src="photo"
                  :preview-src-list="record.afterPhotos"
                  :initial-index="index"
                  fit="cover"
                  class="photo-item"
                >
                  <template #placeholder>
                    <div class="image-loading">加载中...</div>
                  </template>
                </el-image>
              </div>
              <el-empty v-else description="暂无服务后照片" />
            </div>
          </el-tab-pane>

          <el-tab-pane label="质量检查">
            <div v-if="qualityChecks.length > 0">
              <el-table :data="qualityChecks" style="width: 100%">
                <el-table-column prop="checkDate" label="检查日期" width="120">
                  <template #default="{ row }">
                    {{ row.checkDate }}
                  </template>
                </el-table-column>
                <el-table-column prop="checkType" label="检查类型" width="120" />
                <el-table-column prop="totalScore" label="总分" width="80">
                  <template #default="{ row }">
                    {{ row.totalScore?.toFixed(1) || '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="检查结果" width="100">
                  <template #default="{ row }">
                    <el-tag v-if="row.passStatus" :type="getQualityCheckStatus(row.passStatus).type" size="small">
                      {{ getQualityCheckStatus(row.passStatus).text }}
                    </el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column prop="inspectorId" label="检查人 ID" width="100" />
                <el-table-column prop="issuesFound" label="发现问题" min-width="200" show-overflow-tooltip />
                <el-table-column label="改进建议" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row.improvementSuggestions || '-' }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <el-empty v-else description="暂无质量检查记录" />
          </el-tab-pane>

          <el-tab-pane label="客户反馈">
            <div class="feedback-section">
              <el-descriptions :column="1" border>
                <el-descriptions-item label="满意度评分">
                  <el-rate v-if="record.customerSatisfaction" v-model="record.customerSatisfaction" disabled show-score text-color="#ff9900" />
                  <span v-else>-</span>
                </el-descriptions-item>
                <el-descriptions-item v-if="record.serviceResult" label="服务结果说明">
                  {{ record.serviceResult }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>

    <!-- 照片预览对话框 -->
    <el-dialog
      v-model="photoDialogVisible"
      :title="photoDialogTitle"
      width="800px"
    >
      <div class="photo-dialog-content">
        <el-image
          v-for="(photo, index) in currentPhotos"
          :key="index"
          :src="photo"
          fit="cover"
          class="dialog-photo-item"
        />
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-record-detail {
  padding: 0;
}

.detail-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  flex: 1;
  text-align: center;
}

.detail-content {
  min-height: 400px;
}

.photo-grid {
  padding: 20px 0;
}

.photo-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.photo-item {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.3s;
}

.photo-item:hover {
  transform: scale(1.05);
}

.image-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #909399;
  background: #f5f7fa;
  border-radius: 8px;
}

.feedback-section {
  padding: 20px 0;
}

.photo-dialog-content {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  max-height: 600px;
  overflow-y: auto;
}

.dialog-photo-item {
  width: 100%;
  height: 200px;
  border-radius: 8px;
}

:deep(.el-descriptions__label) {
  width: 120px;
  font-weight: 600;
}

:deep(.el-descriptions__content) {
  flex: 1;
}

:deep(.el-rate) {
  display: inline-flex;
  align-items: center;
}
</style>
