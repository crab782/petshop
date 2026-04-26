<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download,
  Share,
  Picture,
  Document,
  Table,
  ArrowLeft,
  Printer,
  ZoomIn,
  ZoomOut,
  FullScreen,
  Loading,
  Check,
  Close,
  Setting,
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import type { Report, ReportInstance } from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'
import { generateReport, getReportInstances, downloadReport } from '@/api/bi/reports'

const route = useRoute()
const router = useRouter()
const reportsStore = useBiReportsStore()

const reportId = computed(() => Number(route.query.id) || 0)
const instanceId = ref<number | undefined>(undefined)

const loading = ref(false)
const generating = ref(false)
const exportProgressVisible = ref(false)
const shareDialogVisible = ref(false)
const exportTypeDialogVisible = ref(false)

const currentReport = ref<Report | null>(null)
const instances = ref<ReportInstance[]>([])
const selectedInstance = ref<ReportInstance | null>(null)

const chartRefs = ref<Record<string, HTMLElement | null>>({})
const chartInstances: Record<string, echarts.ECharts> = {}

const exportType = ref<'pdf' | 'excel' | 'csv' | 'image'>('pdf')
const exportFormat = ref<'A4' | 'A3' | 'letter'>('A4')
const includeCharts = ref(true)
const includeRawData = ref(false)

const shareForm = reactive({
  enabled: false,
  users: [] as string[],
  roles: [] as string[],
  expireDays: 7,
  allowDownload: true,
  allowPrint: true,
})

const userOptions = [
  { label: '管理员', value: 'admin' },
  { label: '运营人员', value: 'operator' },
  { label: '财务人员', value: 'finance' },
]

const roleOptions = [
  { label: '超级管理员', value: 'super_admin' },
  { label: '普通管理员', value: 'admin' },
  { label: '查看者', value: 'viewer' },
]

const activeTab = ref('overview')

const tabs = [
  { label: '报表概览', value: 'overview' },
  { label: '图表分析', value: 'charts' },
  { label: '数据明细', value: 'data' },
]

const mockTableData = ref<any[]>([])

const fetchReportDetail = async () => {
  if (!reportId.value) return
  
  loading.value = true
  try {
    await reportsStore.fetchReportDetail(reportId.value)
    currentReport.value = reportsStore.currentReport
    
    await fetchInstances()
    
    if (currentReport.value?.config?.charts) {
      await nextTick()
      initCharts()
    }
    
    generateMockData()
  } catch (error) {
    ElMessage.error('加载报表失败')
  } finally {
    loading.value = false
  }
}

const fetchInstances = async () => {
  try {
    await reportsStore.fetchReportInstances(reportId.value)
    instances.value = reportsStore.reportInstances
    if (instances.value.length > 0) {
      selectedInstance.value = instances.value[0]
      instanceId.value = selectedInstance.value.id
    }
  } catch (error) {
    console.error('获取实例失败')
  }
}

