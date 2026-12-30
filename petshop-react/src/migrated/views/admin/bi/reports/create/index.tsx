// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/reports/create/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  Plus,
  Trash2,
  ArrowLeft,
  Eye,
  Save,
  Settings,
} from '@/migration/compat/icons'
import type { Report, ReportConfig } from '@/api/bi/reports'
import { createReport, updateReport, getReportDetail } from '@/api/bi/reports'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const reportId = computed(() => Number(route.query.id) || 0)
const isEdit = computed(() => !!reportId.value)

const loading = ref(false)
const saving = ref(false)
const previewVisible = ref(false)

const reportForm = reactive<Partial<Report>>({
  name: '',
  description: '',
  category: 'revenue',
  type: 'daily',
  status: 'draft',
  config: {
    dateRange: {
      type: 'relative',
      value: 30,
      unit: 'day'
    },
    metrics: [],
    dimensions: [],
    filters: [],
    charts: [],
    layout: 'grid'
  },
  schedule: {
    enabled: false,
    cron: '',
    recipients: []
  }
})

const categoryOptions = [
  { label: '营收报表', value: 'revenue' },
  { label: '订单报表', value: 'order' },
  { label: '用户报表', value: 'user' },
  { label: '商家报表', value: 'merchant' },
  { label: '商品报表', value: 'product' },
  { label: '服务报表', value: 'service' },
  { label: '综合报表', value: 'comprehensive' },
]

const typeOptions = [
  { label: '日报', value: 'daily' },
  { label: '周报', value: 'weekly' },
  { label: '月报', value: 'monthly' },
  { label: '季报', value: 'quarterly' },
  { label: '年报', value: 'yearly' },
  { label: '自定义', value: 'custom' },
]

const metricOptions = [
  { label: '营收金额', value: 'revenue_amount', category: 'revenue' },
  { label: '订单数量', value: 'order_count', category: 'order' },
  { label: '用户数量', value: 'user_count', category: 'user' },
  { label: '商家数量', value: 'merchant_count', category: 'merchant' },
  { label: '商品销量', value: 'product_sales', category: 'product' },
  { label: '服务预约', value: 'service_booking', category: 'service' },
  { label: '转化率', value: 'conversion_rate', category: 'conversion' },
  { label: '客单价', value: 'avg_order_value', category: 'revenue' },
]

