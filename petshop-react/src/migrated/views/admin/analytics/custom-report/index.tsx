// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/analytics/custom-report/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Trash2 } from '@/migration/compat/icons'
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

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-vhneze p-5"}><div className={"flex justify-between items-center mb-5"}><h2 className={"m-0 text-xl text-gray-800"}>自定义报表</h2>
<div className={"flex gap-3"}><Button variant={"default"} onClick={createNewReport}>新建报表</Button></div></div>
<div className={"grid grid-cols-12 gap-5"}><div className={"col-span-3"}><Card className={"h-[calc(100vh-150px)] overflow-hidden"}><CardHeader ><CardTitle className={"text-lg"}>报表列表</CardTitle></CardHeader>
<CardContent className={"p-0"}><div className={"max-h-[calc(100vh-250px)] overflow-y-auto"}>{(reports.value)?.map((report) => (<div key={report.id} onClick={(e) => { selectReport(report) }} className={cn("p-3 cursor-pointer mb-2 transition-all hover:bg-gray-50", selectedReport.value?.id === report.id ? 'bg-blue-50 border-l-[3px] border-blue-500' : '')}><div className={"font-medium text-gray-800"}>{report.reportName}</div>
<div className={"text-xs text-gray-500 mt-1"}>{report.reportType}</div></div>))}</div></CardContent></Card></div>
<div className={"col-span-9"}>{selectedReport.value ? (<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"text-lg"}>{isNewReport.value ? '新建报表' : '编辑报表'}</CardTitle>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={previewReport}>预览</Button>
<Button variant={"default"} onClick={saveReport}>保存</Button>
<Button variant={"secondary"} onClick={generateAndExport}>生成并导出</Button></div></div></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"grid grid-cols-2 gap-5"}><div className={"space-y-2"}><Label >报表名称</Label>
<Input value={reportForm.value?.reportName ?? ''} onChange={(e) => { reportForm.value.reportName = e.target?.value ?? e }} placeholder={"请输入报表名称"} /></div>
<div className={"space-y-2"}><Label >报表类型</Label>
<Select value={reportForm.value?.reportType} onValueChange={(v) => { reportForm.value.reportType = v }}><SelectTrigger ><SelectValue placeholder={"请选择报表类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"order"}>订单报表</SelectItem>
<SelectItem value={"revenue"}>收入报表</SelectItem>
<SelectItem value={"user"}>用户报表</SelectItem>
<SelectItem value={"service"}>服务报表</SelectItem>
<SelectItem value={"product"}>商品报表</SelectItem></SelectContent></Select></div></div>
<div className={"grid grid-cols-2 gap-5"}><div className={"space-y-2"}><Label >业务域</Label>
<Select value={reportForm.value?.businessDomain} onValueChange={(v) => { reportForm.value.businessDomain = v }}><SelectTrigger ><SelectValue placeholder={"请选择业务域"} /></SelectTrigger>
<SelectContent ><SelectItem value={"ecommerce"}>电商</SelectItem>
<SelectItem value={"service"}>服务</SelectItem>
<SelectItem value={"user"}>用户</SelectItem>
<SelectItem value={"finance"}>财务</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >图表类型</Label>
<Select value={reportForm.value?.chartType} onValueChange={(v) => { reportForm.value.chartType = v }}><SelectTrigger ><SelectValue placeholder={"请选择图表类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"line"}>折线图</SelectItem>
<SelectItem value={"bar"}>柱状图</SelectItem>
<SelectItem value={"pie"}>饼图</SelectItem>
<SelectItem value={"table"}>表格</SelectItem>
<SelectItem value={"funnel"}>漏斗图</SelectItem></SelectContent></Select></div></div>
<div className={"space-y-2"}><Label >描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={reportForm.value?.description ?? ''} onChange={(e) => { reportForm.value.description = e.target.value }} placeholder={"请输入报表描述"} rows={2} /></div>
<div className={"border-t pt-4"}><h4 className={"text-sm font-medium mb-3 text-gray-600"}>维度配置</h4>
<div className={"bg-gray-50 rounded-md p-3 space-y-2"}>{(reportForm.value?.dimensions)?.map((dim, index) => (<div className={"flex gap-2 items-center"} key={index}><Input className={"w-[150px]"} value={dim.fieldName ?? ''} onChange={(e) => { dim.fieldName = e.target?.value ?? e }} placeholder={"字段名"} />
<Input className={"w-[150px]"} value={dim.fieldLabel ?? ''} onChange={(e) => { dim.fieldLabel = e.target?.value ?? e }} placeholder={"字段标签"} />
<Select value={dim.dataType} onValueChange={(v) => { dim.dataType = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"数据类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"string"}>字符串</SelectItem>
<SelectItem value={"number"}>数字</SelectItem>
<SelectItem value={"date"}>日期</SelectItem></SelectContent></Select>
<Button variant={"destructive"} size={"icon"} onClick={(e) => { removeDimension(index) }}><Trash2 className={"w-4 h-4"} /></Button></div>))}
<Button variant={"ghost"} size={"sm"} onClick={addDimension}>+ 添加维度</Button></div></div>
<div className={"border-t pt-4"}><h4 className={"text-sm font-medium mb-3 text-gray-600"}>指标配置</h4>
<div className={"bg-gray-50 rounded-md p-3 space-y-2"}>{(reportForm.value?.metrics)?.map((metric, index) => (<div className={"flex gap-2 items-center"} key={index}><Input className={"w-[150px]"} value={metric.fieldName ?? ''} onChange={(e) => { metric.fieldName = e.target?.value ?? e }} placeholder={"字段名"} />
<Input className={"w-[150px]"} value={metric.fieldLabel ?? ''} onChange={(e) => { metric.fieldLabel = e.target?.value ?? e }} placeholder={"字段标签"} />
<Select value={metric.aggregationType} onValueChange={(v) => { metric.aggregationType = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"聚合类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"sum"}>求和</SelectItem>
<SelectItem value={"avg"}>平均</SelectItem>
<SelectItem value={"count"}>计数</SelectItem>
<SelectItem value={"max"}>最大值</SelectItem>
<SelectItem value={"min"}>最小值</SelectItem></SelectContent></Select>
<Button variant={"destructive"} size={"icon"} onClick={(e) => { removeMetric(index) }}><Trash2 className={"w-4 h-4"} /></Button></div>))}
<Button variant={"ghost"} size={"sm"} onClick={addMetric}>+ 添加指标</Button></div></div>
<div className={"border-t pt-4"}><h4 className={"text-sm font-medium mb-3 text-gray-600"}>筛选条件</h4>
<div className={"bg-gray-50 rounded-md p-3 space-y-2"}>{(reportForm.value?.filters)?.map((filter, index) => (<div className={"flex gap-2 items-center"} key={index}><Input className={"w-[150px]"} value={filter.fieldName ?? ''} onChange={(e) => { filter.fieldName = e.target?.value ?? e }} placeholder={"字段名"} />
<Select value={filter.operator} onValueChange={(v) => { filter.operator = v }}><SelectTrigger className={"w-[100px]"}><SelectValue placeholder={"操作符"} /></SelectTrigger>
<SelectContent ><SelectItem value={"eq"}>=</SelectItem>
<SelectItem value={"ne"}>!=</SelectItem>
<SelectItem value={"gt"}>&#62;</SelectItem>
<SelectItem value={"lt"}>&#60;</SelectItem>
<SelectItem value={"gte"}>&#62;=</SelectItem>
<SelectItem value={"lte"}>&#60;=</SelectItem>
<SelectItem value={"like"}>包含</SelectItem></SelectContent></Select>
<Input className={"w-[150px]"} value={filter.value ?? ''} onChange={(e) => { filter.value = e.target?.value ?? e }} placeholder={"值"} />
<Button variant={"destructive"} size={"icon"} onClick={(e) => { removeFilter(index) }}><Trash2 className={"w-4 h-4"} /></Button></div>))}
<Button variant={"ghost"} size={"sm"} onClick={addFilter}>+ 添加筛选条件</Button></div></div></div></CardContent></Card>) : null}
{previewData.value ? (<Card className={"mt-5"}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"text-lg"}>报表预览</CardTitle>
<div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={exportToExcel}>导出Excel</Button>
<Button size={"sm"} variant={"outline"} onClick={exportToPdf}>导出PDF</Button>
<Button size={"sm"} variant={"outline"} onClick={exportToCsv}>导出CSV</Button></div></div></CardHeader>
<CardContent ><div className={"overflow-x-auto max-h-[400px]"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b sticky top-0"}>{(previewData.value?.headers)?.map((header) => (<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"} key={header}>{header}</th>))}</tr></thead>
<tbody >{(previewData.value?.rows)?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}>{(previewData.value?.headers)?.map((header) => (<td className={"px-4 py-3 text-sm"} key={header}>{row[header]}</td>))}</tr>))}</tbody></table></div></CardContent></Card>) : null}</div></div></div>
    ) }
  })
  return __vm.__jsx()
}
