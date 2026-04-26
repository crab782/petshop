<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElCard,
  ElPagination,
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
  ElCol,
  ElDatePicker,
  ElRadio,
  ElRadioGroup
} from 'element-plus'
import {
  Search,
  Refresh,
  Plus,
  Warning,
  CircleCheck,
  CircleClose,
  TrendCharts
} from '@element-plus/icons-vue'
import { getServiceExceptions, reportServiceException, handleServiceException } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

interface ExceptionItem {
  id: number
  recordId?: number
  exceptionType: string
  description: string
  severityLevel: string
  reporterId: number
  reportTime: string
  handlerId?: number
  handlePlan?: string
  handleProcess?: string
  handleResult?: string
  status: string
}

const exceptions = ref<ExceptionItem[]>([])
const loading = ref(false)
const reportDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentException = ref<ExceptionItem | null>(null)

const reportForm = ref({
  exceptionType: '',
  description: '',
  severityLevel: 'medium',
  recordId: undefined
})

const handleForm = ref({
  handlePlan: '',
  handleProcess: '',
  handleResult: '',
  status: 'resolved'
})

const searchKeyword = ref('')
const filterType = ref('all')
const filterSeverity = ref('all')
const filterStatus = ref('all')
const dateRange = ref<[string, string] | null>(null)

const page = ref(1)
const pageSize = ref(10)

const exceptionTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'service_quality', label: '服务质量' },
  { value: 'customer_complaint', label: '客户投诉' },
  { value: 'staff_operation', label: '员工操作' },
  { value: 'equipment', label: '设备故障' },
  { value: 'other', label: '其他' }
]

const severityLevelOptions = [
  { value: 'all', label: '全部' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'critical', label: '严重' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'processing', label: '处理中' },
  { value: 'resolved', label: '已解决' },
  { value: 'closed', label: '已关闭' }
]

const filteredExceptions = computed(() => {
  let result = exceptions.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.description.toLowerCase().includes(keyword) ||
      item.exceptionType.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value !== 'all') {
    result = result.filter(item => item.exceptionType === filterType.value)
  }

  if (filterSeverity.value !== 'all') {
    result = result.filter(item => item.severityLevel === filterSeverity.value)
  }

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => {
      const reportDate = dayjs(item.reportTime)
      return reportDate.isAfter(dayjs(start).subtract(1, 'day')) && reportDate.isBefore(dayjs(end).add(1, 'day'))
    })
  }

  return result
})

const paginatedExceptions = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredExceptions.value.slice(start, end)
})

const totalCount = computed(() => filteredExceptions.value.length)

const stats = computed(() => {
  const total = exceptions.value.length
  const pending = exceptions.value.filter(e => e.status === 'pending').length
  const processing = exceptions.value.filter(e => e.status === 'processing').length
  const resolved = exceptions.value.filter(e => e.status === 'resolved').length
  const critical = exceptions.value.filter(e => e.severityLevel === 'critical').length

  return {
    total,
    pending,
    processing,
    resolved,
    critical,
    resolutionRate: total > 0 ? ((resolved / total) * 100).toFixed(1) : '0'
  }
})

const severityDistribution = computed(() => {
  const low = exceptions.value.filter(e => e.severityLevel === 'low').length
  const medium = exceptions.value.filter(e => e.severityLevel === 'medium').length
  const high = exceptions.value.filter(e => e.severityLevel === 'high').length
  const critical = exceptions.value.filter(e => e.severityLevel === 'critical').length

  return [
    { label: '低', value: low, color: '#909399' },
    { label: '中', value: medium, color: '#e6a23c' },
    { label: '高', value: high, color: '#f56c6c' },
    { label: '严重', value: critical, color: '#722ed1' }
  ]
})

const getSeverityTag = (severity: string) => {
  const map: Record<string, { type: 'info' | 'warning' | 'danger'; text: string }> = {
    low: { type: 'info', text: '低' },
    medium: { type: 'warning', text: '中' },
    high: { type: 'danger', text: '高' },
    critical: { type: 'danger', text: '严重' }
  }
  return map[severity] || { type: 'info', text: '未知' }
}

const getStatusTag = (status: string) => {
  const map: Record<string, { type: 'warning' | 'primary' | 'success' | 'info'; text: string }> = {
    pending: { type: 'warning', text: '待处理' },
    processing: { type: 'primary', text: '处理中' },
    resolved: { type: 'success', text: '已解决' },
    closed: { type: 'info', text: '已关闭' }
  }
  return map[status] || { type: 'info', text: '未知' }
}