const dimensionOptions = [
  { label: '日期', value: 'date' },
  { label: '小时', value: 'hour' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
  { label: '商品', value: 'product' },
  { label: '服务', value: 'service' },
  { label: '商家', value: 'merchant' },
  { label: '用户', value: 'user' },
  { label: '地区', value: 'region' },
  { label: '渠道', value: 'channel' },
]

const chartTypeOptions = [
  { label: '折线图', value: 'line' },
  { label: '柱状图', value: 'bar' },
  { label: '饼图', value: 'pie' },
  { label: '面积图', value: 'area' },
  { label: '散点图', value: 'scatter' },
  { label: '雷达图', value: 'radar' },
]

const activeStep = ref(0)

const steps = [
  { title: '基本信息', description: '设置报表名称和类型' },
  { title: '数据配置', description: '选择指标和维度' },
  { title: '图表配置', description: '配置图表类型和样式' },
  { title: '定时设置', description: '设置报表生成计划' },
]

const loadReport = async () => {
  if (!reportId.value) return
  
  loading.value = true
  try {
    const data = await getReportDetail(reportId.value)
    Object.assign(reportForm, data)
  } catch (error) {
    toast.error('加载报表失败')
  } finally {
    loading.value = false
  }
}

const handleAddMetric = () => {
  if (!reportForm.config) return
  if (!reportForm.config.metrics) {
    reportForm.config.metrics = []
  }
  reportForm.config.metrics.push({
    id: Date.now(),
    field: '',
    aggregation: 'sum',
    alias: ''
  })
}

const handleRemoveMetric = (index: number) => {
  reportForm.config?.metrics?.splice(index, 1)
}

const handleAddDimension = () => {
  if (!reportForm.config) return
  if (!reportForm.config.dimensions) {
    reportForm.config.dimensions = []
  }
  reportForm.config.dimensions.push({
    id: Date.now(),
    field: '',
    alias: ''
  })
}

const handleRemoveDimension = (index: number) => {
  reportForm.config?.dimensions?.splice(index, 1)
}

const handleAddChart = () => {
  if (!reportForm.config) return
  if (!reportForm.config.charts) {
    reportForm.config.charts = []
  }
  reportForm.config.charts.push({
    id: Date.now(),
    title: '',
    type: 'line',
    metrics: [],
    dimensions: [],
    options: {}
  })
}

const handleRemoveChart = (index: number) => {
  reportForm.config?.charts?.splice(index, 1)
}

const handlePrevStep = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const handleNextStep = () => {
  if (activeStep.value < steps.length - 1) {
    activeStep.value++
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const handleSave = async () => {
  saving.value = true
  try {
    if (isEdit.value) {
      await updateReport(reportId.value, reportForm)
      toast.success('更新报表成功')
    } else {
      await createReport(reportForm)
      toast.success('创建报表成功')
    }
    router.push('/admin/bi/reports')
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  if (isEdit.value) {
    loadReport()
  }
})

    return { __jsx: () => (
<div className={"vs-2xmyav p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} onClick={handleCancel}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<h2 className={"text-2xl font-bold text-gray-900 flex-1"}>{isEdit.value ? '编辑报表' : '创建报表'}</h2>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={handlePreview}><Eye className={"w-4 h-4 mr-2"} />
 预览 </Button>
<Button onClick={handleSave} disabled={saving.value}><Save className={"w-4 h-4 mr-2"} />
 保存 </Button></div></div>
<div className={"flex gap-6"}><div className={"w-64 shrink-0"}><Card ><CardContent className={"pt-6"}><div className={"space-y-4"}>{(steps)?.map((step, index) => (<div key={index} onClick={(e) => { activeStep.value = index }} className={cn("flex items-start gap-3 cursor-pointer", { 'opacity-50': index > activeStep.value })}><div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0", index < activeStep.value ? 'bg-green-500 text-white' : index === activeStep.value ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600')}>{index < activeStep.value ? '✓' : index + 1}</div>
<div ><div className={"font-medium text-sm"}>{step.title}</div>
<div className={"text-xs text-gray-500"}>{step.description}</div></div></div>))}</div></CardContent></Card></div>
<div className={"flex-1"}><Card ><CardHeader ><CardTitle >基本信息</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"name"}>报表名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={reportForm.name ?? ''} onChange={(e) => { reportForm.name = e.target?.value ?? e }} placeholder={"请输入报表名称"} /></div>
<div className={"space-y-2"}><Label htmlFor={"category"}>报表类别 
<span className={"text-red-500"}>*</span></Label>
<Select value={reportForm.category} onValueChange={(v) => { reportForm.category = v }}><SelectTrigger ><SelectValue placeholder={"请选择报表类别"} /></SelectTrigger>
<SelectContent >{(categoryOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"type"}>报表类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={reportForm.type} onValueChange={(v) => { reportForm.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择报表类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"status"}>状态</Label>
<Select value={reportForm.status} onValueChange={(v) => { reportForm.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"published"}>已发布</SelectItem></SelectContent></Select></div></div>
<div className={"space-y-2"}><Label htmlFor={"description"}>报表描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"description"} value={reportForm.description ?? ''} onChange={(e) => { reportForm.description = e.target.value }} rows={"3"} placeholder={"请输入报表描述"} /></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >数据配置</CardTitle></div></CardHeader>
<CardContent ><div className={"space-y-6"}><div ><div className={"flex justify-between items-center mb-4"}><h4 className={"font-medium"}>指标配置</h4>
<Button variant={"outline"} size={"sm"} onClick={handleAddMetric}><Plus className={"w-4 h-4 mr-2"} />
 添加指标 </Button></div>
{(reportForm.config?.metrics)?.map((metric, index) => (<div className={"bg-gray-50 rounded-lg p-4 mb-4"} key={metric.id}><div className={"flex justify-between items-center mb-4"}><span className={"font-medium"}>指标 
{index + 1}</span>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveMetric(index) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div>
<div className={"grid grid-cols-3 gap-4"}><div className={"space-y-2"}><Label >指标字段</Label>
<Select value={metric.field} onValueChange={(v) => { metric.field = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(metricOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >聚合方式</Label>
<Select value={metric.aggregation} onValueChange={(v) => { metric.aggregation = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"sum"}>求和</SelectItem>
<SelectItem value={"avg"}>平均值</SelectItem>
<SelectItem value={"max"}>最大值</SelectItem>
<SelectItem value={"min"}>最小值</SelectItem>
<SelectItem value={"count"}>计数</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >别名</Label>
<Input value={metric.alias ?? ''} onChange={(e) => { metric.alias = e.target?.value ?? e }} placeholder={"显示名称"} /></div></div></div>))}</div>
<div ><div className={"flex justify-between items-center mb-4"}><h4 className={"font-medium"}>维度配置</h4>
<Button variant={"outline"} size={"sm"} onClick={handleAddDimension}><Plus className={"w-4 h-4 mr-2"} />
 添加维度 </Button></div>
{(reportForm.config?.dimensions)?.map((dimension, index) => (<div className={"bg-gray-50 rounded-lg p-4 mb-4"} key={dimension.id}><div className={"flex justify-between items-center mb-4"}><span className={"font-medium"}>维度 
{index + 1}</span>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveDimension(index) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >维度字段</Label>
<Select value={dimension.field} onValueChange={(v) => { dimension.field = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(dimensionOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >别名</Label>
<Input value={dimension.alias ?? ''} onChange={(e) => { dimension.alias = e.target?.value ?? e }} placeholder={"显示名称"} /></div></div></div>))}</div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >图表配置</CardTitle>
<Button variant={"outline"} size={"sm"} onClick={handleAddChart}><Plus className={"w-4 h-4 mr-2"} />
 添加图表 </Button></div></CardHeader>
<CardContent >{(reportForm.config?.charts)?.map((chart, index) => (<div className={"bg-gray-50 rounded-lg p-4 mb-4"} key={chart.id}><div className={"flex justify-between items-center mb-4"}><span className={"font-medium"}>图表 
{index + 1}</span>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveChart(index) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div>
<div className={"grid grid-cols-2 gap-4 mb-4"}><div className={"space-y-2"}><Label >图表标题</Label>
<Input value={chart.title ?? ''} onChange={(e) => { chart.title = e.target?.value ?? e }} placeholder={"请输入图表标题"} /></div>
<div className={"space-y-2"}><Label >图表类型</Label>
<Select value={chart.type} onValueChange={(v) => { chart.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(chartTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div></div>))}</CardContent></Card>
<Card ><CardHeader ><CardTitle >定时设置</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"flex items-center space-x-2"}><Checkbox id={"schedule-enabled"} modelValue={reportForm.schedule!.enabled} onUpdate={(v) => { reportForm.schedule!.enabled = v }} />
<Label className={"cursor-pointer"} htmlFor={"schedule-enabled"}>启用定时生成</Label></div>
{reportForm.schedule?.enabled ? (<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"cron"}>生成时间 (Cron 表达式)</Label>
<Input id={"cron"} value={reportForm.schedule.cron ?? ''} onChange={(e) => { reportForm.schedule.cron = e.target?.value ?? e }} placeholder={"0 9 * * * (每天 9 点)"} />
<div className={"text-xs text-gray-500"}> 常用表达式：
<br  />
 每天 9 点：0 9 * * *
<br  />
 每周一 9 点：0 9 * * 1
<br  />
 每月 1 日 9 点：0 9 1 * * </div></div></div>) : null}</div></CardContent></Card>
<div className={"flex justify-between mt-6"}><Button variant={"outline"} onClick={handlePrevStep} disabled={activeStep.value === 0}> 上一步 </Button>
<Button onClick={handleNextStep} disabled={activeStep.value === steps.length - 1}> 下一步 </Button></div></div></div>
<Dialog open={previewVisible.value} onOpenChange={(v) => { previewVisible.value = v }}><DialogContent className={"max-w-4xl max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >报表预览</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表名称</label>
<div className={"text-sm font-medium"}>{reportForm.name || '-'}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表类别</label>
<div className={"text-sm font-medium"}>{categoryOptions.find(o => o.value === reportForm.category)?.label || '-'}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表类型</label>
<div className={"text-sm font-medium"}>{typeOptions.find(o => o.value === reportForm.type)?.label || '-'}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>状态</label>
<div ><Badge variant={reportForm.status === 'published' ? 'default' : 'secondary'}>{reportForm.status === 'published' ? '已发布' : '草稿'}</Badge></div></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表描述</label>
<div className={"text-sm font-medium"}>{reportForm.description || '-'}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>指标数量</label>
<div className={"text-sm font-medium"}>{reportForm.config?.metrics?.length || 0}
 个</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>维度数量</label>
<div className={"text-sm font-medium"}>{reportForm.config?.dimensions?.length || 0}
 个</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>图表数量</label>
<div className={"text-sm font-medium"}>{reportForm.config?.charts?.length || 0}
 个</div></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
