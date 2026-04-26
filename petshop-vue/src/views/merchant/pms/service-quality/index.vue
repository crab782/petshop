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
  ElProgress,
  ElIcon,
  ElStatistic,
  ElRow,
  ElCol,
  ElDatePicker,
  ElRadio,
  ElRadioGroup,
  ElCheckbox,
  ElCheckboxGroup
} from 'element-plus'
import {
  Search,
  Refresh,
  Plus,
  View,
  TrendCharts,
  PieChart,
  Warning
} from '@element-plus/icons-vue'
import { getServiceRecords, getQualityChecks, createQualityCheck } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

interface QualityCheckItem {
  id: number
  recordId: number
  recordNo: string
  serviceName: string
  technicianName: string
  checkDate: string
  checkType: string
  totalScore: number
  passStatus: number
  inspectorId: number
  issuesFound?: string
}

const qualityChecks = ref<QualityCheckItem[]>([])
const loading = ref(false)
const addDialogVisible = ref(false)
const currentRecordId = ref<number | null>(null)

const searchKeyword = ref('')
const checkType = ref('all')
const passStatus = ref('all')
const dateRange = ref<[string, string] | null>(null)

const page = ref(1)
const pageSize = ref(10)

const checkTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'routine', label: '常规检查' },
  { value: 'spot', label: '抽查' },
  { value: 'complaint', label: '投诉检查' }
]

const passStatusOptions = [
  { value: 'all', label: '全部' },
  { value: '1', label: '通过' },
  { value: '2', label: '不通过' },
  { value: '3', label: '待复查' }
]

const filteredChecks = computed(() => {
  let result = qualityChecks.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.recordNo?.toLowerCase().includes(keyword) ||
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.technicianName?.toLowerCase().includes(keyword)
    )
  }

  if (checkType.value !== 'all') {
    result = result.filter(item => item.checkType === checkType.value)
  }

  if (passStatus.value !== 'all') {
    result = result.filter(item => item.passStatus.toString() === passStatus.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => {
      const checkDate = dayjs(item.checkDate)
      return checkDate.isAfter(dayjs(start).subtract(1, 'day')) && checkDate.isBefore(dayjs(end).add(1, 'day'))
    })
  }

  return result
})

const paginatedChecks = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredChecks.value.slice(start, end)
})

const totalCount = computed(() => filteredChecks.value.length)

const stats = computed(() => {
  const total = qualityChecks.value.length
  const passed = qualityChecks.value.filter(c => c.passStatus === 1).length
  const failed = qualityChecks.value.filter(c => c.passStatus === 2).length
  const pending = qualityChecks.value.filter(c => c.passStatus === 3).length
  const avgScore = total > 0
    ? qualityChecks.value.reduce((sum, c) => sum + c.totalScore, 0) / total
    : 0

  return {
    total,
    passed,
    failed,
    pending,
    avgScore: avgScore.toFixed(1),
    passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : '0'
  }
})

const scoreDistribution = computed(() => {
  const excellent = qualityChecks.value.filter(c => c.totalScore >= 90).length
  const good = qualityChecks.value.filter(c => c.totalScore >= 80 && c.totalScore < 90).length
  const average = qualityChecks.value.filter(c => c.totalScore >= 70 && c.totalScore < 80).length
  const poor = qualityChecks.value.filter(c => c.totalScore >= 60 && c.totalScore < 70).length
  const fail = qualityChecks.value.filter(c => c.totalScore < 60).length

  return [
    { label: '优秀 (90+)', value: excellent, percentage: qualityChecks.value.length > 0 ? (excellent / qualityChecks.value.length * 100).toFixed(1) : 0 },
    { label: '良好 (80-89)', value: good, percentage: qualityChecks.value.length > 0 ? (good / qualityChecks.value.length * 100).toFixed(1) : 0 },
    { label: '中等 (70-79)', value: average, percentage: qualityChecks.value.length > 0 ? (average / qualityChecks.value.length * 100).toFixed(1) : 0 },
    { label: '及格 (60-69)', value: poor, percentage: qualityChecks.value.length > 0 ? (poor / qualityChecks.value.length * 100).toFixed(1) : 0 },
    { label: '不及格 (<60)', value: fail, percentage: qualityChecks.value.length > 0 ? (fail / qualityChecks.value.length * 100).toFixed(1) : 0 }
  ]
})

const getStatusTag = (passStatus: number) => {
  const map: Record<number, { type: 'success' | 'danger' | 'warning'; text: string }> = {
    1: { type: 'success', text: '通过' },
    2: { type: 'danger', text: '不通过' },
    3: { type: 'warning', text: '待复查' }
  }
  return map[passStatus] || { type: 'info', text: '未知' }
}

const fetchQualityChecks = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      qualityChecks.value = res.list
        .filter((r: any) => r.qualityScore)
        .map((r: any) => ({
          id: r.id,
          recordId: r.id,
          recordNo: r.recordNo || '-',
          serviceName: r.serviceItemName || '-',
          technicianName: r.technicianName || '-',
          checkDate: r.createdAt,
          checkType: 'routine',
          totalScore: r.qualityScore || 0,
          passStatus: r.qualityScore >= 80 ? 1 : r.qualityScore >= 60 ? 3 : 2,
          inspectorId: 1
        }))
    } else {
      qualityChecks.value = []
    }
  } catch (error) {
    console.error('获取质量检查数据失败:', error)
    ElMessage.error('获取质量检查数据失败，请稍后重试')
    qualityChecks.value = []
  } finally {
    loading.value = false
  }
}

const handleAddCheck = () => {
  currentRecordId.value = null
  addDialogVisible.value = true
}

