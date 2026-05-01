<template>
  <div class="custom-report-container">
    <div class="page-header">
      <h2>自定义报表</h2>
      <div class="header-actions">
        <el-button type="primary" @click="createNewReport">新建报表</el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="report-list-card">
          <template #header>
            <span>报表列表</span>
          </template>
          <div class="report-list">
            <div
              v-for="report in reports"
              :key="report.id"
              class="report-item"
              :class="{ active: selectedReport?.id === report.id }"
              @click="selectReport(report)"
            >
              <div class="report-name">{{ report.reportName }}</div>
              <div class="report-type">{{ report.reportType }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="18">
        <el-card v-if="selectedReport" class="report-editor-card">
          <template #header>
            <div class="editor-header">
              <span>{{ isNewReport ? '新建报表' : '编辑报表' }}</span>
              <div class="editor-actions">
                <el-button @click="previewReport">预览</el-button>
                <el-button type="primary" @click="saveReport">保存</el-button>
                <el-button type="success" @click="generateAndExport">生成并导出</el-button>
              </div>
            </div>
          </template>

          <el-form :model="reportForm" label-width="100px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="报表名称">
                  <el-input v-model="reportForm.reportName" placeholder="请输入报表名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="报表类型">
                  <el-select v-model="reportForm.reportType" placeholder="请选择报表类型">
                    <el-option label="订单报表" value="order" />
                    <el-option label="收入报表" value="revenue" />
                    <el-option label="用户报表" value="user" />
                    <el-option label="服务报表" value="service" />
                    <el-option label="商品报表" value="product" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="业务域">
                  <el-select v-model="reportForm.businessDomain" placeholder="请选择业务域">
                    <el-option label="电商" value="ecommerce" />
                    <el-option label="服务" value="service" />
                    <el-option label="用户" value="user" />
                    <el-option label="财务" value="finance" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="图表类型">
                  <el-select v-model="reportForm.chartType" placeholder="请选择图表类型">
                    <el-option label="折线图" value="line" />
                    <el-option label="柱状图" value="bar" />
                    <el-option label="饼图" value="pie" />
                    <el-option label="表格" value="table" />
                    <el-option label="漏斗图" value="funnel" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="描述">
              <el-input v-model="reportForm.description" type="textarea" :rows="2" placeholder="请输入报表描述" />
            </el-form-item>

            <el-divider content-position="left">维度配置</el-divider>

            <div class="dimension-config">
              <div v-for="(dim, index) in reportForm.dimensions" :key="index" class="config-item">
                <el-input v-model="dim.fieldName" placeholder="字段名" style="width: 150px" />
                <el-input v-model="dim.fieldLabel" placeholder="字段标签" style="width: 150px" />
                <el-select v-model="dim.dataType" placeholder="数据类型" style="width: 120px">
                  <el-option label="字符串" value="string" />
                  <el-option label="数字" value="number" />
                  <el-option label="日期" value="date" />
                </el-select>
                <el-button type="danger" :icon="Delete" circle @click="removeDimension(index)" />
              </div>
              <el-button type="primary" link @click="addDimension">+ 添加维度</el-button>
            </div>

            <el-divider content-position="left">指标配置</el-divider>

            <div class="metric-config">
              <div v-for="(metric, index) in reportForm.metrics" :key="index" class="config-item">
                <el-input v-model="metric.fieldName" placeholder="字段名" style="width: 150px" />
                <el-input v-model="metric.fieldLabel" placeholder="字段标签" style="width: 150px" />
                <el-select v-model="metric.aggregationType" placeholder="聚合类型" style="width: 120px">
                  <el-option label="求和" value="sum" />
                  <el-option label="平均" value="avg" />
                  <el-option label="计数" value="count" />
                  <el-option label="最大值" value="max" />
                  <el-option label="最小值" value="min" />
                </el-select>
                <el-button type="danger" :icon="Delete" circle @click="removeMetric(index)" />
              </div>
              <el-button type="primary" link @click="addMetric">+ 添加指标</el-button>
            </div>

            <el-divider content-position="left">筛选条件</el-divider>

            <div class="filter-config">
              <div v-for="(filter, index) in reportForm.filters" :key="index" class="config-item">
                <el-input v-model="filter.fieldName" placeholder="字段名" style="width: 150px" />
                <el-select v-model="filter.operator" placeholder="操作符" style="width: 100px">
                  <el-option label="=" value="eq" />
                  <el-option label="!=" value="ne" />
                  <el-option label=">" value="gt" />
                  <el-option label="<" value="lt" />
                  <el-option label=">=" value="gte" />
                  <el-option label="<=" value="lte" />
                  <el-option label="包含" value="like" />
                </el-select>
                <el-input v-model="filter.value" placeholder="值" style="width: 150px" />
                <el-button type="danger" :icon="Delete" circle @click="removeFilter(index)" />
              </div>
              <el-button type="primary" link @click="addFilter">+ 添加筛选条件</el-button>
            </div>
          </el-form>
        </el-card>

        <el-card v-if="previewData" class="preview-card">
          <template #header>
            <div class="preview-header">
              <span>报表预览</span>
              <div class="export-actions">
                <el-button size="small" @click="exportToExcel">导出Excel</el-button>
                <el-button size="small" @click="exportToPdf">导出PDF</el-button>
                <el-button size="small" @click="exportToCsv">导出CSV</el-button>
              </div>
            </div>
          </template>
          <el-table :data="previewData.rows" stripe max-height="400">
            <el-table-column
              v-for="header in previewData.headers"
              :key="header"
              :prop="header"
              :label="header"
            />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  getReportConfigs,
  createReportConfig,
  updateReportConfig,
  generateReport,
  exportReportToExcel,
  exportReportToPdf,
  exportReportToCsv,
  downloadFile,
  type ReportConfig,
  type ReportData
} from '@/api/analytics'

