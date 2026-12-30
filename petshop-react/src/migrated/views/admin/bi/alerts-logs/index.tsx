// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/alerts-logs/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, onUnmounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, RefreshCw, FileText } from '@/migration/compat/icons'
import type { AlertHistory } from '@/api/bi/alerts'
import { getAlertStatistics, exportAlerts } from '@/api/bi/alerts'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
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
const loading = ref(false)
const historyList = ref<AlertHistory[]>([])
const detailVisible = ref(false)
const currentAlert = ref<Partial<AlertHistory>>({})

const searchForm = reactive({
  alertId: '',
  level: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const statistics = ref({
  totalAlerts: 0,
  activeAlerts: 0,
  acknowledgedAlerts: 0,
  resolvedAlerts: 0,
  avgAcknowledgementTime: 0,
  avgResolutionTime: 0,
  byLevel: [] as any[],
  byType: [] as any[],
  byCategory: [] as any[],
  byStatus: [] as any[],
  byDay: [] as any[],
  topAlerts: [] as any[]
})

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const loadHistory = async () => {
  loading.value = true
  try {
    const res = await getAlertStatistics({
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    })
    statistics.value = res
    historyList.value = []
    pagination.total = 0
    renderChart()
  } catch (error) {
    toast.error('加载告警历史失败')
  } finally {
    loading.value = false
  }
}

const renderChart = () => {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '告警趋势统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['触发', '确认', '解决'],
      top: '30px'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: statistics.value.byDay?.map(item => item.date) || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '触发',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.triggered) || [],
        itemStyle: {
          color: '#ef4444'
        }
      },
      {
        name: '确认',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.acknowledged) || [],
        itemStyle: {
          color: '#f59e0b'
        }
      },
      {
        name: '解决',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.resolved) || [],
        itemStyle: {
          color: '#22c55e'
        }
      }
    ]
  }

  chartInstance.setOption(option)
}

const handleExport = async () => {
  try {
    const res = await exportAlerts({
      level: searchForm.level || undefined,
      status: searchForm.status || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      format: 'excel'
    })
    
    if (res.downloadUrl) {
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      link.click()
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const handleViewDetail = (row: AlertHistory) => {
  currentAlert.value = row
  detailVisible.value = true
}

const getLevelBadgeClass = (level: string) => {
  const classes: Record<string, string> = {
    critical: 'bg-red-500 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-gray-500 text-white'
  }
  return classes[level] || 'bg-gray-500 text-white'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    critical: '严重',
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[level] || level
}

const getActionBadgeClass = (action: string) => {
  const classes: Record<string, string> = {
    triggered: 'bg-red-100 text-red-700',
    acknowledged: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    suppressed: 'bg-gray-100 text-gray-700',
    escalated: 'bg-red-100 text-red-700'
  }
  return classes[action] || 'bg-gray-100 text-gray-700'
}

const getActionText = (action: string) => {
  const texts: Record<string, string> = {
    triggered: '触发',
    acknowledged: '确认',
    resolved: '解决',
    suppressed: '抑制',
    escalated: '升级'
  }
  return texts[action] || action
}

const handleReset = () => {
  Object.assign(searchForm, {
    alertId: '',
    level: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  loadHistory()
}

const handleResize = () => {
  chartInstance?.resize()
}

onMounted(() => {
  loadHistory()
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})

    return { __jsx: () => (
<div className={"vs-g1qp8g p-6"}><h2 className={"text-2xl font-bold text-gray-900 mb-6"}>告警日志</h2>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6"}><div className={"text-center"}><div className={"text-sm text-gray-500 mb-1"}>总告警数</div>
<div className={"text-2xl font-bold text-gray-900"}>{statistics.value?.totalAlerts}</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-1"}>活跃告警</div>
<div className={"text-2xl font-bold text-red-600"}>{statistics.value?.activeAlerts}</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-1"}>已确认</div>
<div className={"text-2xl font-bold text-yellow-600"}>{statistics.value?.acknowledgedAlerts}</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-1"}>已解决</div>
<div className={"text-2xl font-bold text-green-600"}>{statistics.value?.resolvedAlerts}</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-1"}>平均确认时间 (分钟)</div>
<div className={"text-2xl font-bold text-gray-900"}>{statistics.value?.avgAcknowledgementTime.toFixed(2)}</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-1"}>平均解决时间 (分钟)</div>
<div className={"text-2xl font-bold text-gray-900"}>{statistics.value?.avgResolutionTime.toFixed(2)}</div></div></div></CardContent></Card>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"w-full h-[400px]"} ref={__bindRef(chartRef)} /></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-start mb-4 flex-wrap gap-4"}><div className={"flex flex-wrap gap-3 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>告警 ID</label>
<Input className={"w-40"} value={searchForm.alertId ?? ''} onChange={(e) => { searchForm.alertId = e.target?.value ?? e }} placeholder={"请输入告警 ID"} /></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>级别</label>
<Select value={searchForm.level} onValueChange={(v) => { searchForm.level = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"critical"}>严重</SelectItem>
<SelectItem value={"high"}>高</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"low"}>低</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"unhandled"}>未处理</SelectItem>
<SelectItem value={"handled"}>已处理</SelectItem>
<SelectItem value={"ignored"}>已忽略</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>开始日期</label>
<Input className={"w-40"} type={"date"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} /></div>
<span className={"text-gray-500 pb-2"}>至</span>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>结束日期</label>
<Input className={"w-40"} type={"date"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} /></div></div>
<Button onClick={loadHistory}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button>
<Button variant={"outline"} onClick={loadHistory}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>日志 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>告警标题</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>级别</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>操作</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>操作人</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>备注</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>操作时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>操作</th></tr></thead>
<tbody >{(historyList.value)?.map((row, index) => (<tr className={"border-b last:border-0 hover:bg-gray-50"} key={index}><td className={"py-3 px-4 text-sm text-gray-900"}>{row.id}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.alertTitle}</td>
<td className={"py-3 px-4"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getLevelBadgeClass(row.level))}>{getLevelText(row.level)}</span></td>
<td className={"py-3 px-4"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getActionBadgeClass(row.action))}>{getActionText(row.action)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.performedByName}</td>
<td className={"py-3 px-4 text-sm text-gray-500 truncate max-w-xs"}>{row.notes}</td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><FileText className={"w-4 h-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2 items-center"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { loadHistory }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-gray-500"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; loadHistory() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; loadHistory() }}>下一页</Button></div></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >告警日志详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>日志 ID</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.id}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>告警 ID</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.alertId}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>告警标题</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.alertTitle}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>告警类型</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.alertType}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>级别</label>
<div ><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getLevelBadgeClass(currentAlert.value?.level || ''))}>{getLevelText(currentAlert.value?.level || '')}</span></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>操作</label>
<div ><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getActionBadgeClass(currentAlert.value?.action || ''))}>{getActionText(currentAlert.value?.action || '')}</span></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>操作人</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.performedByName}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>操作时间</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.createdAt}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-gray-500"}>备注</label>
<div className={"text-sm font-medium"}>{currentAlert.value?.notes || '-'}</div></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