const handleViewDetail = (row: QualityCheckItem) => {
  ElMessage.info('详情功能开发中...')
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
  checkType.value = 'all'
  passStatus.value = 'all'
  dateRange.value = null
  page.value = 1
}

onMounted(() => {
  fetchQualityChecks()
})
</script>

<template>
  <div class="service-quality">
    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-statistic title="总检查数" :value="stats.total">
            <template #prefix>
              <el-icon><View /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="通过数" :value="stats.passed">
            <template #prefix>
              <el-icon style="color: #67c23a"><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="不通过数" :value="stats.failed">
            <template #prefix>
              <el-icon style="color: #f56c6c"><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="待复查" :value="stats.pending">
            <template #prefix>
              <el-icon style="color: #e6a23c"><View /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="通过率" :value="`${stats.passRate}%`">
            <template #prefix>
              <el-icon><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="平均分" :value="stats.avgScore">
            <template #prefix>
              <el-icon><PieChart /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span class="card-title">质量评分分布</span>
          </template>
          <div class="chart-container">
            <div v-for="(item, index) in scoreDistribution" :key="index" class="score-bar">
              <div class="score-label">{{ item.label }}</div>
              <div class="score-progress">
                <el-progress
                  :percentage="parseFloat(item.percentage as string)"
                  :color="index === 0 ? '#67c23a' : index === 1 ? '#409eff' : index === 2 ? '#e6a23c' : index === 3 ? '#f56c6c' : '#909399'"
                  :format="() => `${item.value}个`"
                />
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span class="card-title">质量趋势</span>
          </template>
          <div class="trend-container">
            <div class="trend-item">
              <div class="trend-label">本周检查数</div>
              <div class="trend-value">{{ stats.total }}</div>
              <div class="trend-indicator up">↑ 12%</div>
            </div>
            <div class="trend-item">
              <div class="trend-label">平均评分</div>
              <div class="trend-value">{{ stats.avgScore }}</div>
              <div class="trend-indicator up">↑ 0.5</div>
            </div>
            <div class="trend-item">
              <div class="trend-label">通过率</div>
              <div class="trend-value">{{ stats.passRate }}%</div>
              <div class="trend-indicator up">↑ 3.2%</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="checks-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">质量检查列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAddCheck">
              添加检查
            </el-button>
            <el-button type="primary" :icon="Refresh" @click="fetchQualityChecks">刷新</el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索记录编号/服务名称/技师"
          style="width: 200px"
          clearable
          @keyup.enter="page = 1"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-model="checkType"
          placeholder="检查类型"
          style="width: 120px"
          clearable
          @change="page = 1"
        >
          <el-option
            v-for="option in checkTypeOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select
          v-model="passStatus"
          placeholder="检查结果"
          style="width: 120px"
          clearable
          @change="page = 1"
        >
          <el-option
            v-for="option in passStatusOptions"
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

      <el-table :data="paginatedChecks" v-loading="loading" style="width: 100%">
        <el-table-column prop="recordNo" label="记录编号" width="120" />
        <el-table-column prop="serviceName" label="服务名称" min-width="150" />
        <el-table-column prop="technicianName" label="技师" width="100" />
        <el-table-column prop="checkType" label="检查类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ row.checkType === 'routine' ? '常规检查' : row.checkType === 'spot' ? '抽查' : '投诉检查' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkDate" label="检查日期" width="160">
          <template #default="{ row }">
            {{ row.checkDate ? dayjs(row.checkDate).format('YYYY-MM-DD') : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="totalScore" label="总分" width="80">
          <template #default="{ row }">
            <span :style="{ color: row.totalScore >= 80 ? '#67c23a' : row.totalScore >= 60 ? '#e6a23c' : '#f56c6c', fontWeight: 'bold' }">
              {{ row.totalScore.toFixed(1) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="检查结果" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.passStatus).type" size="small">
              {{ getStatusTag(row.passStatus).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="inspectorId" label="检查人 ID" width="100" />
        <el-table-column prop="issuesFound" label="发现问题" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无质量检查数据" />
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

    <el-dialog
      v-model="addDialogVisible"
      title="添加质量检查"
      width="600px"
    >
      <el-form label-width="100px">
        <el-form-item label="服务记录">
          <el-input placeholder="请选择服务记录" />
        </el-form-item>
        <el-form-item label="检查类型">
          <el-radio-group>
            <el-radio label="routine">常规检查</el-radio>
            <el-radio label="spot">抽查</el-radio>
            <el-radio label="complaint">投诉检查</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="检查项目">
          <el-checkbox-group>
            <el-checkbox label="1">服务流程规范</el-checkbox>
            <el-checkbox label="2">服务质量</el-checkbox>
            <el-checkbox label="3">客户满意度</el-checkbox>
            <el-checkbox label="4">服务环境</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="检查评分">
          <el-input-number :min="0" :max="100" :precision="1" />
        </el-form-item>
        <el-form-item label="检查结果">
          <el-radio-group>
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="2">不通过</el-radio>
            <el-radio :label="3">待复查</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="发现问题">
          <el-input type="textarea" :rows="3" placeholder="请输入发现的问题" />
        </el-form-item>
        <el-form-item label="改进建议">
          <el-input type="textarea" :rows="3" placeholder="请输入改进建议" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-quality {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.checks-card {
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

.chart-container {
  padding: 20px 0;
}

.score-bar {
  margin-bottom: 16px;
}

.score-label {
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.score-progress {
  width: 100%;
}

.trend-container {
  padding: 20px 0;
}

.trend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.trend-item:last-child {
  border-bottom: none;
}

.trend-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.trend-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.trend-indicator {
  font-size: 14px;
  color: #67c23a;
}

.trend-indicator.down {
  color: #f56c6c;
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
