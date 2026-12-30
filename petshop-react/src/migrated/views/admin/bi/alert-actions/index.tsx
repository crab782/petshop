// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/alert-actions/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, Search, RefreshCw, Edit, Cpu, CheckCircle, AlertTriangle } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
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
interface ActionItem {
  id: number
  alertId: number
  alertTitle: string
  alertType: string
  alertLevel: string
  actionType: string
  target: string
  result: string
  operatorName: string
  actionTime: string
  notes?: string
}

interface FilterForm {
  actionType: string
  dateRange: [Date, Date] | null
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

interface Stats {
  manualCount: number
  autoCount: number
  resolvedCount: number
  escalatedCount: number
}

const loading = ref(false)
const actionList = ref<ActionItem[]>([])
const detailVisible = ref(false)
const selectedAction = ref<ActionItem | null>(null)
const chartRef = ref<HTMLElement>()
let chart: ECharts | null = null

const filterForm = reactive<FilterForm>({
  actionType: '',
  dateRange: null
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 20,
  total: 0
})

const stats = reactive<Stats>({
  manualCount: 0,
  autoCount: 0,
  resolvedCount: 0,
  escalatedCount: 0
})

const getActionTypeBadgeClass = (type: string) => {
  const classes: Record<string, string> = {
    manual: 'bg-blue-100 text-blue-700',
    auto: 'bg-green-100 text-green-700',
    ignore: 'bg-gray-100 text-gray-700',
    escalate: 'bg-yellow-100 text-yellow-700'
  }
  return classes[type] || 'bg-gray-100 text-gray-700'
}

const getActionTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    manual: '手动处理',
    auto: '自动处理',
    ignore: '忽略',
    escalate: '升级处理'
  }
  return textMap[type] || type
}

const getResultBadgeClass = (result: string) => {
  const classes: Record<string, string> = {
    success: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700',
    partial: 'bg-yellow-100 text-yellow-700',
    pending: 'bg-gray-100 text-gray-700'
  }
  return classes[result] || 'bg-gray-100 text-gray-700'
}

const getResultText = (result: string) => {
  const textMap: Record<string, string> = {
    success: '处理成功',
    failed: '处理失败',
    partial: '部分成功',
    pending: '待处理'
  }
  return textMap[result] || result
}

const getLevelBadgeClass = (level: string) => {
  const classes: Record<string, string> = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700'
  }
  return classes[level] || 'bg-gray-100 text-gray-700'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const generateMockData = (): ActionItem[] => {
  const actionTypes = ['manual', 'auto', 'ignore', 'escalate']
  const results = ['success', 'failed', 'partial', 'pending']
  const levels = ['low', 'medium', 'high', 'critical']
  const targets = ['订单系统', '支付系统', '库存系统', '用户系统', '商家系统']
  
  return Array.from({ length: pagination.pageSize }, (_, i) => {
    const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)]
    return {
      id: (pagination.page - 1) * pagination.pageSize + i + 1,
      alertId: Math.floor(Math.random() * 1000) + 1,
      alertTitle: `预警标题${Math.floor(Math.random() * 100) + 1}`,
      alertType: 'revenue',
      alertLevel: levels[Math.floor(Math.random() * levels.length)],
      actionType: actionType,
      target: targets[Math.floor(Math.random() * targets.length)],
      result: results[Math.floor(Math.random() * results.length)],
      operatorName: actionType === 'auto' ? '系统' : `管理员${Math.floor(Math.random() * 10) + 1}`,
      actionTime: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString(),
      notes: '处理备注信息'
    }
  })
}

