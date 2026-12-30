// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/reports/view/index.vue */
import * as React from 'react'
import { useCompatSetup, __compatFnRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted, nextTick, onUnmounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  Download,
  Share2,
  ArrowLeft,
  Printer,
  ZoomIn,
  ZoomOut,
  Maximize,
  Loader2,
  Settings,
} from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import type { Report, ReportInstance } from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'
import { generateReport, getReportInstances, downloadReport } from '@/api/bi/reports'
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
const getBiReportsStore: any = undefined


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const __compatFnRefs = new Map()

















const route = useRoute()
const router = useRouter()
const reportsStore = getBiReportsStore()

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
    toast.error('加载报表失败')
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
    await generateReport(reportId.value, {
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
        toast.success('报表生成成功')
        fetchReportDetail()
      }
    }
    
    pollProgress()
  } catch (error: any) {
    exportProgressVisible.value = false
    generating.value = false
    reportsStore.finishExport()
    toast.error(error.message || '生成失败')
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
    toast.success('下载成功')
  } catch (error: any) {
    toast.error(error.message || '下载失败')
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
    toast.success('分享设置已保存')
    shareDialogVisible.value = false
  } catch (error) {
    toast.error('保存失败')
  }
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

const handleResize = () => {
  Object.values(chartInstances).forEach((chart) => {
    chart.resize()
  })
}

onMounted(() => {
  fetchReportDetail()
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  Object.values(chartInstances).forEach((chart) => {
    chart.dispose()
  })
})

    return { __jsx: () => (
<div className={"vs-cgx028 p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<h2 className={"text-2xl font-bold text-gray-900 flex-1"}>{currentReport.value?.name || '报表详情'}</h2>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button>
<Button variant={"outline"} onClick={handlePrint}><Printer className={"w-4 h-4 mr-2"} />
 打印 </Button>
<Button variant={"outline"} onClick={handleShare}><Share2 className={"w-4 h-4 mr-2"} />
 分享 </Button>
<Button variant={"outline"} onClick={handleFullScreen}><Maximize className={"w-4 h-4 mr-2"} />
 全屏 </Button>
<Button onClick={handleGenerate} disabled={generating.value}>{generating.value ? (<Loader2 className={"w-4 h-4 mr-2 animate-spin"} />) : null}
 生成报表 </Button></div></div>
<div className={"report-content space-y-6"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >报表信息</CardTitle>
<Select value={instanceId.value} onValueChange={(v) => { instanceId.value = v }} onValueChange={(val) => { selectedInstance.value = instances.value?.find(i => i.id === val) || null }}><SelectTrigger className={"w-52"}><SelectValue placeholder={"选择实例"} /></SelectTrigger>
<SelectContent >{(instances.value)?.map((instance) => (<SelectItem key={instance.id} value={instance.id}>{instance.period}</SelectItem>))}</SelectContent></Select></div></CardHeader>
<CardContent ><div className={"grid grid-cols-3 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表名称</label>
<div className={"text-sm font-medium"}>{currentReport.value?.name}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表类别</label>
<div className={"text-sm font-medium"}>{currentReport.value?.category}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表类型</label>
<div className={"text-sm font-medium"}>{currentReport.value?.type}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>状态</label>
<div ><Badge variant={currentReport.value?.status === 'published' ? 'default' : 'secondary'}>{currentReport.value?.status === 'published' ? '已发布' : '草稿'}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>创建时间</label>
<div className={"text-sm font-medium"}>{formatDate(currentReport.value?.createdAt)}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>最后生成时间</label>
<div className={"text-sm font-medium"}>{formatDate(currentReport.value?.lastGeneratedAt)}</div></div>
{selectedInstance.value ? (<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>文件大小</label>
<div className={"text-sm font-medium"}>{formatBytes(selectedInstance.value?.fileSize)}</div></div>) : null}
{selectedInstance.value ? (<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>下载次数</label>
<div className={"text-sm font-medium"}>{selectedInstance.value?.downloadedCount}</div></div>) : null}</div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex gap-4 border-b border-gray-200 mb-6"}>{(tabs)?.map((tab) => (<button key={tab.value} onClick={(e) => { activeTab.value = tab.value }} className={cn("pb-3 px-1 text-sm font-medium transition-colors", activeTab.value === tab.value ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700')}>{tab.label}</button>))}</div>
<div className={"overview-content"}><div className={"grid grid-cols-4 gap-4 mb-6"}><Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-2"}>总收入</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}>¥ 123,456</div>
<div className={"text-sm text-green-600"}>↑ 12.5%</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-2"}>订单数</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}>1,234</div>
<div className={"text-sm text-green-600"}>↑ 8.3%</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-2"}>用户数</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}>567</div>
<div className={"text-sm text-green-600"}>↑ 5.2%</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-2"}>转化率</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}>3.45%</div>
<div className={"text-sm text-red-600"}>↓ 0.8%</div></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-4"}>{(currentReport.value?.config?.charts)?.map((chart, index) => (<div className={"bg-white border rounded-lg p-4"} key={chart.id}><div className={"text-base font-semibold text-center mb-4"}>{chart.title}</div>
<div className={"w-full h-[300px]"} ref={__compatFnRef(__compatFnRefs, 'dref1_' + index, (el) => { chartRefs.value[`chart_${index}`] = el as HTMLElement })} /></div>))}</div></div>
<div className={"charts-content"}><div className={"flex justify-end gap-3 mb-4"}><Button variant={"outline"} size={"sm"}><ZoomIn className={"w-4 h-4 mr-2"} />
 放大 </Button>
<Button variant={"outline"} size={"sm"}><ZoomOut className={"w-4 h-4 mr-2"} />
 缩小 </Button></div>
<div className={"grid grid-cols-2 gap-4"}>{(currentReport.value?.config?.charts)?.map((chart, index) => (<div className={"bg-white border rounded-lg p-4"} key={chart.id}><div className={"text-base font-semibold text-center mb-4"}>{chart.title}</div>
<div className={"w-full h-[300px]"} ref={__compatFnRef(__compatFnRefs, 'dref3_' + index, (el) => { chartRefs.value[`chart_${index}`] = el as HTMLElement })} /></div>))}</div></div>
<div className={"data-content"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-32"}>日期</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-32"}>收入</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>订单数</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>用户数</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>转化率</th></tr></thead>
<tbody >{(mockTableData.value)?.map((row, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4 text-sm text-gray-900"}>{row.id}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.date}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>¥ 
{row.revenue.toLocaleString()}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.orders}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.users}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.conversion}</td></tr>))}</tbody></table></div></div></CardContent></Card></div>
<Dialog open={exportTypeDialogVisible.value} onOpenChange={(v) => { exportTypeDialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >导出报表</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >导出格式</Label>
<div className={"flex gap-2"}><Button variant={exportType.value === 'pdf' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportType.value = 'pdf' }}>PDF</Button>
<Button variant={exportType.value === 'excel' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportType.value = 'excel' }}>Excel</Button>
<Button variant={exportType.value === 'csv' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportType.value = 'csv' }}>CSV</Button>
<Button variant={exportType.value === 'image' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportType.value = 'image' }}>图片</Button></div></div>
{exportType.value === 'pdf' ? (<div className={"space-y-2"}><Label >纸张大小</Label>
<div className={"flex gap-2"}><Button variant={exportFormat.value === 'A4' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportFormat.value = 'A4' }}>A4</Button>
<Button variant={exportFormat.value === 'A3' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportFormat.value = 'A3' }}>A3</Button>
<Button variant={exportFormat.value === 'letter' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { exportFormat.value = 'letter' }}>Letter</Button></div></div>) : null}
<div className={"flex items-center space-x-2"}><Checkbox id={"includeCharts"} modelValue={includeCharts.value} onUpdate={(v) => { includeCharts.value = v }} />
<Label className={"cursor-pointer"} htmlFor={"includeCharts"}>包含图表</Label></div>
<div className={"flex items-center space-x-2"}><Checkbox id={"includeRawData"} modelValue={includeRawData.value} onUpdate={(v) => { includeRawData.value = v }} />
<Label className={"cursor-pointer"} htmlFor={"includeRawData"}>包含原始数据</Label></div></div>
<div className={"flex justify-end gap-3 mt-6"}><Button variant={"outline"} onClick={(e) => { exportTypeDialogVisible.value = false }}>取消</Button>
<Button onClick={handleDownload} disabled={generating.value}><Download className={"w-4 h-4 mr-2"} />
 下载 </Button></div></DialogContent></Dialog>
