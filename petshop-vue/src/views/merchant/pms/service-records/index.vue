<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElCard,
  ElPagination,
  ElDatePicker,
  ElEmpty,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElDialog,
  ElForm,
  ElFormItem,
  ElIcon,
  ElStatistic,
  ElRow,
  ElCol
} from 'element-plus'
import {
  Search,
  Refresh,
  Download,
  Plus,
  View,
  Edit,
  Delete,
  Check,
  Close
} from '@element-plus/icons-vue'
import {
  getServiceRecords,
  updateServiceRecord,
  type ServiceRecordDTO
} from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

const router = useRouter()
const serviceRecords = ref<ServiceRecordDTO[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const currentRecord = ref<ServiceRecordDTO | null>(null)

const searchKeyword = ref('')
const searchStatus = ref('all')
const dateRange = ref<[string, string] | null>(null)

const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const filteredRecords = computed(() => {
  let result = serviceRecords.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.recordNo?.toLowerCase().includes(keyword) ||
      item.userName?.toLowerCase().includes(keyword) ||
      item.petName?.toLowerCase().includes(keyword) ||
      item.serviceItemName?.toLowerCase().includes(keyword) ||
      item.technicianName?.toLowerCase().includes(keyword)
    )
  }

  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => {
      const recordDate = dayjs(item.startTime)
      return recordDate.isAfter(dayjs(start).subtract(1, 'day')) && recordDate.isBefore(dayjs(end).add(1, 'day'))
    })
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

const totalCount = computed(() => filteredRecords.value.length)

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

const fetchServiceRecords = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: page.value - 1,
      size: pageSize.value,
      sortBy: 'createdAt',
      sortDir: 'desc',
      status: searchStatus.value !== 'all' ? searchStatus.value : undefined,
      keyword: searchKeyword.value || undefined
    })
    
    if (res && res.list) {
      serviceRecords.value = res.list
      total.value = res.total || 0
    } else {
      serviceRecords.value = []
      total.value = 0
    }
  } catch (error) {
    console.error('获取服务记录列表失败:', error)
    ElMessage.error('获取服务记录列表失败，请稍后重试')
    serviceRecords.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: ServiceRecordDTO) => {
  router.push(`/merchant/pms/service-records/detail?id=${row.id}`)
}

const handleComplete = async (row: ServiceRecordDTO) => {
  try {
    await updateServiceRecord(row.id, {
      endTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      status: 'completed'
    })
    ElMessage.success('服务已完成')
    fetchServiceRecords()
  } catch (error) {
    console.error('完成服务失败:', error)
    ElMessage.error('完成服务失败，请稍后重试')
  }
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
  fetchServiceRecords()
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
  fetchServiceRecords()
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchStatus.value = 'all'
  dateRange.value = null
  page.value = 1
  fetchServiceRecords()
}

const goToCreateRecord = () => {
  router.push('/merchant/pms/service-records/create')
}

const exportRecords = () => {
  const data = filteredRecords.value
  if (data.length === 0) {
    ElMessage.warning('没有可导出的数据')
    return
  }

  const headers = ['记录编号', '预约编号', '用户名称', '宠物名称', '服务名称', '技师', '开始时间', '结束时间', '时长 (分钟)', '状态', '质量评分']
  const rows = data.map(item => [
    item.recordNo || '-',
    item.appointmentNo || '-',
    item.userName || '-',
    item.petName || '-',
    item.serviceItemName || '-',
    item.technicianName || '-',
    dayjs(item.startTime).format('YYYY-MM-DD HH:mm:ss'),
    item.endTime ? dayjs(item.endTime).format('YYYY-MM-DD HH:mm:ss') : '-',
    item.actualDuration || '-',
    getStatusText(item.status),
    item.qualityScore ? item.qualityScore.toFixed(1) : '-'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `服务记录_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchServiceRecords()
})
</script>

<template>
  <div class="service-records">
    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="总记录数" :value="totalCount">
            <template #prefix>
              <el-icon><View /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="进行中" :value="serviceRecords.filter(r => r.status === 'in_progress').length">
            <template #prefix>
              <el-icon><Refresh /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="已完成" :value="serviceRecords.filter(r => r.status === 'completed').length">
            <template #prefix>
              <el-icon><Check /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均评分" :value="serviceRecords.filter(r => r.qualityScore).length > 0 ? (serviceRecords.filter(r => r.qualityScore).reduce((sum, r) => sum + (r.qualityScore || 0), 0) / serviceRecords.filter(r => r.qualityScore).length).toFixed(1) : '0.0'">
            <template #prefix>
              <el-icon><Edit /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="records-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">服务记录管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="goToCreateRecord">
              添加记录
            </el-button>
            <el-button type="primary" :icon="Refresh" @click="fetchServiceRecords">刷新</el-button>
            <el-button type="success" :icon="Download" @click="exportRecords">
              导出
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索记录编号/用户/宠物/服务/技师"
          style="width: 200px"
          clearable
          @keyup.enter="fetchServiceRecords"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-model="searchStatus"
          placeholder="状态筛选"
          style="width: 120px"
          clearable
          @change="fetchServiceRecords"
        >
          <el-option
            v-for="option in statusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 240px"
          @change="fetchServiceRecords"
        />
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedRecords" v-loading="loading" style="width: 100%">
        <el-table-column prop="recordNo" label="记录编号" width="120" />
        <el-table-column prop="appointmentNo" label="预约编号" width="120" />
        <el-table-column prop="userName" label="用户名称" width="100" />
        <el-table-column prop="petName" label="宠物名称" width="100" />
        <el-table-column prop="serviceItemName" label="服务名称" min-width="150" />
        <el-table-column prop="technicianName" label="技师" width="100" />
        <el-table-column label="开始时间" width="160">
          <template #default="{ row }">
            {{ dayjs(row.startTime).format('YYYY-MM-DD HH:mm') }}
          </template>
        </el-table-column>
        <el-table-column label="结束时间" width="160">
          <template #default="{ row }">
            {{ row.endTime ? dayjs(row.endTime).format('YYYY-MM-DD HH:mm') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="时长 (分钟)" width="100">
          <template #default="{ row }">
            {{ row.actualDuration || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="质量评分" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.qualityScore" type="success" size="small">
              {{ row.qualityScore.toFixed(1) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'in_progress'"
              type="success"
              size="small"
              link
              @click="handleComplete(row)"
            >
              完成
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无服务记录数据" />
        </template>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.service-records {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.records-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
}
</style>