const getExceptionTypeName = (type: string) => {
  const map: Record<string, string> = {
    service_quality: '服务质量',
    customer_complaint: '客户投诉',
    staff_operation: '员工操作',
    equipment: '设备故障',
    other: '其他'
  }
  return map[type] || type
}

const fetchExceptions = async () => {
  loading.value = true
  try {
    const res = await getServiceExceptions({
      page: 0,
      size: 1000,
      sortBy: 'reportTime',
      sortDir: 'desc'
    })

    if (res && res.list) {
      exceptions.value = res.list.map((item: any) => ({
        id: item.id,
        recordId: item.recordId,
        exceptionType: item.exceptionType || 'other',
        description: item.description || '',
        severityLevel: item.severityLevel || 'medium',
        reporterId: item.reporterId || 0,
        reportTime: item.reportTime,
        handlerId: item.handlerId,
        handlePlan: item.handlePlan,
        handleProcess: item.handleProcess,
        handleResult: item.handleResult,
        status: item.status || 'pending'
      }))
    } else {
      exceptions.value = []
    }
  } catch (error) {
    console.error('获取服务异常数据失败:', error)
    ElMessage.error('获取服务异常数据失败，请稍后重试')
    exceptions.value = []
  } finally {
    loading.value = false
  }
}

const handleReport = () => {
  reportForm.value = {
    exceptionType: '',
    description: '',
    severityLevel: 'medium',
    recordId: undefined
  }
  reportDialogVisible.value = true
}

const submitReport = async () => {
  if (!reportForm.value.exceptionType) {
    ElMessage.warning('请选择异常类型')
    return
  }
  if (!reportForm.value.description) {
    ElMessage.warning('请填写异常描述')
    return
  }

  try {
    await reportServiceException(reportForm.value)
    ElMessage.success('异常上报成功')
    reportDialogVisible.value = false
    fetchExceptions()
  } catch (error) {
    console.error('上报异常失败:', error)
    ElMessage.error('上报异常失败，请稍后重试')
  }
}

const handleProcess = (row: ExceptionItem) => {
  currentException.value = row
  handleForm.value = {
    handlePlan: row.handlePlan || '',
    handleProcess: row.handleProcess || '',
    handleResult: row.handleResult || '',
    status: row.status || 'processing'
  }
  handleDialogVisible.value = true
}

const submitHandle = async () => {
  if (!currentException.value) return
  if (!handleForm.value.handlePlan) {
    ElMessage.warning('请填写处理方案')
    return
  }

  try {
    await handleServiceException(currentException.value.id, handleForm.value)
    ElMessage.success('异常处理成功')
    handleDialogVisible.value = false
    fetchExceptions()
  } catch (error) {
    console.error('处理异常失败:', error)
    ElMessage.error('处理异常失败，请稍后重试')
  }
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterType.value = 'all'
  filterSeverity.value = 'all'
  filterStatus.value = 'all'
  dateRange.value = null
  page.value = 1
}

onMounted(() => {
  fetchExceptions()
})
</script>

