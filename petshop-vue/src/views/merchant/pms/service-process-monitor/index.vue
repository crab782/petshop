<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElTable, ElTableColumn, ElButton, ElTag, ElCard, ElPagination, ElEmpty,
  ElInput, ElSelect, ElOption, ElMessage, ElDialog, ElForm, ElFormItem,
  ElIcon, ElStatistic, ElRow, ElCol, ElDatePicker, ElSteps, ElStep,
  ElTimeline, ElTimelineItem, ElDescriptions, ElDescriptionsItem,
  ElProgress, ElRate, ElDivider, ElAlert, ElBadge
} from 'element-plus'
import {
  Search, Refresh, View, Clock, Check, Warning, Bell, Document,
  User, Camera, Edit, Plus, TrendCharts
} from '@element-plus/icons-vue'
import { getServiceRecords, updateServiceRecord, type ServiceRecordDTO } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

// 服务进度阶段
const SERVICE_STAGES = [
  { key: 'pending', label: '待开始', color: '#909399' },
  { key: 'in_progress', label: '进行中', color: '#409EFF' },
  { key: 'quality_check', label: '质量检查', color: '#E6A23C' },
  { key: 'completed', label: '已完成', color: '#67C23A' }
]

// 打卡节点类型
const CHECKPOINT_TYPES = [
  { value: 'start', label: '开始服务', icon: Clock },
  { value: 'process', label: '服务过程', icon: Edit },
  { value: 'quality', label: '质量检查', icon: Check },
  { value: 'complete', label: '完成服务', icon: Check }
]

interface ServiceProcess extends ServiceRecordDTO {
  currentStage?: string
  stageProgress?: number
  checkpoints?: Checkpoint[]
  qualityCheckpoints?: QualityCheckpoint[]
  warnings?: ServiceWarning[]
}

interface Checkpoint {
  id: number
  recordId: number
  type: string
  name: string
  technicianId: number
  technicianName: string
  checkTime: string
  photos?: string[]
  description?: string
  status: 'pending' | 'completed'
}

interface QualityCheckpoint {
  id: number
  recordId: number
  checkpointName: string
  checkpointType: string
  standard: string
  isPassed: boolean | null
  checkTime?: string
  checkerName?: string
  remarks?: string
}

interface ServiceWarning {
  id: number
  recordId: number
  warningType: string
  level: 'warning' | 'danger' | 'critical'
  message: string
  triggeredAt: string
  isHandled: boolean
  handledAt?: string
  handledBy?: string
}

const serviceProcesses = ref<ServiceProcess[]>([])
const loading = ref(false)
const detailDialogVisible = ref(false)
const checkpointDialogVisible = ref(false)
const qualityCheckDialogVisible = ref(false)
const currentRecord = ref<ServiceProcess | null>(null)
const currentCheckpointType = ref('')

const searchKeyword = ref('')
const searchStatus = ref('all')
const searchStage = ref('all')
const dateRange = ref<[string, string] | null>(null)

const page = ref(1)
const pageSize = ref(10)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待开始' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const stageOptions = [
  { value: 'all', label: '全部' },
  ...SERVICE_STAGES
]

const checkpointForm = ref({
  description: '',
  photos: [] as string[]
})

const qualityCheckForm = ref({
  checkpointName: '',
  isPassed: null as boolean | null,
  remarks: ''
})