<Dialog open={shareDialogVisible.value} onOpenChange={(v) => { shareDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >分享报表</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"flex items-center space-x-2"}><Checkbox id={"shareEnabled"} modelValue={shareForm.enabled} onUpdate={(v) => { shareForm.enabled = v }} />
<Label className={"cursor-pointer"} htmlFor={"shareEnabled"}>启用分享</Label></div>
<><div className={"space-y-2"}><Label >分享用户</Label>
<Select value={shareForm.users} onValueChange={(v) => { shareForm.users = v }} multiple={true}><SelectTrigger ><SelectValue placeholder={"选择用户"} /></SelectTrigger>
<SelectContent >{(userOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >分享角色</Label>
<Select value={shareForm.roles} onValueChange={(v) => { shareForm.roles = v }} multiple={true}><SelectTrigger ><SelectValue placeholder={"选择角色"} /></SelectTrigger>
<SelectContent >{(roleOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"expireDays"}>有效期</Label>
<div className={"flex items-center gap-2"}><Input className={"w-24"} id={"expireDays"} type={"number"} value={shareForm.expireDays ?? ''} onChange={(e) => { shareForm.expireDays = e.target?.value ?? e }} min={"1"} max={"365"} />
<span className={"text-sm text-gray-500"}>天</span></div></div>
<div className={"flex items-center space-x-2"}><Checkbox id={"allowDownload"} modelValue={shareForm.allowDownload} onUpdate={(v) => { shareForm.allowDownload = v }} />
<Label className={"cursor-pointer"} htmlFor={"allowDownload"}>允许下载</Label></div>
<div className={"flex items-center space-x-2"}><Checkbox id={"allowPrint"} modelValue={shareForm.allowPrint} onUpdate={(v) => { shareForm.allowPrint = v }} />
<Label className={"cursor-pointer"} htmlFor={"allowPrint"}>允许打印</Label></div></></div>
<div className={"flex justify-end gap-3 mt-6"}><Button variant={"outline"} onClick={(e) => { shareDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSaveShare}>保存</Button></div></DialogContent></Dialog>
{exportProgressVisible.value ? (<div className={"fixed inset-0 bg-black/80 flex items-center justify-center z-50"}><div className={"bg-white rounded-lg p-8 min-w-[300px]"}><div className={"w-full bg-gray-200 rounded-full h-2 mb-4"}><div className={"bg-blue-600 h-2 rounded-full transition-all"} style={[{ width: reportsStore.exportProgress + '%' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"text-center text-white text-sm"}>正在生成报表，请稍候...</div></div></div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