<template>
  <div class="service-exceptions">
    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-statistic title="异常总数" :value="stats.total">
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="待处理" :value="stats.pending">
            <template #prefix>
              <el-icon style="color: #e6a23c"><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="处理中" :value="stats.processing">
            <template #prefix>
              <el-icon style="color: #409eff"><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="已解决" :value="stats.resolved">
            <template #prefix>
              <el-icon style="color: #67c23a"><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="严重异常" :value="stats.critical">
            <template #prefix>
              <el-icon style="color: #f56c6c"><CircleClose /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="解决率" :value="`${stats.resolutionRate}%`">
            <template #prefix>
              <el-icon><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span class="card-title">异常严重程度分布</span>
          </template>
          <div class="severity-container">
            <div v-for="(item, index) in severityDistribution" :key="index" class="severity-item">
              <div class="severity-label" :style="{ color: item.color }">{{ item.label }}</div>
              <div class="severity-value">{{ item.value }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="exceptions-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">服务异常管理</span>
          <div class="header-actions">
            <el-button type="warning" :icon="Plus" @click="handleReport">
              上报异常
            </el-button>
            <el-button type="primary" :icon="Refresh" @click="fetchExceptions">刷新</el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索异常描述/类型"
          style="width: 200px"
          clearable
          @keyup.enter="page = 1"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-model="filterType"
          placeholder="异常类型"
          style="width: 140px"
          clearable
          @change="page = 1"
        >
          <el-option
            v-for="option in exceptionTypeOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select
          v-model="filterSeverity"
          placeholder="严重程度"
          style="width: 120px"
          clearable
          @change="page = 1"
        >
          <el-option
            v-for="option in severityLevelOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select
          v-model="filterStatus"
          placeholder="处理状态"
          style="width: 120px"
          clearable
          @change="page = 1"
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
          @change="page = 1"
        />
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedExceptions" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="异常 ID" width="80" />
        <el-table-column prop="exceptionType" label="异常类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ getExceptionTypeName(row.exceptionType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="异常描述" min-width="250" show-overflow-tooltip />
        <el-table-column label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTag(row.severityLevel).type" size="small">
              {{ getSeverityTag(row.severityLevel).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportTime" label="上报时间" width="160">
          <template #default="{ row }">
            {{ row.reportTime ? dayjs(row.reportTime).format('YYYY-MM-DD HH:mm') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status).type" size="small">
              {{ getStatusTag(row.status).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handlerId" label="处理人 ID" width="100" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending' || row.status === 'processing'"
              type="primary"
              size="small"
              link
              @click="handleProcess(row)"
            >
              处理
            </el-button>
            <el-button
              type="info"
              size="small"
              link
              @click="ElMessage.info('详情功能开发中...')"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无服务异常数据" />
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

    <!-- 上报异常对话框 -->
    <el-dialog
      v-model="reportDialogVisible"
      title="上报服务异常"
      width="600px"
    >
      <el-form :model="reportForm" label-width="100px">
        <el-form-item label="异常类型" required>
          <el-select v-model="reportForm.exceptionType" placeholder="请选择异常类型" style="width: 100%">
            <el-option
              v-for="option in exceptionTypeOptions.filter(o => o.value !== 'all')"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关联记录">
          <el-input v-model="reportForm.recordId" placeholder="请输入关联服务记录 ID（选填）" />
        </el-form-item>
        <el-form-item label="严重程度" required>
          <el-radio-group v-model="reportForm.severityLevel">
            <el-radio label="low">低</el-radio>
            <el-radio label="medium">中</el-radio>
            <el-radio label="high">高</el-radio>
            <el-radio label="critical">严重</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="异常描述" required>
          <el-input
            v-model="reportForm.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述异常情况"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reportDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="submitReport">提交上报</el-button>
      </template>
    </el-dialog>

    <!-- 处理异常对话框 -->
    <el-dialog
      v-model="handleDialogVisible"
      title="处理服务异常"
      width="700px"
    >
      <el-form :model="handleForm" label-width="100px">
        <el-form-item label="异常类型">
          <span>{{ currentException ? getExceptionTypeName(currentException.exceptionType) : '-' }}</span>
        </el-form-item>
        <el-form-item label="异常描述">
          <span>{{ currentException?.description || '-' }}</span>
        </el-form-item>
        <el-form-item label="严重程度">
          <el-tag v-if="currentException" :type="getSeverityTag(currentException.severityLevel).type">
            {{ getSeverityTag(currentException.severityLevel).text }}
          </el-tag>
        </el-form-item>
        <el-form-item label="处理方案" required>
          <el-input
            v-model="handleForm.handlePlan"
            type="textarea"
            :rows="3"
            placeholder="请输入处理方案"
          />
        </el-form-item>
        <el-form-item label="处理过程">
          <el-input
            v-model="handleForm.handleProcess"
            type="textarea"
            :rows="3"
            placeholder="请输入处理过程"
          />
        </el-form-item>
        <el-form-item label="处理结果">
          <el-input
            v-model="handleForm.handleResult"
            type="textarea"
            :rows="3"
            placeholder="请输入处理结果"
          />
        </el-form-item>
        <el-form-item label="处理状态" required>
          <el-radio-group v-model="handleForm.status">
            <el-radio label="processing">处理中</el-radio>
            <el-radio label="resolved">已解决</el-radio>
            <el-radio label="closed">已关闭</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitHandle">提交处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-exceptions {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.exceptions-card {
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

.severity-container {
  display: flex;
  justify-content: space-around;
  padding: 20px 0;
}

.severity-item {
  text-align: center;
}

.severity-label {
  font-size: 16px;
  margin-bottom: 8px;
  font-weight: 600;
}

.severity-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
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