const filteredProcesses = computed(() => {
  let result = serviceProcesses.value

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

  if (searchStage.value !== 'all') {
    result = result.filter(item => item.currentStage === searchStage.value)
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

const paginatedProcesses = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredProcesses.value.slice(start, end)
})

const totalCount = computed(() => filteredProcesses.value.length)

const stats = computed(() => {
  const total = serviceProcesses.value.length
  const pending = serviceProcesses.value.filter(p => p.status === 'pending').length
  const inProgress = serviceProcesses.value.filter(p => p.status === 'in_progress').length
  const completed = serviceProcesses.value.filter(p => p.status === 'completed').length
  const hasWarnings = serviceProcesses.value.filter(p => p.warnings && p.warnings.length > 0).length
  const avgProgress = total > 0
    ? serviceProcesses.value.reduce((sum, p) => sum + (p.stageProgress || 0), 0) / total
    : 0

  return {
    total,
    pending,
    inProgress,
    completed,
    hasWarnings,
    avgProgress: avgProgress.toFixed(1)
  }
})

const getStatusType = (status: string): 'primary' | 'danger' | 'success' | 'warning' | 'info' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'info'> = {
    pending: 'info',
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待开始',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStageColor = (stageKey: string) => {
  const stage = SERVICE_STAGES.find(s => s.key === stageKey)
  return stage?.color || '#909399'
}

const getStageLabel = (stageKey: string) => {
  const stage = SERVICE_STAGES.find(s => s.key === stageKey)
  return stage?.label || stageKey
}

const fetchServiceProcesses = async () => {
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
      serviceProcesses.value = res.list.map((item: ServiceRecordDTO) => ({
        ...item,
        currentStage: calculateStage(item),
        stageProgress: calculateProgress(item),
        checkpoints: generateCheckpoints(item),
        qualityCheckpoints: generateQualityCheckpoints(item),
        warnings: generateWarnings(item)
      }))
      // 注意：这里应该使用 res.total，但为了演示，使用 filteredProcesses.length
    } else {
      serviceProcesses.value = []
    }
  } catch (error) {
    console.error('获取服务过程数据失败:', error)
    ElMessage.error('获取服务过程数据失败，请稍后重试')
    serviceProcesses.value = []
  } finally {
    loading.value = false
  }
}

const calculateStage = (record: ServiceRecordDTO): string => {
  if (record.status === 'cancelled') return 'cancelled'
  if (record.status === 'completed') return 'completed'
  if (!record.startTime) return 'pending'
  if (record.endTime) return 'completed'
  if (record.qualityScore) return 'quality_check'
  return 'in_progress'
}

const calculateProgress = (record: ServiceRecordDTO): number => {
  const stage = calculateStage(record)
  const index = SERVICE_STAGES.findIndex(s => s.key === stage)
  if (index === -1) return 0
  return ((index + 1) / SERVICE_STAGES.length) * 100
}

const generateCheckpoints = (record: ServiceRecordDTO): Checkpoint[] => {
  // 模拟打卡节点数据
  const checkpoints: Checkpoint[] = []
  const baseData = {
    recordId: record.id || 0,
    technicianId: 1,
    technicianName: record.technicianName || '技师'
  }

  if (record.startTime) {
    checkpoints.push({
      id: 1,
      ...baseData,
      type: 'start',
      name: '开始服务',
      checkTime: record.startTime,
      status: 'completed'
    })
  }

  if (record.status === 'in_progress' && record.startTime) {
    checkpoints.push({
      id: 2,
      ...baseData,
      type: 'process',
      name: '服务过程',
      checkTime: dayjs(record.startTime).add(30, 'minute').format('YYYY-MM-DD HH:mm:ss'),
      status: 'completed',
      description: '服务进行中'
    })
  }

  return checkpoints
}

const generateQualityCheckpoints = (record: ServiceRecordDTO): QualityCheckpoint[] => {
  // 模拟质量检查点数据
  return [
    {
      id: 1,
      recordId: record.id || 0,
      checkpointName: '服务流程规范',
      checkpointType: 'process',
      standard: '服务流程符合标准操作规范',
      isPassed: record.qualityScore && record.qualityScore >= 80 ? true : record.qualityScore ? false : null,
      checkTime: record.endTime,
      checkerName: '质检员',
      remarks: record.qualityScore ? `评分：${record.qualityScore}` : undefined
    },
    {
      id: 2,
      recordId: record.id || 0,
      checkpointName: '服务质量',
      checkpointType: 'quality',
      standard: '服务质量达到客户期望',
      isPassed: record.customerSatisfaction && record.customerSatisfaction >= 4 ? true : record.customerSatisfaction ? false : null,
      checkTime: record.endTime,
      checkerName: '质检员',
      remarks: record.customerSatisfaction ? `满意度：${record.customerSatisfaction}星` : undefined
    },
    {
      id: 3,
      recordId: record.id || 0,
      checkpointName: '服务环境',
      checkpointType: 'environment',
      standard: '服务环境整洁卫生',
      isPassed: null,
      remarks: '待检查'
    }
  ]
}