const fetchActions = async () => {
  loading.value = true
  try {
    const mockData = generateMockData()
    actionList.value = mockData
    pagination.total = 100
    
    stats.manualCount = Math.floor(Math.random() * 50)
    stats.autoCount = Math.floor(Math.random() * 50)
    stats.resolvedCount = Math.floor(Math.random() * 80)
    stats.escalatedCount = Math.floor(Math.random() * 20)
  } catch (error) {
    toast.error('加载处理记录失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  pagination.page = 1
  fetchActions()
}

const resetFilter = () => {
  filterForm.actionType = ''
  filterForm.dateRange = null
  pagination.page = 1
  fetchActions()
}

const viewDetail = (row: ActionItem) => {
  selectedAction.value = { ...row }
  detailVisible.value = true
  
  setTimeout(() => {
    initChart()
  }, 100)
}

const initChart = () => {
  if (!chartRef.value) return
  
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  
  const option = {
    title: {
      text: '处理效果趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['成功数', '失败数'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '成功数',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 100))
      },
      {
        name: '失败数',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 20))
      }
    ]
  }
  
  chart.setOption(option)
}

const exportData = () => {
  toast.success('开始导出数据，请稍候...')
  setTimeout(() => {
    toast.success('导出成功')
  }, 1500)
}

onMounted(() => {
  fetchActions()
})

    return { __jsx: () => (
<div className={"vs-bwpax p-6"}><Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"flex justify-between items-center"}><h2 className={"text-2xl font-bold text-gray-900"}>预警处理记录</h2>
<Button onClick={exportData}><Download className={"w-4 h-4 mr-2"} />
 导出数据 </Button></div></CardContent></Card>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理类型</label>
<Select value={filterForm.actionType} onValueChange={(v) => { filterForm.actionType = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"manual"}>手动处理</SelectItem>
<SelectItem value={"auto"}>自动处理</SelectItem>
<SelectItem value={"ignore"}>忽略</SelectItem>
<SelectItem value={"escalate"}>升级处理</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>开始日期</label>
<Input className={"w-40"} type={"date"} /></div>
<span className={"text-gray-500 pb-2"}>至</span>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>结束日期</label>
<Input className={"w-40"} type={"date"} /></div></div>
<Button onClick={handleFilter}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetFilter}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></CardContent></Card>
<div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600"}><Edit className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>手动处理</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.manualCount}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-400 to-teal-500"}><Cpu className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>自动处理</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.autoCount}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-400 to-cyan-500"}><CheckCircle className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>已解决</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.resolvedCount}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-pink-400 to-red-500"}><AlertTriangle className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>升级处理</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.escalatedCount}</div></div></div></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>预警标题</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-28"}>处理类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>处理对象</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-28"}>处理结果</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-28"}>操作人</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>处理时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>操作</th></tr></thead>
<tbody >{(actionList.value)?.map((row, index) => (<tr className={"border-b last:border-0 hover:bg-gray-50"} key={index}><td className={"py-3 px-4 text-sm text-gray-900"}>{row.id}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.alertTitle}</td>
<td className={"py-3 px-4"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getActionTypeBadgeClass(row.actionType))}>{getActionTypeText(row.actionType)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.target}</td>
<td className={"py-3 px-4"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getResultBadgeClass(row.result))}>{getResultText(row.result)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.operatorName}</td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{formatTime(row.actionTime)}</td>
<td className={"py-3 px-4"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(row) }}> 详情 </Button></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2 items-center"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { fetchActions }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-gray-500"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchActions() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; fetchActions() }}>下一页</Button></div></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >处理详情</DialogTitle></DialogHeader>
{selectedAction.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>预警 ID</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.alertId}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理 ID</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.id}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-gray-500"}>预警标题</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.alertTitle}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>预警类型</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.alertType}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>预警级别</label>
<div ><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getLevelBadgeClass(selectedAction.value?.alertLevel))}>{getLevelText(selectedAction.value?.alertLevel)}</span></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理类型</label>
<div ><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getActionTypeBadgeClass(selectedAction.value?.actionType))}>{getActionTypeText(selectedAction.value?.actionType)}</span></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理对象</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.target}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理结果</label>
<div ><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getResultBadgeClass(selectedAction.value?.result))}>{getResultText(selectedAction.value?.result)}</span></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>操作人</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.operatorName}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>处理时间</label>
<div className={"text-sm font-medium"}>{formatTime(selectedAction.value?.actionTime)}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-gray-500"}>备注</label>
<div className={"text-sm font-medium"}>{selectedAction.value?.notes || '-'}</div></div></div>
<div className={"w-full h-[300px]"} ref={__bindRef(chartRef)} /></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