const initCharts = () => {
  if (!currentReport.value?.config?.charts) return
  
  currentReport.value.config.charts.forEach((chartConfig, index) => {
    const chartId = `chart_${index}`
    const container = chartRefs.value[chartId]
    
    if (!container) return
    
    if (chartInstances[chartId]) {
      chartInstances[chartId].dispose()
    }
    
    const chart = echarts.init(container)
    chartInstances[chartId] = chart
    
    const option: EChartsOption = {
      title: {
        text: chartConfig.title,
        left: 'center',
      },
      tooltip: {
        trigger: chartConfig.type === 'pie' ? 'item' : 'axis',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      xAxis: chartConfig.type !== 'pie' ? {
        type: 'category',
        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      } : undefined,
      yAxis: chartConfig.type !== 'pie' ? {
        type: 'value',
      } : undefined,
      series: [{
        name: chartConfig.title,
        type: chartConfig.type,
        data: Array(7).fill(0).map(() => Math.floor(Math.random() * 1000)),
        smooth: chartConfig.type === 'line' || chartConfig.type === 'area',
      }],
    }
    
    chart.setOption(option)
  })
}

const generateMockData = () => {
  mockTableData.value = Array(20).fill(0).map((_, index) => ({
    id: index + 1,
    date: `2024-01-${String(index + 1).padStart(2, '0')}`,
    revenue: Math.floor(Math.random() * 100000),
    orders: Math.floor(Math.random() * 1000),
    users: Math.floor(Math.random() * 500),
    conversion: (Math.random() * 10).toFixed(2) + '%',
  }))
}

const handleGenerate = async () => {
  if (!reportId.value) return
  
  generating.value = true
  exportProgressVisible.value = true
  reportsStore.startExport()
  
  try {
    const res = await generateReport(reportId.value, {
      format: exportType.value,
      includeCharts: includeCharts.value,
      includeRawData: includeRawData.value,
    })
    
    const pollProgress = async () => {
      const progress = reportsStore.exportProgress
      if (progress < 100) {
        reportsStore.updateExportProgress(progress + 10)
        setTimeout(pollProgress, 500)
      } else {
        reportsStore.finishExport()
        exportProgressVisible.value = false
        generating.value = false
        ElMessage.success('报表生成成功')
        fetchReportDetail()
      }
    }
    
    pollProgress()
  } catch (error: any) {
    exportProgressVisible.value = false
    generating.value = false
    reportsStore.finishExport()
    ElMessage.error(error.message || '生成失败')
  }
}

const handleDownload = async () => {
  if (!reportId.value || !instanceId.value) return
  
  try {
    const res = await downloadReport(reportId.value, instanceId.value)
    const link = document.createElement('a')
    link.href = res.downloadUrl
    link.download = res.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElMessage.success('下载成功')
  } catch (error: any) {
    ElMessage.error(error.message || '下载失败')
  }
  
  exportTypeDialogVisible.value = false
}

const handleExport = () => {
  exportTypeDialogVisible.value = true
}

const handlePrint = () => {
  window.print()
}

const handleShare = () => {
  shareForm.enabled = currentReport.value?.isShared || false
  shareDialogVisible.value = true
}

const handleSaveShare = async () => {
  try {
    ElMessage.success('分享设置已保存')
    shareDialogVisible.value = false
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const handleZoomIn = () => {
  Object.values(chartInstances).forEach((chart) => {
    const option = chart.getOption()
    chart.resize()
  })
}

const handleZoomOut = () => {
  Object.values(chartInstances).forEach((chart) => {
    chart.resize()
  })
}

const handleFullScreen = () => {
  const element = document.querySelector('.report-content')
  if (element) {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      element.requestFullscreen()
    }
  }
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatBytes = (bytes?: number) => {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

onMounted(() => {
  fetchReportDetail()
  
  window.addEventListener('resize', () => {
    Object.values(chartInstances).forEach((chart) => {
      chart.resize()
    })
  })
})
</script>

<template>
  <div class="report-view">
    <div class="page-header">
      <el-button @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <h2 class="page-title">{{ currentReport?.name || '报表详情' }}</h2>
      <div class="header-actions">
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
        <el-button @click="handlePrint">
          <el-icon><Printer /></el-icon>
          打印
        </el-button>
        <el-button @click="handleShare">
          <el-icon><Share /></el-icon>
          分享
        </el-button>
        <el-button @click="handleFullScreen">
          <el-icon><FullScreen /></el-icon>
          全屏
        </el-button>
        <el-button type="primary" @click="handleGenerate" :loading="generating">
          <el-icon><Loading /></el-icon>
          生成报表
        </el-button>
      </div>
    </div>

    <div class="report-content" v-loading="loading">
      <el-card shadow="hover" class="info-card">
        <template #header>
          <div class="card-header">
            <span>报表信息</span>
            <el-select
              v-model="instanceId"
              placeholder="选择实例"
              style="width: 200px"
              @change="(val) => {
                selectedInstance = instances.find(i => i.id === val) || null
              }"
            >
              <el-option
                v-for="instance in instances"
                :key="instance.id"
                :label="instance.period"
                :value="instance.id"
              />
            </el-select>
          </div>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="报表名称">{{ currentReport?.name }}</el-descriptions-item>
          <el-descriptions-item label="报表类别">{{ currentReport?.category }}</el-descriptions-item>
          <el-descriptions-item label="报表类型">{{ currentReport?.type }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentReport?.status === 'published' ? 'success' : 'info'">
              {{ currentReport?.status === 'published' ? '已发布' : '草稿' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(currentReport?.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="最后生成时间">{{ formatDate(currentReport?.lastGeneratedAt) }}</el-descriptions-item>
          <el-descriptions-item label="文件大小" v-if="selectedInstance">
            {{ formatBytes(selectedInstance?.fileSize) }}
          </el-descriptions-item>
          <el-descriptions-item label="下载次数" v-if="selectedInstance">
            {{ selectedInstance?.downloadedCount }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card shadow="hover" class="tabs-card">
        <el-tabs v-model="activeTab">
          <el-tab-pane
            v-for="tab in tabs"
            :key="tab.value"
            :label="tab.label"
            :name="tab.value"
          />
        </el-tabs>

        <div class="tab-content">
          <div v-show="activeTab === 'overview'" class="overview-content">
            <el-row :gutter="16">
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">总收入</div>
                  <div class="stat-value">¥ 123,456</div>
                  <div class="stat-trend positive">↑ 12.5%</div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">订单数</div>
                  <div class="stat-value">1,234</div>
                  <div class="stat-trend positive">↑ 8.3%</div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">用户数</div>
                  <div class="stat-value">567</div>
                  <div class="stat-trend positive">↑ 5.2%</div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">转化率</div>
                  <div class="stat-value">3.45%</div>
                  <div class="stat-trend negative">↓ 0.8%</div>
                </el-card>
              </el-col>
            </el-row>

            <div class="charts-container">
              <div
                v-for="(chart, index) in currentReport?.config?.charts"
                :key="chart.id"
                class="chart-wrapper"
              >
                <div class="chart-title">{{ chart.title }}</div>
                <div
                  ref="chartRefs"
                  :ref="(el) => { chartRefs[`chart_${index}`] = el }"
                  class="chart-container"
                ></div>
              </div>
            </div>
          </div>

          <div v-show="activeTab === 'charts'" class="charts-content">
            <div class="chart-toolbar">
              <el-button @click="handleZoomIn">
                <el-icon><ZoomIn /></el-icon>
                放大
              </el-button>
              <el-button @click="handleZoomOut">
                <el-icon><ZoomOut /></el-icon>
                缩小
              </el-button>
            </div>
            <div class="charts-container">
              <div
                v-for="(chart, index) in currentReport?.config?.charts"
                :key="chart.id"
                class="chart-wrapper"
              >
                <div class="chart-title">{{ chart.title }}</div>
                <div
                  ref="chartRefs"
                  :ref="(el) => { chartRefs[`chart_${index}`] = el }"
                  class="chart-container"
                ></div>
              </div>
            </div>
          </div>

          <div v-show="activeTab === 'data'" class="data-content">
            <el-table :data="mockTableData" border style="width: 100%">
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="date" label="日期" width="120" />
              <el-table-column prop="revenue" label="收入" width="120">
                <template #default="{ row }">
                  ¥ {{ row.revenue.toLocaleString() }}
                </template>
              </el-table-column>
              <el-table-column prop="orders" label="订单数" width="100" />
              <el-table-column prop="users" label="用户数" width="100" />
              <el-table-column prop="conversion" label="转化率" width="100" />
            </el-table>

            <div class="pagination-container">
              <el-pagination
                :total="100"
                :page-size="20"
                layout="total, prev, pager, next"
              />
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog
      v-model="exportTypeDialogVisible"
      title="导出报表"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="导出格式">
          <el-radio-group v-model="exportType">
            <el-radio-button label="pdf">PDF</el-radio-button>
            <el-radio-button label="excel">Excel</el-radio-button>
            <el-radio-button label="csv">CSV</el-radio-button>
            <el-radio-button label="image">图片</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="纸张大小" v-if="exportType === 'pdf'">
          <el-radio-group v-model="exportFormat">
            <el-radio-button label="A4">A4</el-radio-button>
            <el-radio-button label="A3">A3</el-radio-button>
            <el-radio-button label="letter">Letter</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="包含图表">
          <el-switch v-model="includeCharts" />
        </el-form-item>
        <el-form-item label="包含原始数据">
          <el-switch v-model="includeRawData" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exportTypeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDownload" :loading="generating">
          <el-icon><Download /></el-icon>
          下载
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="shareDialogVisible"
      title="分享报表"
      width="600px"
    >
      <el-form :model="shareForm" label-width="100px">
        <el-form-item label="启用分享">
          <el-switch v-model="shareForm.enabled" />
        </el-form-item>
        <template v-if="shareForm.enabled">
          <el-form-item label="分享用户">
            <el-select
              v-model="shareForm.users"
              multiple
              placeholder="选择用户"
              style="width: 100%"
            >
              <el-option
                v-for="opt in userOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="分享角色">
            <el-select
              v-model="shareForm.roles"
              multiple
              placeholder="选择角色"
              style="width: 100%"
            >
              <el-option
                v-for="opt in roleOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="有效期">
            <el-input-number v-model="shareForm.expireDays" :min="1" :max="365" />
            <span style="margin-left: 8px">天</span>
          </el-form-item>
          <el-form-item label="允许下载">
            <el-switch v-model="shareForm.allowDownload" />
          </el-form-item>
          <el-form-item label="允许打印">
            <el-switch v-model="shareForm.allowPrint" />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="shareDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveShare">保存</el-button>
      </template>
    </el-dialog>

    <div class="export-progress" v-if="exportProgressVisible">
      <el-progress
        :percentage="reportsStore.exportProgress"
        :status="reportsStore.exportProgress === 100 ? 'success' : undefined"
      />
      <div class="progress-text">正在生成报表，请稍候...</div>
    </div>
  </div>
</template>

<style scoped>
.report-view {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-title {
  flex: 1;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.report-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-card,
.tabs-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-card {
  text-align: center;
  padding: 20px;
}

.stat-title {
  font-size: 14px;
  color: #999;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 14px;
}

.stat-trend.positive {
  color: #67C23A;
}

.stat-trend.negative {
  color: #F56C6C;
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-top: 20px;
}

.chart-wrapper {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 16px;
}

.chart-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 16px;
  text-align: center;
}

.chart-container {
  width: 100%;
  height: 300px;
}

.tab-content {
  padding: 20px 0;
}

.chart-toolbar {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.export-progress {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  padding: 40px;
  border-radius: 8px;
  z-index: 9999;
  min-width: 300px;
}

.progress-text {
  color: #fff;
  text-align: center;
  margin-top: 16px;
}

:deep(.el-descriptions__label) {
  width: 120px;
}
</style>