const generateWarnings = (record: ServiceRecordDTO): ServiceWarning[] => {
  const warnings: ServiceWarning[] = []
  
  // 超时预警
  if (record.status === 'in_progress' && record.startTime) {
    const duration = dayjs().diff(dayjs(record.startTime), 'minute')
    if (duration > 120) {
      warnings.push({
        id: 1,
        recordId: record.id || 0,
        warningType: 'timeout',
        level: 'warning',
        message: `服务已进行${duration}分钟，可能超时`,
        triggeredAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        isHandled: false
      })
    }
  }

  // 质量预警
  if (record.qualityScore && record.qualityScore < 60) {
    warnings.push({
      id: 2,
      recordId: record.id || 0,
      warningType: 'quality',
      level: 'danger',
      message: `质量评分过低 (${record.qualityScore}分)`,
      triggeredAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      isHandled: false
    })
  }

  // 满意度预警
  if (record.customerSatisfaction && record.customerSatisfaction < 3) {
    warnings.push({
      id: 3,
      recordId: record.id || 0,
      warningType: 'satisfaction',
      level: 'critical',
      message: `客户满意度低 (${record.customerSatisfaction}星)`,
      triggeredAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      isHandled: false
    })
  }

  return warnings
}

const handleViewDetail = (row: ServiceProcess) => {
  currentRecord.value = row
  detailDialogVisible.value = true
}

const handleCheckpoint = (row: ServiceProcess, type: string) => {
  currentRecord.value = row
  currentCheckpointType.value = type
  checkpointForm.value = {
    description: '',
    photos: []
  }
  checkpointDialogVisible.value = true
}

const submitCheckpoint = async () => {
  if (!currentRecord.value) return

  try {
    // 模拟打卡提交
    ElMessage.success(`${CHECKPOINT_TYPES.find(t => t.value === currentCheckpointType.value)?.label}打卡成功`)
    checkpointDialogVisible.value = false
    fetchServiceProcesses()
  } catch (error) {
    console.error('打卡失败:', error)
    ElMessage.error('打卡失败，请稍后重试')
  }
}

const handleQualityCheck = (row: ServiceProcess) => {
  currentRecord.value = row
  qualityCheckForm.value = {
    checkpointName: '',
    isPassed: null,
    remarks: ''
  }
  qualityCheckDialogVisible.value = true
}

const submitQualityCheck = async () => {
  if (!currentRecord.value) return

  try {
    ElMessage.success('质量检查完成')
    qualityCheckDialogVisible.value = false
    fetchServiceProcesses()
  } catch (error) {
    console.error('质量检查失败:', error)
    ElMessage.error('质量检查失败，请稍后重试')
  }
}

const handleWarning = (warning: ServiceWarning) => {
  ElMessage.info('处理预警功能开发中...')
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
  fetchServiceProcesses()
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
  fetchServiceProcesses()
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchStatus.value = 'all'
  searchStage.value = 'all'
  dateRange.value = null
  page.value = 1
  fetchServiceProcesses()
}

onMounted(() => {
  fetchServiceProcesses()
})
</script>

