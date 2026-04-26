<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  exportReviews,
  exportServices,
  exportPlatformSurveys,
  exportAppointments,
  exportProducts,
  exportUsers,
  exportSurveyResponses,
  getExportStats,
  type ExportRecord
} from '@/api/platform-operations'

const loading = ref(false)
const exporting = ref(false)
const exportProgress = ref(0)
const exportDialogVisible = ref(false)

const exportForm = reactive({
  type: 'reviews',
  startDate: '',
  endDate: '',
  merchantId: '',
  surveyId: '',
  format: 'excel'
})

const exportTypes = [
  { value: 'reviews', label: '评价数据', icon: 'fa fa-star' },
  { value: 'services', label: '服务数据', icon: 'fa fa-concierge-bell' },
  { value: 'surveys', label: '调查数据', icon: 'fa fa-clipboard-list' },
  { value: 'appointments', label: '预约数据', icon: 'fa fa-calendar-check' },
  { value: 'merchants', label: '商家数据', icon: 'fa fa-store' },
  { value: 'products', label: '商品数据', icon: 'fa fa-box' },
  { value: 'users', label: '用户数据', icon: 'fa fa-users' }
]

const exportRecords = ref<ExportRecord[]>([])
const exportStats = ref<any>(null)

const dateRange = ref<[Date, Date] | null>(null)

