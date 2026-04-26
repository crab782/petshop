<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMeetingList,
  cancelMeeting,
  type Meeting,
  type MeetingStatus,
  type MeetingType
} from '@/api/admin/oa/meeting'
import { Plus, Search, Refresh, View, Close } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const meetingList = ref<Meeting[]>([])
const searchQuery = ref('')
const filterStatus = ref('')
const filterType = ref('')
const dateRange = ref<[string, string] | null>(null)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'scheduled', label: '已安排' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const typeOptions = [
  { value: '', label: '全部' },
  { value: 'internal', label: '内部会议' },
  { value: 'external', label: '外部会议' },
  { value: 'training', label: '培训' },
  { value: 'interview', label: '面试' },
  { value: 'video', label: '视频会议' },
  { value: 'other', label: '其他' }
]

const filteredList = ref<Meeting[]>([])

const handleSearch = () => {
  let result = meetingList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(meeting =>
      meeting.theme.toLowerCase().includes(query) ||
      meeting.organizerName.toLowerCase().includes(query) ||
      meeting.roomName.toLowerCase().includes(query)
    )
  }
  if (filterStatus.value) {
    result = result.filter(meeting => meeting.status === filterStatus.value)
  }
  if (filterType.value) {
    result = result.filter(meeting => meeting.type === filterType.value)
  }
  if (dateRange.value && dateRange.value.length === 2) {
    const start = new Date(dateRange.value[0]).getTime()
    const end = new Date(dateRange.value[1]).getTime()
    result = result.filter(meeting => {
      const meetingTime = new Date(meeting.startTime).getTime()
      return meetingTime >= start && meetingTime <= end
    })
  }
  filteredList.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterStatus.value = ''
  filterType.value = ''
  dateRange.value = null
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  handleSearch()
}

const loadMeetings = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    if (filterType.value) {
      params.type = filterType.value
    }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const response = await getMeetingList(params)
    meetingList.value = response.data || []
    filteredList.value = meetingList.value
    pagination.value.total = response.total || meetingList.value.length
  } catch (error) {
    ElMessage.error('加载会议列表失败')
    console.error('Error loading meetings:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: Meeting) => {
  router.push({
    path: '/admin/oa/meeting/detail',
    query: { id: row.id }
  })
}

const handleCreateMeeting = () => {
  router.push('/admin/oa/meeting/create')
}

const handleCancelMeeting = async (row: Meeting) => {
  if (row.status === 'completed' || row.status === 'cancelled') {
    ElMessage.warning('当前状态的会议无法取消')
    return
  }

  const reason = await ElMessageBox.prompt('请输入取消原因', '取消会议', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入取消原因',
    type: 'warning'
  }).catch(() => null)

  if (!reason) return

  try {
    await cancelMeeting(row.id, reason.value)
    ElMessage.success('取消成功')
    loadMeetings()
  } catch (error) {
    ElMessage.error('取消失败')
    console.error('Error canceling meeting:', error)
  }
}

const getStatusLabel = (status: MeetingStatus) => {
  const map: Record<MeetingStatus, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: MeetingStatus) => {
  const map: Record<MeetingStatus, string> = {
    scheduled: 'status-scheduled',
    in_progress: 'status-in-progress',
    completed: 'status-completed',
    cancelled: 'status-cancelled'
  }
  return map[status] || ''
}

const getTypeLabel = (type: MeetingType) => {
  const map: Record<MeetingType, string> = {
    internal: '内部会议',
    external: '外部会议',
    training: '培训',
    interview: '面试',
    video: '视频会议',
    other: '其他'
  }
  return map[type] || type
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

onMounted(() => {
  loadMeetings()
})
</script>

<template>
  <div class="meeting-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会议管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入会议主题/组织者/会议室"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="会议状态">
          <el-select
            v-model="filterStatus"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="会议类型">
          <el-select
            v-model="filterType"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="toolbar">
        <el-button type="primary" :icon="Plus" @click="handleCreateMeeting">
          创建会议
        </el-button>
        <div class="statistics">
          <span class="stat-item">
            总会议数：<strong>{{ filteredList.length }}</strong>
          </span>
          <span class="stat-item">
            进行中：<strong>{{ filteredList.filter(m => m.status === 'in_progress').length }}</strong>
          </span>
          <span class="stat-item">
            待开始：<strong>{{ filteredList.filter(m => m.status === 'scheduled').length }}</strong>
          </span>
        </div>
      </div>

      <el-table
        :data="filteredList.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="会议 ID" width="80" />
        <el-table-column prop="theme" label="会议主题" min-width="180" show-overflow-tooltip />
        <el-table-column prop="type" label="会议类型" width="120">
          <template #default="{ row }">
            {{ getTypeLabel(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="roomName" label="会议室" width="120" />
        <el-table-column prop="organizerName" label="组织者" width="120" />
        <el-table-column prop="startTime" label="开始时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="attendeeCount" label="参会人数" width="100" />
        <el-table-column prop="checkInRate" label="签到率" width="100">
          <template #default="{ row }">
            {{ row.checkInRate ? `${(row.checkInRate * 100).toFixed(1)}%` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', getStatusClass(row.status)]">
              {{ getStatusLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'scheduled' || row.status === 'in_progress'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleCancelMeeting(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.statistics {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-item {
  font-size: 14px;
  color: #606266;
}

.stat-item strong {
  color: #409eff;
  font-weight: 600;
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

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .statistics {
    width: 100%;
  }
}
</style>
