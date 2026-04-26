<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMeetingDetail,
  updateMeetingSummary,
  checkIn,
  batchCheckIn,
  getCheckInRecords,
  type Meeting,
  type MeetingCheckIn
} from '@/api/admin/oa/meeting'
import { ArrowLeft, Edit, Save, User, Check } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const meeting = ref<Meeting | null>(null)
const checkInRecords = ref<MeetingCheckIn[]>([])
const showSummaryEdit = ref(false)
const summaryText = ref('')
const showCheckInDialog = ref(false)
const selectedParticipantIds = ref<number[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const checkInLoading = ref(false)

const participantList = computed(() => {
  if (!meeting.value) return []
  return meeting.value.participantNames.map((name, index) => ({
    id: meeting.value!.participantIds[index],
    name,
    department: meeting.value!.participantDepartments?.[index] || ''
  }))
})

const loadMeetingDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('会议 ID 不能为空')
    router.back()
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
  const id = route.query.id as string
  if (!id) return

  try {
    const params = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    const response = await getCheckInRecords(parseInt(id), params)
    checkInRecords.value = response.data || []
    pagination.value.total = response.total || checkInRecords.value.length
  } catch (error) {
    console.error('Error loading check-in records:', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEditSummary = () => {
  showSummaryEdit.value = true
}

const handleSaveSummary = async () => {
  if (!meeting.value) return

  submitLoading.value = true
  try {
    await updateMeetingSummary(meeting.value.id, summaryText.value)
    ElMessage.success('会议纪要保存成功')
    showSummaryEdit.value = false
    await loadMeetingDetail()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving summary:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleCheckIn = async (participantId: number) => {
  if (!meeting.value) return

  try {
    await checkIn(meeting.value.id, {
      participantId,
      checkInType: 'manual'
    })
    ElMessage.success('签到成功')
    await loadCheckInRecords()
    await loadMeetingDetail()
  } catch (error) {
    ElMessage.error('签到失败')
    console.error('Error checking in:', error)
  }
}

const handleBatchCheckIn = async () => {
  if (!meeting.value || selectedParticipantIds.value.length === 0) {
    ElMessage.warning('请选择要签到的参会人员')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要为选中的 ${selectedParticipantIds.value.length} 名参会人员进行签到吗？`,
      '批量签到确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await batchCheckIn(meeting.value.id, selectedParticipantIds.value)
    ElMessage.success('批量签到成功')
    showCheckInDialog.value = false
    selectedParticipantIds.value = []
    await loadCheckInRecords()
    await loadMeetingDetail()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量签到失败')
      console.error('Error batch checking in:', error)
    }
  }
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadCheckInRecords()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadCheckInRecords()
}

const formatDateTime = (date: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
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
    training: '培训',
    interview: '面试',
    video: '视频会议',
    other: '其他'
  }
  return map[type] || type
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    scheduled: 'status-scheduled',
    in_progress: 'status-in-progress',
    completed: 'status-completed',
    cancelled: 'status-cancelled'
  }
  return map[status] || ''
}

const openCheckInDialog = () => {
  showCheckInDialog.value = true
  selectedParticipantIds.value = []
}

onMounted(() => {
  loadMeetingDetail()
  loadCheckInRecords()
})
</script>

<template>
  <div class="meeting-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/meeting' }">会议管理</el-breadcrumb-item>
      <el-breadcrumb-item>会议详情</el-breadcrumb-item>
    </el-breadcrumb>

    <div v-loading="loading" class="detail-content">
      <template v-if="meeting">
        <el-card shadow="hover" class="info-card">
          <template #header>
            <div class="card-header">
              <span>会议信息</span>
              <el-button @click="handleBack">
                <el-icon><ArrowLeft /></el-icon> 返回
              </el-button>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="会议 ID">{{ meeting.id }}</el-descriptions-item>
            <el-descriptions-item label="会议主题">{{ meeting.theme }}</el-descriptions-item>
            <el-descriptions-item label="会议类型">{{ getTypeLabel(meeting.type) }}</el-descriptions-item>
            <el-descriptions-item label="会议室">{{ meeting.roomName }}</el-descriptions-item>
            <el-descriptions-item label="组织者">{{ meeting.organizerName }}</el-descriptions-item>
            <el-descriptions-item label="组织部门">{{ meeting.organizerDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="开始时间">{{ formatDateTime(meeting.startTime) }}</el-descriptions-item>
            <el-descriptions-item label="结束时间">{{ formatDateTime(meeting.endTime) }}</el-descriptions-item>
            <el-descriptions-item label="参会人数">{{ meeting.attendeeCount }}</el-descriptions-item>
            <el-descriptions-item label="签到人数">{{ meeting.checkInCount }}</el-descriptions-item>
            <el-descriptions-item label="签到率">{{ meeting.checkInRate ? `${(meeting.checkInRate * 100).toFixed(1)}%` : '-' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <span :class="['status-tag', getStatusClass(meeting.status)]">
                {{ getStatusLabel(meeting.status) }}
              </span>
            </el-descriptions-item>
          </el-descriptions>

          <div v-if="meeting.content" class="section">
            <h4>会议内容</h4>
            <p class="content-text">{{ meeting.content }}</p>
          </div>
        </el-card>

        <el-card shadow="hover" class="summary-card">
          <template #header>
            <div class="card-header">
              <span>会议纪要</span>
              <el-button
                v-if="!showSummaryEdit && meeting.status !== 'cancelled'"
                type="primary"
                :icon="Edit"
                @click="handleEditSummary"
              >
                编辑纪要
              </el-button>
              <template v-else>
                <el-button @click="showSummaryEdit = false">取消</el-button>
                <el-button
                  type="primary"
                  :icon="Save"
                  :loading="submitLoading"
                  @click="handleSaveSummary"
                >
                  保存
                </el-button>
              </template>
            </div>
          </template>

          <template v-if="showSummaryEdit">
            <el-input
              v-model="summaryText"
              type="textarea"
              :rows="8"
              placeholder="请输入会议纪要内容"
              maxlength="5000"
              show-word-limit
            />
          </template>
          <template v-else>
            <div class="summary-content">
              {{ meeting.summary || '暂无会议纪要' }}
            </div>
          </template>
        </el-card>

        <el-card shadow="hover" class="participants-card">
          <template #header>
            <div class="card-header">
              <span>
                <el-icon><User /></el-icon>
                参会人员 ({{ participantList.length }})
              </span>
              <el-button
                type="primary"
                :icon="Check"
                @click="openCheckInDialog"
                :disabled="meeting.status === 'cancelled' || meeting.status === 'completed'"
              >
                批量签到
              </el-button>
            </div>
          </template>

          <el-table :data="participantList" stripe>
            <el-table-column label="姓名" min-width="150">
              <template #default="{ row }">
                {{ row.name }}
              </template>
            </el-table-column>
            <el-table-column label="部门" min-width="150">
              <template #default="{ row }">
                {{ row.department || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="签到状态" width="120">
              <template #default="{ row }">
                <el-tag
                  v-if="checkInRecords.some(r => r.participantId === row.id)"
                  type="success"
                  size="small"
                >
                  已签到
                </el-tag>
                <el-tag v-else type="info" size="small">未签到</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="!checkInRecords.some(r => r.participantId === row.id)"
                  type="primary"
                  size="small"
                  @click="handleCheckIn(row.id)"
                  :disabled="meeting.status === 'cancelled'"
                >
                  签到
                </el-button>
                <span v-else class="checked-text">已签到</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-card shadow="hover" class="checkin-records-card">
          <template #header>
            <span>签到记录</span>
          </template>

          <el-table :data="checkInRecords" stripe>
            <el-table-column prop="participantName" label="姓名" width="120" />
            <el-table-column prop="participantDepartment" label="部门" width="150" />
            <el-table-column label="签到时间" width="180">
              <template #default="{ row }">
                {{ formatDateTime(row.checkInTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="checkInType" label="签到方式" width="120">
              <template #default="{ row }">
                {{ row.checkInType === 'qr_code' ? '二维码' : row.checkInType === 'face_recognition' ? '人脸识别' : '手动' }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag
                  v-if="row.status === 'present'"
                  type="success"
                  size="small"
                >
                  正常
                </el-tag>
                <el-tag v-else-if="row.status === 'late'" type="warning" size="small">
                  迟到
                </el-tag>
                <el-tag v-else-if="row.status === 'leave_early'" type="info" size="small">
                  早退
                </el-tag>
                <el-tag v-else type="danger" size="small">缺席</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />
          </el-table>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="pagination.current"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[10, 20, 50]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="handlePageChange"
              @size-change="handlePageSizeChange"
            />
          </div>
        </el-card>
      </template>
    </div>

    <el-dialog
      v-model="showCheckInDialog"
      title="批量签到"
      width="500px"
    >
      <div class="checkin-dialog-content">
        <p class="dialog-hint">请选择要签到的参会人员：</p>
        <el-checkbox-group v-model="selectedParticipantIds">
          <div
            v-for="person in participantList"
            :key="person.id"
            class="participant-checkbox"
          >
            <el-checkbox :label="person.id">
              {{ person.name }}
              <span class="department-text">{{ person.department || '' }}</span>
            </el-checkbox>
          </div>
        </el-checkbox-group>
      </div>
      <template #footer>
        <el-button @click="showCheckInDialog = false">取消</el-button>
        <el-button type="primary" @click="handleBatchCheckIn">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.meeting-detail {
  padding: 0;
}

.detail-content {
  margin-top: 20px;
}

.info-card,
.summary-card,
.participants-card,
.checkin-records-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section {
  margin-top: 20px;
}

.section h4 {
  margin-bottom: 12px;
  color: #303133;
  font-size: 16px;
}

.content-text {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}

.summary-content {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
  min-height: 100px;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-scheduled {
  background-color: #ecf5ff;
  color: #409eff;
}

.status-in-progress {
  background-color: #e6f7ff;
  color: #1890ff;
}

.status-completed {
  background-color: #e1f3d8;
  color: #67c23a;
}

.status-cancelled {
  background-color: #fef0f0;
  color: #f56c6c;
}

.checked-text {
  color: #67c23a;
  font-size: 13px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.checkin-dialog-content {
  padding: 10px 0;
}

.dialog-hint {
  margin-bottom: 16px;
  color: #606266;
  font-size: 14px;
}

.participant-checkbox {
  margin-bottom: 12px;
}

.department-text {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

:deep(.el-descriptions__label) {
  width: 120px;
  font-weight: 500;
}
</style>