const rules = {
  type: [{ required: true, message: '请选择导出类型', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
}

const fetchExportRecords = async () => {
  loading.value = true
  try {
    const response = await getExportStats('all', {
      startDate: exportForm.startDate,
      endDate: exportForm.endDate
    })
    if (response.data && response.data.data) {
      exportRecords.value = response.data.data || []
    }
  } catch (error) {
    console.error('Error fetching export records:', error)
  } finally {
    loading.value = false
  }
}

const handleExportTypeChange = () => {
  exportForm.merchantId = ''
  exportForm.surveyId = ''
}

const handleExport = async () => {
  if (!exportForm.startDate || !exportForm.endDate) {
    ElMessage.warning('请选择日期范围')
    return
  }

  exporting.value = true
  exportProgress.value = 0
  
  try {
    const params: any = {
      startDate: exportForm.startDate,
      endDate: exportForm.endDate
    }
    
    if (exportForm.merchantId) {
      params.merchantId = Number(exportForm.merchantId)
    }
    
    let response
    let filename = ''
    
    switch (exportForm.type) {
      case 'reviews':
        response = await exportReviews(params)
        filename = `评价数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'services':
        response = await exportServices(params)
        filename = `服务数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'surveys':
        if (!exportForm.surveyId) {
          ElMessage.warning('请选择要导出的调查')
          exporting.value = false
          return
        }
        response = await exportPlatformSurveys(Number(exportForm.surveyId))
        filename = `调查数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'appointments':
        response = await exportAppointments(params)
        filename = `预约数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'merchants':
        if (!exportForm.merchantId) {
          ElMessage.warning('请输入商家 ID')
          exporting.value = false
          return
        }
        response = await exportProducts({ merchantId: Number(exportForm.merchantId) })
        filename = `商家数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'products':
        response = await exportProducts(params)
        filename = `商品数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'users':
        response = await exportUsers(params)
        filename = `用户数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      default:
        ElMessage.error('未知的导出类型')
        exporting.value = false
        return
    }
    
    if (response.data && response.data.data) {
      const blob = new Blob([response.data.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      window.URL.revokeObjectURL(url)
      
      ElMessage.success('导出成功')
      exportDialogVisible.value = false
      fetchExportRecords()
    }
  } catch (error) {
    ElMessage.error('导出失败')
    console.error('Error exporting data:', error)
  } finally {
    exporting.value = false
    exportProgress.value = 0
  }
}

const handleDownload = (record: ExportRecord) => {
  if (!record.downloadUrl) {
    ElMessage.warning('该文件已过期或不可下载')
    return
  }
  
  const link = document.createElement('a')
  link.href = record.downloadUrl
  link.download = record.filename
  link.click()
}

const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'info',
    processing: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  const textMap: Record<string, string> = {
    pending: '等待中',
    processing: '处理中',
    completed: '已完成',
    failed: '失败'
  }
  return {
    type: statusMap[status] || 'info',
    text: textMap[status] || status
  }
}

const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    reviews: '评价数据',
    services: '服务数据',
    surveys: '调查数据',
    appointments: '预约数据',
    merchants: '商家数据',
    products: '商品数据',
    users: '用户数据'
  }
  return typeMap[type] || type
}

const handleDateRangeChange = (range: any) => {
  if (range && Array.isArray(range) && range.length === 2) {
    exportForm.startDate = range[0].toISOString().split('T')[0]
    exportForm.endDate = range[1].toISOString().split('T')[0]
  } else {
    exportForm.startDate = ''
    exportForm.endDate = ''
  }
}

const openExportDialog = () => {
  exportForm.type = 'reviews'
  exportForm.startDate = ''
  exportForm.endDate = ''
  exportForm.merchantId = ''
  exportForm.surveyId = ''
  exportForm.format = 'excel'
  dateRange.value = null
  exportDialogVisible.value = true
}

onMounted(() => {
  fetchExportRecords()
})
</script>

<template>
  <div class="data-export">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">数据导出</span>
          <el-button type="primary" @click="openExportDialog">
            <i class="fa fa-download"></i> 导出数据
          </el-button>
        </div>
      </template>

      <div class="stats-section" v-if="exportStats">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-statistic title="总导出次数" :value="exportStats.totalExports" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="成功次数" :value="exportStats.successfulExports" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="失败次数" :value="exportStats.failedExports" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="总记录数" :value="exportStats.totalRecords" />
          </el-col>
        </el-row>
      </div>

      <div class="export-records" v-loading="loading">
        <h3 class="section-title">导出历史</h3>
        <el-table :data="exportRecords" style="width: 100%">
          <el-table-column prop="id" label="导出 ID" width="80" />
          <el-table-column label="导出类型" width="120">
            <template #default="{ row }">
              <span>{{ getTypeLabel(row.type) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="filename" label="文件名" min-width="200" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status).type">
                {{ getStatusTag(row.status).text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="recordCount" label="记录数" width="100" />
          <el-table-column prop="createdAt" label="创建时间" width="160">
            <template #default="{ row }">
              {{ new Date(row.createdAt).toLocaleString('zh-CN') }}
            </template>
          </el-table-column>
          <el-table-column prop="completedAt" label="完成时间" width="160">
            <template #default="{ row }">
              {{ row.completedAt ? new Date(row.completedAt).toLocaleString('zh-CN') : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'completed' && row.downloadUrl"
                type="primary"
                size="small"
                link
                @click="handleDownload(row)"
              >
                下载
              </el-button>
              <span v-else class="no-download">不可下载</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <el-dialog
      v-model="exportDialogVisible"
      title="导出数据"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="exportForm" label-width="120px">
        <el-form-item label="导出类型" required>
          <el-select v-model="exportForm.type" style="width: 100%" @change="handleExportTypeChange">
            <el-option
              v-for="type in exportTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            >
              <i :class="`${type.icon} fa-fw`"></i> {{ type.label }}
            </el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item
          v-if="exportForm.type === 'merchants'"
          label="商家 ID"
        >
          <el-input-number
            v-model="exportForm.merchantId"
            :min="1"
            placeholder="请输入商家 ID"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item
          v-if="exportForm.type === 'surveys'"
          label="调查 ID"
        >
          <el-input-number
            v-model="exportForm.surveyId"
            :min="1"
            placeholder="请输入调查 ID"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="日期范围" required>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            @change="handleDateRangeChange"
          />
        </el-form-item>
        
        <el-form-item label="导出格式">
          <el-radio-group v-model="exportForm.format">
            <el-radio label="excel" disabled>Excel (.xlsx)</el-radio>
          </el-radio-group>
          <el-tag type="info" size="small" style="margin-left: 10px">仅支持 Excel 格式</el-tag>
        </el-form-item>
      </el-form>
      
      <div v-if="exporting" class="progress-section">
        <el-progress :percentage="exportProgress" :status="exporting ? '' : 'success'" />
        <p class="progress-text">正在导出数据，请稍候...</p>
      </div>
      
      <template #footer>
        <el-button @click="exportDialogVisible = false" :disabled="exporting">取消</el-button>
        <el-button type="primary" @click="handleExport" :loading="exporting">
          <i class="fa fa-download"></i> 开始导出
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.data-export {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.stats-section {
  margin-bottom: 30px;
  padding: 20px 0;
  background: #f5f7fa;
  border-radius: 8px;
}

.export-records {
  margin-top: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin: 0 0 15px 0;
}

.no-download {
  color: #999;
  font-size: 13px;
}

.progress-section {
  margin-top: 20px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
}

.progress-text {
  margin-top: 10px;
  text-align: center;
  color: #666;
  font-size: 14px;
}
</style>
