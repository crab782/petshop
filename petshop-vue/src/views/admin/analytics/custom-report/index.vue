<template>
  <div class="p-5">
    <div class="flex justify-between items-center mb-5">
      <h2 class="m-0 text-xl text-gray-800">自定义报表</h2>
      <div class="flex gap-3">
        <Button variant="default" @click="createNewReport">新建报表</Button>
      </div>
    </div>

    <div class="grid grid-cols-12 gap-5">
      <div class="col-span-3">
        <Card class="h-[calc(100vh-150px)] overflow-hidden">
          <CardHeader>
            <CardTitle class="text-lg">报表列表</CardTitle>
          </CardHeader>
          <CardContent class="p-0">
            <div class="max-h-[calc(100vh-250px)] overflow-y-auto">
              <div
                v-for="report in reports"
                :key="report.id"
                class="p-3 cursor-pointer mb-2 transition-all hover:bg-gray-50"
                :class="selectedReport?.id === report.id ? 'bg-blue-50 border-l-[3px] border-blue-500' : ''"
                @click="selectReport(report)"
              >
                <div class="font-medium text-gray-800">{{ report.reportName }}</div>
                <div class="text-xs text-gray-500 mt-1">{{ report.reportType }}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="col-span-9">
        <Card v-if="selectedReport">
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle class="text-lg">{{ isNewReport ? '新建报表' : '编辑报表' }}</CardTitle>
              <div class="flex gap-2">
                <Button variant="outline" @click="previewReport">预览</Button>
                <Button variant="default" @click="saveReport">保存</Button>
                <Button variant="secondary" @click="generateAndExport">生成并导出</Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-5">
                <div class="space-y-2">
                  <Label>报表名称</Label>
                  <Input v-model="reportForm.reportName" placeholder="请输入报表名称" />
                </div>
                <div class="space-y-2">
                  <Label>报表类型</Label>
                  <Select v-model="reportForm.reportType">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择报表类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="order">订单报表</SelectItem>
                      <SelectItem value="revenue">收入报表</SelectItem>
                      <SelectItem value="user">用户报表</SelectItem>
                      <SelectItem value="service">服务报表</SelectItem>
                      <SelectItem value="product">商品报表</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-5">
                <div class="space-y-2">
                  <Label>业务域</Label>
                  <Select v-model="reportForm.businessDomain">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择业务域" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ecommerce">电商</SelectItem>
                      <SelectItem value="service">服务</SelectItem>
                      <SelectItem value="user">用户</SelectItem>
                      <SelectItem value="finance">财务</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="space-y-2">
                  <Label>图表类型</Label>
                  <Select v-model="reportForm.chartType">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择图表类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="line">折线图</SelectItem>
                      <SelectItem value="bar">柱状图</SelectItem>
                      <SelectItem value="pie">饼图</SelectItem>
                      <SelectItem value="table">表格</SelectItem>
                      <SelectItem value="funnel">漏斗图</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div class="space-y-2">
                <Label>描述</Label>
                <textarea
                  v-model="reportForm.description"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="请输入报表描述"
                  :rows="2"
                />
              </div>

              <div class="border-t pt-4">
                <h4 class="text-sm font-medium mb-3 text-gray-600">维度配置</h4>
                <div class="bg-gray-50 rounded-md p-3 space-y-2">
                  <div v-for="(dim, index) in reportForm.dimensions" :key="index" class="flex gap-2 items-center">
                    <Input v-model="dim.fieldName" placeholder="字段名" class="w-[150px]" />
                    <Input v-model="dim.fieldLabel" placeholder="字段标签" class="w-[150px]" />
                    <Select v-model="dim.dataType">
                      <SelectTrigger class="w-[120px]">
                        <SelectValue placeholder="数据类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="string">字符串</SelectItem>
                        <SelectItem value="number">数字</SelectItem>
                        <SelectItem value="date">日期</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="destructive" size="icon" @click="removeDimension(index)">
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" @click="addDimension">+ 添加维度</Button>
                </div>
              </div>

              <div class="border-t pt-4">
                <h4 class="text-sm font-medium mb-3 text-gray-600">指标配置</h4>
                <div class="bg-gray-50 rounded-md p-3 space-y-2">
                  <div v-for="(metric, index) in reportForm.metrics" :key="index" class="flex gap-2 items-center">
                    <Input v-model="metric.fieldName" placeholder="字段名" class="w-[150px]" />
                    <Input v-model="metric.fieldLabel" placeholder="字段标签" class="w-[150px]" />
                    <Select v-model="metric.aggregationType">
                      <SelectTrigger class="w-[120px]">
                        <SelectValue placeholder="聚合类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sum">求和</SelectItem>
                        <SelectItem value="avg">平均</SelectItem>
                        <SelectItem value="count">计数</SelectItem>
                        <SelectItem value="max">最大值</SelectItem>
                        <SelectItem value="min">最小值</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="destructive" size="icon" @click="removeMetric(index)">
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" @click="addMetric">+ 添加指标</Button>
                </div>
              </div>

              <div class="border-t pt-4">
                <h4 class="text-sm font-medium mb-3 text-gray-600">筛选条件</h4>
                <div class="bg-gray-50 rounded-md p-3 space-y-2">
                  <div v-for="(filter, index) in reportForm.filters" :key="index" class="flex gap-2 items-center">
                    <Input v-model="filter.fieldName" placeholder="字段名" class="w-[150px]" />
                    <Select v-model="filter.operator">
                      <SelectTrigger class="w-[100px]">
                        <SelectValue placeholder="操作符" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="eq">=</SelectItem>
                        <SelectItem value="ne">!=</SelectItem>
                        <SelectItem value="gt">&gt;</SelectItem>
                        <SelectItem value="lt">&lt;</SelectItem>
                        <SelectItem value="gte">&gt;=</SelectItem>
                        <SelectItem value="lte">&lt;=</SelectItem>
                        <SelectItem value="like">包含</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input v-model="filter.value" placeholder="值" class="w-[150px]" />
                    <Button variant="destructive" size="icon" @click="removeFilter(index)">
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" @click="addFilter">+ 添加筛选条件</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card v-if="previewData" class="mt-5">
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle class="text-lg">报表预览</CardTitle>
              <div class="flex gap-2">
                <Button size="sm" variant="outline" @click="exportToExcel">导出Excel</Button>
                <Button size="sm" variant="outline" @click="exportToPdf">导出PDF</Button>
                <Button size="sm" variant="outline" @click="exportToCsv">导出CSV</Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div class="overflow-x-auto max-h-[400px]">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="bg-gray-50 border-b sticky top-0">
                    <th
                      v-for="header in previewData.headers"
                      :key="header"
                      class="px-4 py-3 text-left text-sm font-medium text-gray-600"
                    >
                      {{ header }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(row, index) in previewData.rows"
                    :key="index"
                    class="border-b hover:bg-gray-50"
                  >
                    <td
                      v-for="header in previewData.headers"
                      :key="header"
                      class="px-4 py-3 text-sm"
                    >
                      {{ row[header] }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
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

function showToast(message: string, type: 'success' | 'error' = 'success') {
  console.log(`[${type.toUpperCase()}] ${message}`)
}

async function saveReport() {
  try {
    if (isNewReport.value) {
      const response = await createReportConfig(reportForm.value as unknown as Partial<ReportConfig>)
      selectedReport.value = response.data
      isNewReport.value = false
      showToast('报表创建成功', 'success')
    } else {
      await updateReportConfig(selectedReport.value!.id, reportForm.value as unknown as Partial<ReportConfig>)
      showToast('报表更新成功', 'success')
    }
    fetchReports()
  } catch (error) {
    console.error('Failed to save report:', error)
    showToast('保存失败', 'error')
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
    showToast('预览失败', 'error')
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
    showToast('导出失败', 'error')
  }
}

async function exportToPdf() {
  if (!selectedReport.value?.id) return
  try {
    const blob = await exportReportToPdf(selectedReport.value.id)
    downloadFile(blob.data, `${reportForm.value.reportName || 'report'}.pdf`)
  } catch (error) {
    console.error('Failed to export to PDF:', error)
    showToast('导出失败', 'error')
  }
}

async function exportToCsv() {
  if (!selectedReport.value?.id) return
  try {
    const blob = await exportReportToCsv(selectedReport.value.id)
    downloadFile(blob.data, `${reportForm.value.reportName || 'report'}.csv`)
  } catch (error) {
    console.error('Failed to export to CSV:', error)
    showToast('导出失败', 'error')
  }
}

onMounted(() => {
  fetchReports()
})
</script>
