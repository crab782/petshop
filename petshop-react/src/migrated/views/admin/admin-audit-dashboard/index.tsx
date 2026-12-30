// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-audit-dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { FileText, User, Activity, AlertTriangle } from '@/migration/compat/icons'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import { getAuditOverview, getAuditStats, getSecurityAlertPage, handleSecurityAlert } from '@/api/audit'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useRouter } from '@/migration/compat/router'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const startDate = ref('')
const endDate = ref('')
const chartType = ref('operation')
const trendChartRef = ref<HTMLElement>()
const alertChartRef = ref<HTMLElement>()
const alertDialogOpen = ref(false)
const alertResult = ref('')
const currentAlert = ref<any>(null)
let trendChart: ECharts | null = null
let alertChart: ECharts | null = null

const overview = reactive({
  operationLog: null as any,
  loginLog: null as any,
  apiLog: null as any,
  securityAlert: null as any,
})

const recentAlerts = ref<any[]>([])

const loadOverview = async () => {
  try {
    const res = await getAuditOverview()
    if (res.code === 200) {
      Object.assign(overview, res.data)
    }
  } catch (error) {
    console.error('加载概览数据失败:', error)
  }
}

const loadCharts = async () => {
  try {
    const res = await getAuditStats(chartType.value)
    if (res.code === 200) {
      initTrendChart(res.data)
      initAlertChart(res.data)
    }
  } catch (error) {
    console.error('加载图表数据失败:', error)
  }
}

const initTrendChart = (data: any) => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: 'line',
        smooth: true,
        areaStyle: {},
      },
    ],
  }

  trendChart.setOption(option)
}

const initAlertChart = (data: any) => {
  if (!alertChartRef.value) return
  
  if (!alertChart) {
    alertChart = echarts.init(alertChartRef.value)
  }

  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '告警类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 10, name: '异地登录' },
          { value: 5, name: '频繁请求' },
          { value: 3, name: '异常操作' },
          { value: 2, name: '其他' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  }

  alertChart.setOption(option)
}

const loadRecentAlerts = async () => {
  try {
    const res = await getSecurityAlertPage({ pageNum: 1, pageSize: 10 })
    if (res.code === 200) {
      recentAlerts.value = res.data.records || []
    }
  } catch (error) {
    console.error('加载最近告警失败:', error)
  }
}

const handleAlert = (row: any) => {
  currentAlert.value = row
  alertResult.value = ''
  alertDialogOpen.value = true
}

const confirmHandleAlert = async () => {
  if (!currentAlert.value) return
  try {
    await handleSecurityAlert(currentAlert.value.id, alertResult.value || '已处理')
    toast.success('处理成功')
    alertDialogOpen.value = false
    loadRecentAlerts()
  } catch (error) {
    toast.error('处理失败')
  }
}

const getAlertLevelVariant = (level: string) => {
  const map: Record<string, any> = {
    LOW: 'secondary',
    MEDIUM: 'warning',
    HIGH: 'destructive',
    CRITICAL: 'destructive',
  }
  return map[level] || 'secondary'
}

const getAlertStatusVariant = (status: string) => {
  const map: Record<string, any> = {
    PENDING: 'warning',
    PROCESSING: 'default',
    RESOLVED: 'success',
    IGNORED: 'secondary',
  }
  return map[status] || 'secondary'
}

const __compatWindowListener1 = () => {
  trendChart?.resize()
  alertChart?.resize()
}
window.addEventListener('resize', __compatWindowListener1)
onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))

