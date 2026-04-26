<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getAttendance,
  getAttendanceStats,
  getOperationUsers,
  type Attendance,
  type AttendanceStats,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, Refresh, Calendar, Clock } from '@element-plus/icons-vue'

const loading = ref(false)
const attendanceList = ref<Attendance[]>([])
const attendanceStats = ref<AttendanceStats[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const statusFilter = ref('')
const dateRange = ref<[Date, Date] | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const statsVisible = ref(false)

const filteredAttendance = computed(() => {
  let result = attendanceList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }
  
  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }
  
  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = dateRange.value[0].getTime()
    const endDate = dateRange.value[1].getTime()
    result = result.filter(item => {
      const itemDate = new Date(item.date).getTime()
      return itemDate >= startDate && itemDate <= endDate
    })
  }
  
  return result
})

const paginatedAttendance = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredAttendance.value.length
  return filteredAttendance.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.name,
    value: user.id.toString()
  }))
})

const statusMap: Record<string, { label: string; type: string }> = {
  normal: { label: '正常', type: 'success' },
  late: { label: '迟到', type: 'warning' },
  early_leave: { label: '早退', type: 'warning' },
  absent: { label: '缺勤', type: 'danger' }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  statusFilter.value = ''
  dateRange.value = null
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewStats = async () => {
  statsVisible.value = true
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.month = `${dateRange.value[0].getFullYear()}-${String(dateRange.value[0].getMonth() + 1).padStart(2, '0')}`
    }
    const data = await getAttendanceStats(params)
    attendanceStats.value = data
  } catch (error) {
    ElMessage.error('加载考勤统计失败')
  } finally {
    loading.value = false
  }
}

const loadAttendance = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0].toISOString().split('T')[0]
      params.endDate = dateRange.value[1].toISOString().split('T')[0]
    }
    const data = await getAttendance(params)
    attendanceList.value = data
    pagination.value.total = data.length
  } catch (error) {
    ElMessage.error('加载考勤记录失败')
  } finally {
    loading.value = false
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data
  } catch (error) {
    ElMessage.error('加载用户列表失败')
  }
}

onMounted(() => {
  loadUsers()
  loadAttendance()
})
</script>

<template>
  <div class="operation-attendance-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>考勤管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入人员姓名"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="人员筛选">
          <el-select
            v-model="userFilter"
            placeholder="全部人员"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in userOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态筛选">
          <el-select
            v-model="statusFilter"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="正常" value="normal" />
            <el-option label="迟到" value="late" />
            <el-option label="早退" value="early_leave" />
            <el-option label="缺勤" value="absent" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
            @change="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="info" @click="handleViewStats">
            <el-icon><Calendar /></el-icon> 考勤统计
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedAttendance"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="人员" min-width="120" />
        <el-table-column prop="date" label="日期" width="120">
          <template #default="{ row }">
            {{ new Date(row.date).toLocaleDateString('zh-CN') }}
          </template>
        </el-table-column>
        <el-table-column prop="checkInTime" label="上班打卡" width="160">
          <template #default="{ row }">
            <span v-if="row.checkInTime">
              <el-icon><Clock /></el-icon>
              {{ row.checkInTime }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="checkOutTime" label="下班打卡" width="160">
          <template #default="{ row }">
            <span v-if="row.checkOutTime">
              <el-icon><Clock /></el-icon>
              {{ row.checkOutTime }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="workHours" label="工作时长" width="100">
          <template #default="{ row }">
            {{ row.workHours ? `${row.workHours}小时` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="statusMap[row.status]?.type || 'info'"
              size="small"
            >
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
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

    <el-dialog
      v-model="statsVisible"
      title="考勤统计"
      width="800px"
    >
      <el-table
        :data="attendanceStats"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="userName" label="人员" min-width="120" />
        <el-table-column prop="month" label="月份" width="120" />
        <el-table-column prop="workDays" label="出勤天数" width="100" />
        <el-table-column prop="lateDays" label="迟到天数" width="100">
          <template #default="{ row }">
            <el-tag type="warning" size="small">{{ row.lateDays }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="earlyLeaveDays" label="早退天数" width="100">
          <template #default="{ row }">
            <el-tag type="warning" size="small">{{ row.earlyLeaveDays }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="absentDays" label="缺勤天数" width="100">
          <template #default="{ row }">
            <el-tag type="danger" size="small">{{ row.absentDays }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalWorkHours" label="总工时" width="100">
          <template #default="{ row }">
            {{ row.totalWorkHours }}小时
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.operation-attendance-management {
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

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
