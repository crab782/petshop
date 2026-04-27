<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getMeetingDetail,
  getCheckInRecords,
  updateMeetingSummary,
  batchCheckIn,
  type Meeting,
  type MeetingCheckIn
} from '@/api/admin/oa/meeting'
import {
  ArrowLeft,
  User,
  Document,
  Edit,
  Save,
  Check,
  Download,
  Plus
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const saving = ref(false)
const meeting = ref<Meeting | null>(null)
const checkInRecords = ref<MeetingCheckIn[]>([])
const summaryEditing = ref(false)
const summaryText = ref('')
const selectedParticipants = ref<number[]>([])

const activeTab = ref('info')

const checkInStats = computed(() => {
  if (!meeting.value) return { total: 0, present: 0, late: 0, absent: 0 }
  const total = meeting.value.attendeeCount
  const present = meeting.value.checkInCount
  const late = checkInRecords.value.filter(r => r.status === 'late').length
  const absent = total - present
  return { total, present, late, absent }
})

const loadMeetingDetail = async () => {
  const id = route.params.id as string
  if (!id) {
    ElMessage.error('会议 ID 不能为空')
    return
  }
  
  loading.value = true
  try {
    const data = await getMeetingDetail(parseInt(id))
    meeting.value = data
    summaryText.value = data.summary || ''
  } catch (error) {
    ElMessage.error('加载会议详情失败')
    console.error('Error loading meeting detail:', error)
  } finally {
    loading.value = false
  }
}

const loadCheckInRecords = async () => {
  const id = route.params.id as string
  if (!id) return
  
  try {
    const response = await getCheckInRecords(parseInt(id), { page: 1, pageSize: 100 })
    checkInRecords.value = response.data || []
  } catch (error) {
    console.error('Error loading check-in records:', error)
  }
}

const handleBack = () => {
  router.push('/admin/oa/meeting')
}

const handleEditSummary = () => {
  summaryEditing.value = true
  summaryText.value = meeting.value?.summary || ''
}

const handleSaveSummary = async () => {
  if (!meeting.value) return
  
  saving.value = true
  try {
    await updateMeetingSummary(meeting.value.id, summaryText.value)
    if (meeting.value) {
      meeting.value.summary = summaryText.value
    }
    ElMessage.success('保存成功')
    summaryEditing.value = false
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving summary:', error)
  } finally {
    saving.value = false
  }
}

const handleCancelEdit = () => {
  summaryEditing.value = false
  summaryText.value = meeting.value?.summary || ''
}

const handleBatchCheckIn = async () => {
  if (!meeting.value || selectedParticipants.value.length === 0) {
    ElMessage.warning('请选择要签到的参会人员')
    return
  }
  
  try {
    await batchCheckIn(meeting.value.id, selectedParticipants.value)
    ElMessage.success('批量签到成功')
    selectedParticipants.value = []
    await loadCheckInRecords()
    await loadMeetingDetail()
  } catch (error) {
    ElMessage.error('签到失败')
    console.error('Error batch check-in:', error)
  }
}

const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    present: '已到',
    late: '迟到',
    absent: '缺席',
    leave_early: '早退'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    present: 'status-present',
    late: 'status-late',
    absent: 'status-absent',
    leave_early: 'status-leave'
  }
  return map[status] || ''
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    internal: '内部会议',
    external: '外部会议',
    training: '培训会议',
    interview: '面试',
    video: '视频会议',
    other: '其他'
  }
  return map[type] || type
}

const participantCheckInStatus = computed(() => {
  if (!meeting.value) return []
  const participantIds = meeting.value.participantIds || []
  const participantNames = meeting.value.participantNames || []
  
  return participantIds.map((id, index) => {
    const record = checkInRecords.value.find(r => r.participantId === id)
    return {
      id,
      name: participantNames[index],
      department: meeting.value?.participantDepartments?.[index] || '',
      status: record?.status || 'absent',
      checkInTime: record?.checkInTime || '-'
    }
  })
})

onMounted(() => {
  loadMeetingDetail()
  loadCheckInRecords()
})
</script>