onMounted(() => {
  loadOverview()
  loadCharts()
  loadRecentAlerts()
})

    return { __jsx: () => (
<div className={"vs-2o6urt p-5"}><Card className={"mb-4"}><div className={"flex justify-between items-center p-4"}><h2 className={"text-xl font-bold"}>安全审计概览</h2>
<div className={"w-64"}><input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target.value }} />
<span className={"mx-2"}>至</span>
<input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target.value }} /></div></div></Card>
<div className={"grid grid-cols-4 gap-5 mb-6"}><Card ><CardContent className={"p-4"}><div className={"flex items-center justify-between"}><div ><p className={"text-gray-500 text-sm"}>操作日志总数</p>
<p className={"text-3xl font-bold text-blue-600 mt-2"}>{overview.operationLog?.totalCount || 0}</p>
<p className={"text-xs text-gray-400 mt-1"}> 成功率：
{overview.operationLog?.successRate || 0}
% </p></div>
<FileText className={"w-12 h-12 text-blue-500"} /></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex items-center justify-between"}><div ><p className={"text-gray-500 text-sm"}>登录日志总数</p>
<p className={"text-3xl font-bold text-green-600 mt-2"}>{overview.loginLog?.totalCount || 0}</p>
<p className={"text-xs text-gray-400 mt-1"}> 异常登录：
{overview.loginLog?.abnormalCount || 0}</p></div>
<User className={"w-12 h-12 text-green-500"} /></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex items-center justify-between"}><div ><p className={"text-gray-500 text-sm"}>API 调用总数</p>
<p className={"text-3xl font-bold text-purple-600 mt-2"}>{overview.apiLog?.totalCount || 0}</p>
<p className={"text-xs text-gray-400 mt-1"}> 平均耗时：
{overview.apiLog?.avgExecutionTime || 0}
ms </p></div>
<Activity className={"w-12 h-12 text-purple-500"} /></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex items-center justify-between"}><div ><p className={"text-gray-500 text-sm"}>安全告警</p>
<p className={"text-3xl font-bold text-red-600 mt-2"}>{overview.securityAlert?.totalCount || 0}</p>
<p className={"text-xs text-gray-400 mt-1"}> 待处理：
{overview.securityAlert?.pendingCount || 0}</p></div>
<AlertTriangle className={"w-12 h-12 text-red-500"} /></div></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5 mb-6"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"font-bold"}>操作日志趋势</CardTitle>
<div className={"flex gap-2"}><Button variant={chartType.value === 'operation' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { chartType.value = 'operation'; loadCharts() }}> 操作 </Button>
<Button variant={chartType.value === 'login' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { chartType.value = 'login'; loadCharts() }}> 登录 </Button>
<Button variant={chartType.value === 'api' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { chartType.value = 'api'; loadCharts() }}> API </Button></div></div></CardHeader>
<CardContent ><div className={"h-80"} ref={__bindRef(trendChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"font-bold"}>安全告警分布</CardTitle></CardHeader>
<CardContent ><div className={"h-80"} ref={__bindRef(alertChartRef)} /></CardContent></Card></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"font-bold"}>最近安全告警</CardTitle>
<Button size={"sm"} onClick={(e) => { $router.push('/admin/audit/alert') }}> 查看全部 </Button></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-28"}>告警类型</TableHead>
<TableHead className={"w-20"}>级别</TableHead>
<TableHead >标题</TableHead>
<TableHead className={"w-24"}>状态</TableHead>
<TableHead className={"w-40"}>时间</TableHead>
<TableHead className={"w-28"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(recentAlerts.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.alertType}</TableCell>
<TableCell ><Badge variant={getAlertLevelVariant(row.alertLevel)}>{row.alertLevel}</Badge></TableCell>
<TableCell >{row.alertTitle}</TableCell>
<TableCell ><Badge variant={getAlertStatusVariant(row.status)}>{row.status}</Badge></TableCell>
<TableCell >{row.createdAt}</TableCell>
<TableCell ><Button size={"sm"} variant={"outline"} onClick={(e) => { handleAlert(row) }}>处理</Button></TableCell></TableRow>))}</TableBody></Table></div></CardContent></Card>
<Dialog open={alertDialogOpen.value} onOpenChange={(e) => { alertDialogOpen.value = e }}><DialogContent ><DialogHeader ><DialogTitle >处理安全告警</DialogTitle>
<DialogDescription >请输入处理结果</DialogDescription></DialogHeader>
<textarea className={"w-full h-24 p-2 border rounded-md resize-none"} value={alertResult.value ?? ''} onChange={(e) => { alertResult.value = e.target.value }} placeholder={"请输入处理结果..."} />
<DialogFooter ><Button variant={"outline"} onClick={(e) => { alertDialogOpen.value = false }}>取消</Button>
<Button onClick={confirmHandleAlert}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
