<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, View, Edit, Delete, Refresh, Calendar, List } from '@element-plus/icons-vue'
import type { Meeting, MeetingQuery, MeetingListResponse } from '@/api/oa'
import { getMeetings, cancelMeeting } from '@/api/oa'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 会议列表数据
const meetingList = ref<Meeting[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive<MeetingQuery>({
  page: 1,
  pageSize: 10,
  status: undefined,
  startDate: undefined,
  endDate: undefined,
  keyword: undefined
})

// 视图模式：list 列表视图，calendar 日历视图
const viewMode = ref<'list' | 'calendar'>('list')

// 状态选项
const statusOptions = [
  { value: 'scheduled', label: '已安排', type: 'primary' },
  { value: 'in_progress', label: '进行中', type: 'success' },
  { value: 'completed', label: '已完成', type: 'info' },
  { value: 'cancelled', label: '已取消', type: 'danger' }
]

// 获取会议列表
const getMeetingList = async () => {
  loading.value = true
  try {
    const res = await getMeetings(queryParams)
    meetingList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取会议列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.status = undefined
  queryParams.startDate = undefined
  queryParams.endDate = undefined
  queryParams.keyword = undefined
  getMeetingList()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getMeetingList()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMeetingList()
}

// 查看详情
const viewDetail = (row: Meeting) => {
  router.push(`/merchant/oa/meetings/detail?id=${row.id}`)
}

// 编辑会议
const handleEdit = (row: Meeting) => {
  router.push(`/merchant/oa/meetings/create?id=${row.id}`)
}

// 取消会议
const handleCancel = async (row: Meeting) => {
  if (row.status !== 'scheduled' && row.status !== 'in_progress') {
    ElMessage.warning('当前状态无法取消')
    return
  }
  
  try {
    await ElMessageBox.confirm('确定要取消该会议吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await cancelMeeting(row.id)
    ElMessage.success('取消成功')
    getMeetingList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('取消会议失败:', error)
    }
  }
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

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

onMounted(() => {
  getMeetingList()
})
</script>

<template>
  <div class="oa-meetings">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>会议管理</h2>
          <div>
            <el-button :icon="viewMode === 'list' ? Calendar : List" circle @click="viewMode = viewMode === 'list' ? 'calendar' : 'list'" />
            <el-button type="primary" :icon="Plus" @click="$router.push('/merchant/oa/meetings/create')">
              创建会议
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 150px"
            value-format="YYYY-MM-DD"
          />
          <span style="margin: 0 10px">-</span>
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 150px"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索会议主题"
            style="width: 200px"
            clearable
            @keyup.enter="getMeetingList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getMeetingList">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 会议列表视图 -->
      <div v-if="viewMode === 'list'">
        <el-table :data="meetingList" v-loading="loading" border stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="theme" label="会议主题" min-width="180" show-overflow-tooltip />
          <el-table-column prop="location" label="会议地点" width="120" />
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
          <el-table-column prop="organizerName" label="组织者" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusOptions.find(opt => opt.value === row.status)?.type">
                {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" :icon="View" @click="viewDetail(row)">
                详情
              </el-button>
              <el-button 
                link 
                type="primary" 
                :icon="Edit" 
                @click="handleEdit(row)"
                v-if="row.status === 'scheduled'"
              >
                编辑
              </el-button>
              <el-button 
                link 
                type="danger" 
                @click="handleCancel(row)"
                v-if="row.status === 'scheduled' || row.status === 'in_progress'"
              >
                取消
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
          style="margin-top: 20px; justify-content: flex-end"
        />
      </div>

      <!-- 会议日历视图 -->
      <div v-else class="calendar-view">
        <el-calendar v-model="queryParams.startDate">
          <template #date-cell="{ data }">
            <div class="calendar-cell" :class="{ 'is-today': data.isSelected }">
              <div class="calendar-date">{{ data.day.split('-').slice(1).join('/') }}</div>
              <div class="calendar-events">
                <div
                  v-for="meeting in meetingList.filter(m => formatDate(m.startTime) === data.day)"
                  :key="meeting.id"
                  class="calendar-event"
                  :class="'status-' + meeting.status"
                  @click.stop="viewDetail(meeting)"
                >
                  {{ meeting.theme }}
                </div>
              </div>
            </div>
          </template>
        </el-calendar>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.oa-meetings {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.calendar-view {
  margin-top: 20px;
}

.calendar-cell {
  min-height: 80px;
  padding: 5px;
}

.calendar-date {
  font-weight: bold;
  margin-bottom: 5px;
}

.calendar-events {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.calendar-event {
  padding: 2px 6px;
  font-size: 12px;
  border-radius: 3px;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: white;
}

.calendar-event.status-scheduled {
  background-color: #409EFF;
}

.calendar-event.status-in_progress {
  background-color: #67C23A;
}

.calendar-event.status-completed {
  background-color: #909399;
}

.calendar-event.status-cancelled {
  background-color: #F56C6C;
}
</style>