interface DimensionConfig {
  fieldName: string
  fieldLabel: string
  dataType: string
  formatPattern: string
  isRequired: boolean
  sortOrder: number
}

interface MetricConfig {
  fieldName: string
  fieldLabel: string
  aggregationType: string
  formatPattern: string
  sortOrder: number
}

interface FilterConfig {
  fieldName: string
  operator: string
  value: string
  valueType: string
}

const reports = ref<ReportConfig[]>([])
const selectedReport = ref<ReportConfig | null>(null)
const isNewReport = ref(false)
const previewData = ref<ReportData | null>(null)

const reportForm = ref<{
  reportName: string
  reportType: string
  businessDomain: string
  description: string
  chartType: string
  dimensions: DimensionConfig[]
  metrics: MetricConfig[]
  filters: FilterConfig[]
}>({
  reportName: '',
  reportType: '',
  businessDomain: '',
  description: '',
  chartType: 'table',
  dimensions: [],
  metrics: [],
  filters: []
})

async function fetchReports() {
  try {
    const response = await getReportConfigs()
    reports.value = response.data
  } catch (error) {
    console.error('Failed to fetch reports:', error)
  }
}

function selectReport(report: ReportConfig) {
  selectedReport.value = report
  isNewReport.value = false
  reportForm.value = {
    reportName: report.reportName,
    reportType: report.reportType,
    businessDomain: report.businessDomain || '',
    description: report.description || '',
    chartType: report.chartType || 'table',
    dimensions: report.dimensions || [],
    metrics: report.metrics || [],
    filters: report.filters || []
  }
  previewData.value = null
}

function createNewReport() {
  selectedReport.value = { id: 0 } as ReportConfig
  isNewReport.value = true
  reportForm.value = {
    reportName: '',
    reportType: '',
    businessDomain: '',
    description: '',
    chartType: 'table',
    dimensions: [],
    metrics: [],
    filters: []
  }
  previewData.value = null
}

function addDimension() {
  reportForm.value.dimensions.push({
    fieldName: '',
    fieldLabel: '',
    dataType: 'string',
    formatPattern: '',
    isRequired: false,
    sortOrder: reportForm.value.dimensions.length
  })
}

function removeDimension(index: number) {
  reportForm.value.dimensions.splice(index, 1)
}

function addMetric() {
  reportForm.value.metrics.push({
    fieldName: '',
    fieldLabel: '',
    aggregationType: 'sum',
    formatPattern: '',
    sortOrder: reportForm.value.metrics.length
  })
}

function removeMetric(index: number) {
  reportForm.value.metrics.splice(index, 1)
}

function addFilter() {
  reportForm.value.filters.push({
    fieldName: '',
    operator: 'eq',
    value: '',
    valueType: 'string'
  })
}

function removeFilter(index: number) {
  reportForm.value.filters.splice(index, 1)
}

async function saveReport() {
  try {
    if (isNewReport.value) {
      const response = await createReportConfig(reportForm.value as unknown as Partial<ReportConfig>)
      selectedReport.value = response.data
      isNewReport.value = false
      ElMessage.success('报表创建成功')
    } else {
      await updateReportConfig(selectedReport.value!.id, reportForm.value as unknown as Partial<ReportConfig>)
      ElMessage.success('报表更新成功')
    }
    fetchReports()
  } catch (error) {
    console.error('Failed to save report:', error)
    ElMessage.error('保存失败')
  }
}

async function previewReport() {
  if (!selectedReport.value?.id && !isNewReport.value) return

  try {
    const response = await generateReport(
      isNewReport.value ? 0 : selectedReport.value!.id,
      reportForm.value as unknown as Record<string, unknown>
    )
    previewData.value = response.data
  } catch (error) {
    console.error('Failed to preview report:', error)
    ElMessage.error('预览失败')
  }
}

async function generateAndExport() {
  await previewReport()
  if (previewData.value) {
    await exportToExcel()
  }
}

async function exportToExcel() {
  if (!selectedReport.value?.id) return
  try {
    const blob = await exportReportToExcel(selectedReport.value.id)
    downloadFile(blob.data, `${reportForm.value.reportName || 'report'}.xlsx`)
  } catch (error) {
    console.error('Failed to export to Excel:', error)
    ElMessage.error('导出失败')
  }
}

async function exportToPdf() {
  if (!selectedReport.value?.id) return
  try {
    const blob = await exportReportToPdf(selectedReport.value.id)
    downloadFile(blob.data, `${reportForm.value.reportName || 'report'}.pdf`)
  } catch (error) {
    console.error('Failed to export to PDF:', error)
    ElMessage.error('导出失败')
  }
}

async function exportToCsv() {
  if (!selectedReport.value?.id) return
  try {
    const blob = await exportReportToCsv(selectedReport.value.id)
    downloadFile(blob.data, `${reportForm.value.reportName || 'report'}.csv`)
  } catch (error) {
    console.error('Failed to export to CSV:', error)
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  fetchReports()
})
</script>

<style scoped>
.custom-report-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.report-list-card {
  height: calc(100vh - 150px);
  overflow: hidden;
}

.report-list {
  max-height: calc(100vh - 250px);
  overflow-y: auto;
}

.report-item {
  padding: 12px;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 8px;
  transition: all 0.3s;
}

.report-item:hover {
  background: #f5f7fa;
}

.report-item.active {
  background: #ecf5ff;
  border-left: 3px solid #409eff;
}

.report-name {
  font-weight: 500;
  color: #303133;
}

.report-type {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.config-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.dimension-config,
.metric-config,
.filter-config {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.preview-card {
  margin-top: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.export-actions {
  display: flex;
  gap: 8px;
}
</style>