<template>
  <div class="meeting-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa' }">OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/meeting' }">会议管理</el-breadcrumb-item>
      <el-breadcrumb-item>会议详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="header-card">
      <div class="header-content">
        <el-button :icon="ArrowLeft" @click="handleBack">
          返回列表
        </el-button>
        <div class="meeting-title">
          <h1>{{ meeting?.theme || '会议详情' }}</h1>
          <el-tag :type="meeting?.status === 'completed' ? 'success' : meeting?.status === 'cancelled' ? 'danger' : 'primary'">
            {{ meeting?.statusName || '' }}
          </el-tag>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="content-card" v-loading="loading">
      <el-tabs v-model="activeTab" tab-position="left">
        <el-tab-pane label="会议信息" name="info">
          <div class="info-section">
            <el-descriptions title="基本信息" :column="2" border>
              <el-descriptions-item label="会议 ID">{{ meeting?.id }}</el-descriptions-item>
              <el-descriptions-item label="会议类型">
                <el-tag size="small" type="info">{{ getTypeLabel(meeting?.type || '') }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="会议室">{{ meeting?.roomName }}</el-descriptions-item>
              <el-descriptions-item label="组织者">{{ meeting?.organizerName }}</el-descriptions-item>
              <el-descriptions-item label="开始时间">{{ formatDate(meeting?.startTime || '') }}</el-descriptions-item>
              <el-descriptions-item label="结束时间">{{ formatDate(meeting?.endTime || '') }}</el-descriptions-item>
              <el-descriptions-item label="参会人数">{{ meeting?.attendeeCount }} 人</el-descriptions-item>
              <el-descriptions-item label="签到人数">{{ meeting?.checkInCount }} 人</el-descriptions-item>
            </el-descriptions>

            <div class="content-section">
              <h3>会议内容</h3>
              <el-empty v-if="!meeting?.content" description="暂无会议内容" :image-size="80" />
              <div v-else class="content-text">{{ meeting.content }}</div>
            </div>

            <div class="content-section" v-if="meeting?.attachments && meeting.attachments.length > 0">
              <h3>会议附件</h3>
              <div class="attachments-list">
                <el-tag
                  v-for="(attachment, index) in meeting.attachments"
                  :key="index"
                  class="attachment-tag"
                  closable
                >
                  <el-icon style="margin-right: 4px"><Document /></el-icon>
                  {{ attachment.name }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="参会人员" name="participants">
          <div class="participants-section">
            <div class="stats-cards">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-item">
                  <div class="stat-label">应到人数</div>
                  <div class="stat-value">{{ checkInStats.total }}</div>
                </div>
              </el-card>
              <el-card shadow="hover" class="stat-card">
                <div class="stat-item">
                  <div class="stat-label">实到人数</div>
                  <div class="stat-value success">{{ checkInStats.present }}</div>
                </div>
              </el-card>
              <el-card shadow="hover" class="stat-card">
                <div class="stat-item">
                  <div class="stat-label">迟到人数</div>
                  <div class="stat-value warning">{{ checkInStats.late }}</div>
                </div>
              </el-card>
              <el-card shadow="hover" class="stat-card">
                <div class="stat-item">
                  <div class="stat-label">缺席人数</div>
                  <div class="stat-value danger">{{ checkInStats.absent }}</div>
                </div>
              </el-card>
            </div>

            <div class="toolbar">
              <el-checkbox-group v-model="selectedParticipants">
                <template v-for="p in participantCheckInStatus" :key="p.id">
                  <el-checkbox
                    v-if="p.status === 'absent'"
                    :label="p.id"
                    :disabled="meeting?.status === 'completed' || meeting?.status === 'cancelled'"
                  >
                    {{ p.name }}
                  </el-checkbox>
                </template>
              </el-checkbox-group>
              <el-button
                type="primary"
                :icon="Check"
                @click="handleBatchCheckIn"
                :disabled="selectedParticipants.length === 0"
              >
                批量签到
              </el-button>
            </div>

            <el-table :data="participantCheckInStatus" stripe style="width: 100%">
              <el-table-column prop="name" label="姓名" width="120" />
              <el-table-column prop="department" label="部门" width="150" />
              <el-table-column label="签到状态" width="120">
                <template #default="{ row }">
                  <span :class="['status-badge', getStatusClass(row.status)]">
                    {{ getStatusLabel(row.status) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="checkInTime" label="签到时间" width="180" />
              <el-table-column label="操作" width="120">
                <template #default="{ row }">
                  <el-button
                    v-if="row.status === 'absent'"
                    type="primary"
                    size="small"
                    :icon="Check"
                    @click="handleBatchCheckIn"
                    :disabled="meeting?.status === 'completed' || meeting?.status === 'cancelled'"
                  >
                    签到
                  </el-button>
                  <span v-else>-</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="会议纪要" name="summary">
          <div class="summary-section">
            <div class="summary-header">
              <h3>会议纪要</h3>
              <div class="summary-actions">
                <el-button
                  v-if="!summaryEditing"
                  type="primary"
                  :icon="Edit"
                  @click="handleEditSummary"
                >
                  编辑纪要
                </el-button>
                <template v-else>
                  <el-button
                    type="success"
                    :icon="Save"
                    @click="handleSaveSummary"
                    :loading="saving"
                  >
                    保存
                  </el-button>
                  <el-button :icon="ArrowLeft" @click="handleCancelEdit">
                    取消
                  </el-button>
                </template>
              </div>
            </div>

            <div class="summary-content">
              <el-input
                v-if="summaryEditing"
                v-model="summaryText"
                type="textarea"
                :rows="15"
                placeholder="请输入会议纪要内容..."
              />
              <el-empty
                v-else-if="!meeting?.summary"
                description="暂无会议纪要"
                :image-size="100"
              >
                <el-button type="primary" @click="handleEditSummary">
                  添加纪要
                </el-button>
              </el-empty>
              <div v-else class="summary-text">{{ meeting.summary }}</div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="签到记录" name="checkin">
          <div class="checkin-section">
            <div class="toolbar">
              <el-button type="success" :icon="Download" @click="handleExport">
                导出记录
              </el-button>
            </div>

            <el-table :data="checkInRecords" stripe style="width: 100%">
              <el-table-column prop="participantName" label="姓名" width="120" />
              <el-table-column prop="participantDepartment" label="部门" width="150" />
              <el-table-column label="签到类型" width="120">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.checkInType === 'qr_code' ? 'success' : 'info'">
                    {{ row.checkInType === 'qr_code' ? '二维码' : row.checkInType === 'face_recognition' ? '人脸识别' : '手动' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <span :class="['status-badge', getStatusClass(row.status)]">
                    {{ getStatusLabel(row.status) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="checkInTime" label="签到时间" width="180" />
              <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-detail {
  padding: 0;
}

.header-card {
  margin-top: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.meeting-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.meeting-title h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.content-card {
  margin-top: 20px;
  min-height: 600px;
}

.info-section {
  padding: 20px;
}

.content-section {
  margin-top: 24px;
}

.content-section h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 12px;
}

.content-text {
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}

.attachments-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.attachment-tag {
  cursor: pointer;
}

.participants-section {
  padding: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 20px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.warning {
  color: #e6a23c;
}

.stat-value.danger {
  color: #f56c6c;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px 0;
}

.status-badge {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-present {
  background-color: #e1f3d8;
  color: #67c23a;
}

.status-late {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status-absent {
  background-color: #fef0f0;
  color: #f56c6c;
}

.status-leave {
  background-color: #ecf5ff;
  color: #409eff;
}

.summary-section {
  padding: 20px;
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.summary-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.summary-actions {
  display: flex;
  gap: 12px;
}

.summary-content {
  min-height: 300px;
}

.summary-text {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
  min-height: 300px;
}

.checkin-section {
  padding: 20px;
}

:deep(.el-tabs__content) {
  padding: 0;
}

:deep(.el-tab-pane) {
  padding: 20px;
}

@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
