<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, User } from '@element-plus/icons-vue'
import type { Meeting } from '@/api/oa'
import { getMeetingById, updateMeetingSummary } from '@/api/oa'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 会议详情
const meeting = ref<Meeting | null>(null)

// 会议纪要
const summary = ref('')

// 获取会议详情
const getMeetingDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('会议 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    meeting.value = await getMeetingById(Number(id))
    summary.value = meeting.value.summary || ''
  } catch (error) {
    console.error('获取会议详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 保存会议纪要
const saveSummary = async () => {
  if (!meeting.value) return
  
  submitting.value = true
  try {
    await updateMeetingSummary(meeting.value.id, summary.value)
    ElMessage.success('保存成功')
    if (meeting.value) {
      meeting.value.summary = summary.value
    }
  } catch (error) {
    console.error('保存会议纪要失败:', error)
  } finally {
    submitting.value = false
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期时间
const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', { 
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取状态名称
const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    scheduled: 'primary',
    in_progress: 'success',
    completed: 'info',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  getMeetingDetail()
})
</script>

<template>
  <div class="meeting-detail">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>会议详情</h2>
        </div>
      </template>

      <div v-if="meeting" class="detail-content">
        <!-- 会议基本信息 -->
        <el-descriptions title="会议信息" :column="2" border>
          <el-descriptions-item label="会议 ID">{{ meeting.id }}</el-descriptions-item>
          <el-descriptions-item label="会议状态">
            <el-tag :type="getStatusType(meeting.status)">
              {{ getStatusName(meeting.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="会议主题" :span="2">{{ meeting.theme }}</el-descriptions-item>
          <el-descriptions-item label="会议内容" :span="2">
            {{ meeting.content || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="会议地点">{{ meeting.location }}</el-descriptions-item>
          <el-descriptions-item label="组织者">{{ meeting.organizerName }}</el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ formatDateTime(meeting.startTime) }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ formatDateTime(meeting.endTime) }}</el-descriptions-item>
        </el-descriptions>

        <!-- 参会人员 -->
        <div class="section">
          <h3><el-icon><User /></el-icon> 参会人员</h3>
          <el-tag
            v-for="(name, index) in meeting.participantNames"
            :key="index"
            style="margin-right: 10px; margin-bottom: 10px"
          >
            {{ name }}
          </el-tag>
          <div v-if="!meeting.participantNames || meeting.participantNames.length === 0" class="empty-text">
            暂无参会人员
          </div>
        </div>

        <!-- 会议纪要 -->
        <div class="section">
          <h3>会议纪要</h3>
          <el-input
            v-model="summary"
            type="textarea"
            :rows="8"
            placeholder="请输入会议纪要"
            :disabled="meeting.status !== 'completed' && meeting.status !== 'in_progress'"
          />
          <el-button
            v-if="meeting.status === 'completed' || meeting.status === 'in_progress'"
            type="primary"
            :loading="submitting"
            @click="saveSummary"
            style="margin-top: 10px"
          >
            保存纪要
          </el-button>
          <div v-if="meeting.summary" class="summary-display">
            <h4>已保存的纪要：</h4>
            <div class="summary-content">{{ meeting.summary }}</div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-detail {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
  flex: 1;
}

.detail-content {
  margin-top: 20px;
}

.section {
  margin-top: 30px;
}

.section h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.empty-text {
  color: #909399;
  font-size: 14px;
}

.summary-display {
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.summary-display h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #606266;
}

.summary-content {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}
</style>