<template>
  <div class="service-process-monitor">
    <!-- 统计卡片 -->
    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-statistic title="总服务数" :value="stats.total">
            <template #prefix>
              <el-icon><Document /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="待开始" :value="stats.pending">
            <template #prefix>
              <el-icon style="color: #909399"><Clock /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="进行中" :value="stats.inProgress">
            <template #prefix>
              <el-icon style="color: #409EFF"><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="已完成" :value="stats.completed">
            <template #prefix>
              <el-icon style="color: #67C23A"><Check /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="预警服务" :value="stats.hasWarnings">
            <template #prefix>
              <el-icon style="color: #F56C6C"><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="平均进度" :value="`${stats.avgProgress}%`">
            <template #prefix>
              <el-icon><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <!-- 服务过程列表 -->
    <el-card shadow="hover" class="process-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">服务过程监控</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Refresh" @click="fetchServiceProcesses">刷新</el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索记录编号/用户/宠物/服务/技师"
          style="width: 200px"
          clearable
          @keyup.enter="fetchServiceProcesses"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-model="searchStatus"
          placeholder="服务状态"
          style="width: 120px"
          clearable
          @change="fetchServiceProcesses"
        >
          <el-option
            v-for="option in statusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select
          v-model="searchStage"
          placeholder="服务阶段"
          style="width: 120px"
          clearable
          @change="fetchServiceProcesses"
        >
          <el-option
            v-for="option in stageOptions"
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
          @change="fetchServiceProcesses"
        />
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedProcesses" v-loading="loading" style="width: 100%">
        <el-table-column prop="recordNo" label="记录编号" width="120" />
        <el-table-column prop="userName" label="用户" width="100" />
        <el-table-column prop="petName" label="宠物" width="100" />
        <el-table-column prop="serviceItemName" label="服务项目" min-width="150" />
        <el-table-column prop="technicianName" label="技师" width="100" />
        
        <el-table-column label="服务进度" width="200">
          <template #default="{ row }">
            <div class="progress-container">
              <el-progress
                :percentage="row.stageProgress || 0"
                :color="getStageColor(row.currentStage || 'pending')"
                :format="() => getStageLabel(row.currentStage || 'pending')"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column label="服务状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="预警" width="80">
          <template #default="{ row }">
            <el-badge v-if="row.warnings && row.warnings.length > 0" :value="row.warnings.length" type="danger" :hidden="row.warnings.length === 0">
              <el-icon :size="20" color="#F56C6C"><Bell /></el-icon>
            </el-badge>
            <span v-else>-</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="280" fixed="right">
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
              @click="handleCheckpoint(row, 'process')"
            >
              打卡
            </el-button>
            <el-button
              v-if="row.status === 'completed' && !row.qualityScore"
              type="warning"
              size="small"
              link
              @click="handleQualityCheck(row)"
            >
              质检
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="暂无服务过程数据" />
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

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="服务过程详情"
      width="900px"
    >
      <div v-if="currentRecord" class="detail-content">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="记录编号">{{ currentRecord.recordNo }}</el-descriptions-item>
          <el-descriptions-item label="服务状态">
            <el-tag :type="getStatusType(currentRecord.status)">
              {{ getStatusText(currentRecord.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户名称">{{ currentRecord.userName }}</el-descriptions-item>
          <el-descriptions-item label="宠物名称">{{ currentRecord.petName }}</el-descriptions-item>
          <el-descriptions-item label="服务项目" :span="2">{{ currentRecord.serviceItemName }}</el-descriptions-item>
          <el-descriptions-item label="技师">{{ currentRecord.technicianName }}</el-descriptions-item>
          <el-descriptions-item label="开始时间">
            {{ currentRecord.startTime ? dayjs(currentRecord.startTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <!-- 服务进度 -->
        <div class="section-title">服务进度</div>
        <el-steps :active="SERVICE_STAGES.findIndex(s => s.key === currentRecord.currentStage)" align-center>
          <el-step
            v-for="(stage, index) in SERVICE_STAGES"
            :key="stage.key"
            :title="stage.label"
            :style="{ '--el-color-primary': stage.color }"
          />
        </el-steps>

        <el-divider />

        <!-- 打卡节点 -->
        <div class="section-title">打卡节点</div>
        <el-timeline>
          <el-timeline-item
            v-for="checkpoint in currentRecord.checkpoints"
            :key="checkpoint.id"
            :timestamp="checkpoint.checkTime"
            placement="top"
            :color="getStageColor(checkpoint.type)"
            :icon="CHECKPOINT_TYPES.find(t => t.value === checkpoint.type)?.icon"
          >
            <el-card>
              <div class="checkpoint-header">
                <span class="checkpoint-name">{{ checkpoint.name }}</span>
                <el-tag size="small" :type="checkpoint.status === 'completed' ? 'success' : 'info'">
                  {{ checkpoint.status === 'completed' ? '已完成' : '待打卡' }}
                </el-tag>
              </div>
              <div v-if="checkpoint.description" class="checkpoint-desc">{{ checkpoint.description }}</div>
              <div v-if="checkpoint.technicianName" class="checkpoint-tech">技师：{{ checkpoint.technicianName }}</div>
            </el-card>
          </el-timeline-item>
        </el-timeline>

        <el-divider />

        <!-- 质量检查点 -->
        <div class="section-title">质量检查点</div>
        <el-table :data="currentRecord.qualityCheckpoints || []" style="width: 100%">
          <el-table-column prop="checkpointName" label="检查项" min-width="150" />
          <el-table-column prop="checkpointType" label="类型" width="100" />
          <el-table-column prop="standard" label="检查标准" min-width="200" show-overflow-tooltip />
          <el-table-column label="检查结果" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.isPassed === true" type="success" size="small">通过</el-tag>
              <el-tag v-else-if="row.isPassed === false" type="danger" size="small">不通过</el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" min-width="150" show-overflow-tooltip />
        </el-table>

        <el-divider v-if="currentRecord.warnings && currentRecord.warnings.length > 0" />

        <!-- 预警信息 -->
        <div v-if="currentRecord.warnings && currentRecord.warnings.length > 0" class="section-title">
          预警信息
          <el-badge :value="currentRecord.warnings.length" type="danger" style="margin-left: 10px" />
        </div>
        <el-alert
          v-for="warning in currentRecord.warnings"
          :key="warning.id"
          :title="warning.message"
          :type="warning.level === 'critical' ? 'error' : warning.level === 'danger' ? 'warning' : 'info'"
          :closable="false"
          show-icon
          style="margin-bottom: 10px"
        >
          <template #default>
            <div class="warning-info">
              <span>触发时间：{{ warning.triggeredAt }}</span>
              <el-button type="primary" size="small" link @click="handleWarning(warning)">
                处理
              </el-button>
            </div>
          </template>
        </el-alert>
      </div>
    </el-dialog>

    <!-- 打卡对话框 -->
    <el-dialog
      v-model="checkpointDialogVisible"
      :title="`${CHECKPOINT_TYPES.find(t => t.value === currentCheckpointType)?.label}打卡`"
      width="600px"
    >
      <el-form :model="checkpointForm" label-width="100px">
        <el-form-item label="服务记录">
          <span>{{ currentRecord?.recordNo }}</span>
        </el-form-item>
        <el-form-item label="打卡类型">
          <span>{{ CHECKPOINT_TYPES.find(t => t.value === currentCheckpointType)?.label }}</span>
        </el-form-item>
        <el-form-item label="情况说明">
          <el-input
            v-model="checkpointForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入服务情况说明"
          />
        </el-form-item>
        <el-form-item label="上传照片">
          <el-button type="primary" :icon="Camera">上传照片</el-button>
          <div class="photo-preview" v-if="checkpointForm.photos && checkpointForm.photos.length > 0">
            <el-image
              v-for="(photo, index) in checkpointForm.photos"
              :key="index"
              :src="photo"
              fit="cover"
              class="photo-item"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="checkpointDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCheckpoint">提交打卡</el-button>
      </template>
    </el-dialog>

    <!-- 质量检查对话框 -->
    <el-dialog
      v-model="qualityCheckDialogVisible"
      title="质量检查"
      width="600px"
    >
      <el-form :model="qualityCheckForm" label-width="100px">
        <el-form-item label="服务记录">
          <span>{{ currentRecord?.recordNo }}</span>
        </el-form-item>
        <el-form-item label="检查项">
          <el-select v-model="qualityCheckForm.checkpointName" placeholder="请选择检查项" style="width: 100%">
            <el-option label="服务流程规范" value="process" />
            <el-option label="服务质量" value="quality" />
            <el-option label="服务环境" value="environment" />
            <el-option label="客户满意度" value="satisfaction" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查结果" required>
          <el-radio-group v-model="qualityCheckForm.isPassed">
            <el-radio :label="true">通过</el-radio>
            <el-radio :label="false">不通过</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="检查备注">
          <el-input
            v-model="qualityCheckForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入检查备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="qualityCheckDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitQualityCheck">提交检查</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-process-monitor {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.process-card {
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

.progress-container {
  width: 100%;
}

.detail-content {
  padding: 10px 0;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 20px 0 16px 0;
}

.checkpoint-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.checkpoint-name {
  font-weight: 600;
  font-size: 15px;
  color: #303133;
}

.checkpoint-desc {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.checkpoint-tech {
  font-size: 13px;
  color: #909399;
}

.photo-preview {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.photo-item {
  width: 100px;
  height: 100px;
  border-radius: 8px;
  cursor: pointer;
}

.warning-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
}

:deep(.el-step__title) {
  font-size: 14px;
}

:deep(.el-step__head) {
  width: 40px;
  height: 40px;
}
</style>
