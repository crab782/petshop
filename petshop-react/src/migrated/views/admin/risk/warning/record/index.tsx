// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/warning/record/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Bell, Clock, CircleCheck, TrendingUp, Check, Download, X, AlertTriangle } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getWarningRecordList,
  handleWarningRecord,
  batchHandleWarningRecords,
  exportWarningRecords,
  getWarningRecordStatistics,
  type WarningRecord
} from '@/api/risk/warning-management'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const queryForm = reactive({
  keyword: '',
  warningType: '',
  warningLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const setDateRange = (index: 0 | 1, value: string) => {
  const range: [string, string] = dateRange.value ? [...dateRange.value] : ['', '']
  range[index] = value
  dateRange.value = range
}

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<WarningRecord[]>([])
const loading = ref(false)
const selectedRows = ref<WarningRecord[]>([])

const stats = reactive({
  totalRecords: 0,
  pendingRecords: 0,
  resolvedRecords: 0,
  resolveRate: 0
})

const detailDialogVisible = ref(false)
const currentRecord = ref<WarningRecord | null>(null)

const processDialogVisible = ref(false)
const processLoading = ref(false)
const processForm = reactive({
  processResult: ''
})

let trendChart: ECharts | null = null
let levelChart: ECharts | null = null
let typeChart: ECharts | null = null
let responseTimeChart: ECharts | null = null

const trendChartRef = ref<HTMLElement>()
const levelChartRef = ref<HTMLElement>()
const typeChartRef = ref<HTMLElement>()
const responseTimeChartRef = ref<HTMLElement>()

const getWarningTypeTag = (type: string) => {
  const tagMap: Record<string, string> = {
    transaction: 'default',
    content: 'secondary',
    qualification: 'outline',
    data: 'outline',
    security: 'destructive',
    user: 'default',
    merchant: 'default',
    system: 'destructive'
  }
  return tagMap[type] || 'default'
}

const getWarningTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    transaction: '交易预警',
    content: '内容预警',
    qualification: '资质预警',
    data: '数据预警',
    security: '安全预警',
    user: '用户预警',
    merchant: '商家预警',
    system: '系统预警'
  }
  return textMap[type] || type
}

const getWarningLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getWarningLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'outline',
    notified: 'secondary',
    processing: 'default',
    resolved: 'secondary',
    ignored: 'outline'
  }
  return tagMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待处理',
    notified: '已通知',
    processing: '处理中',
    resolved: '已解决',
    ignored: '已忽略'
  }
  return textMap[status] || status
}

const formatTriggerData = (data: string) => {
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      warningType: queryForm.warningType,
      warningLevel: queryForm.warningLevel,
      status: queryForm.status,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    }
    const res = await getWarningRecordList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
    
    fetchStatistics()
  } catch (error) {
    toast.error('获取记录列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const res = await getWarningRecordStatistics({
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    })
    const statsData = res as any
    stats.totalRecords = statsData.totalRecords
    stats.pendingRecords = statsData.pendingRecords
    stats.resolvedRecords = statsData.resolvedRecords
    stats.resolveRate = statsData.totalRecords > 0 
      ? (statsData.resolvedRecords / statsData.totalRecords * 100) 
      : 0
    
    updateCharts(statsData)
  } catch (error) {
    console.error('获取统计数据失败', error)
  }
}

const updateCharts = (statsData: any) => {
  if (trendChartRef.value) {
    if (!trendChart) {
      trendChart = echarts.init(trendChartRef.value)
    }
    trendChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: statsData.trendData?.map((item: any) => item.date) || []
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '预警数量',
          type: 'line',
          smooth: true,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
            ])
          },
          itemStyle: {
            color: '#409EFF'
          },
          data: statsData.trendData?.map((item: any) => item.count) || []
        }
      ]
    })
  }

  if (levelChartRef.value) {
    if (!levelChart) {
      levelChart = echarts.init(levelChartRef.value)
    }
    levelChart.setOption({
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '预警级别',
          type: 'pie',
          radius: '50%',
          data: [
            { value: statsData.warningLevelDistribution?.low || 0, name: '低' },
            { value: statsData.warningLevelDistribution?.medium || 0, name: '中' },
            { value: statsData.warningLevelDistribution?.high || 0, name: '高' },
            { value: statsData.warningLevelDistribution?.critical || 0, name: '严重' }
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    })
  }

  if (typeChartRef.value) {
    if (!typeChart) {
      typeChart = echarts.init(typeChartRef.value)
    }
    typeChart.setOption({
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '预警类型',
          type: 'pie',
          radius: '50%',
          data: [
            { value: statsData.warningTypeDistribution?.transaction || 0, name: '交易预警' },
            { value: statsData.warningTypeDistribution?.content || 0, name: '内容预警' },
            { value: statsData.warningTypeDistribution?.qualification || 0, name: '资质预警' },
            { value: statsData.warningTypeDistribution?.data || 0, name: '数据预警' },
            { value: statsData.warningTypeDistribution?.security || 0, name: '安全预警' },
            { value: statsData.warningTypeDistribution?.user || 0, name: '用户预警' },
            { value: statsData.warningTypeDistribution?.merchant || 0, name: '商家预警' },
            { value: statsData.warningTypeDistribution?.system || 0, name: '系统预警' }
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    })
  }

  if (responseTimeChartRef.value) {
    if (!responseTimeChart) {
      responseTimeChart = echarts.init(responseTimeChartRef.value)
    }
    responseTimeChart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: ['0-5 分钟', '5-15 分钟', '15-30 分钟', '30-60 分钟', '1-2 小时', '2 小时以上']
      },
      yAxis: {
        type: 'value',
        name: '数量'
      },
      series: [
        {
          name: '响应时间分布',
          type: 'bar',
          barWidth: '40%',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          },
          data: [35, 28, 20, 12, 8, 5]
        }
      ]
    })
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.keyword = ''
  queryForm.warningType = ''
  queryForm.warningLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleSelectionChange = (selection: WarningRecord[]) => {
  selectedRows.value = selection
}

const toggleSelection = (row: WarningRecord) => {
  const index = selectedRows.value.findIndex(item => item.id === row.id)
  if (index > -1) {
    selectedRows.value.splice(index, 1)
  } else {
    selectedRows.value.push(row)
  }
}

const isSelected = (row: WarningRecord) => {
  return selectedRows.value.some(item => item.id === row.id)
}

const handleViewDetail = (row: WarningRecord) => {
  currentRecord.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: WarningRecord) => {
  currentRecord.value = row
  processForm.processResult = ''
  processDialogVisible.value = true
}

const handleSubmitProcess = async () => {
  if (!currentRecord.value) return
  
  if (!processForm.processResult.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  processLoading.value = true
  try {
    await handleWarningRecord(currentRecord.value.id, {
      status: 'resolved',
      processResult: processForm.processResult
    })
    toast.success('处理成功')
    processDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    processLoading.value = false
  }
}

const handleIgnore = async (row: WarningRecord) => {
  if (confirm('确定要忽略该预警吗？')) {
    try {
      await handleWarningRecord(row.id, {
        status: 'ignored',
        processResult: '忽略预警'
      })
      toast.success('已忽略')
      fetchData()
    } catch (error) {
      toast.error('操作失败')
    }
  }
}

const handleBatchHandle = async () => {
  const result = prompt('请输入处理结果')
  if (result) {
    processLoading.value = true
    try {
      await batchHandleWarningRecords(
        selectedRows.value.map(item => item.id),
        {
          status: 'resolved',
          processResult: result
        }
      )
      toast.success('批量处理成功')
      fetchData()
    } catch (error) {
      toast.error('批量处理失败')
    } finally {
      processLoading.value = false
    }
  }
}

const handleExport = async () => {
  try {
    const params = {
      warningType: queryForm.warningType,
      warningLevel: queryForm.warningLevel,
      status: queryForm.status,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    }
    const blob = await exportWarningRecords(params as any)
    const url = window.URL.createObjectURL(blob as any)
    const link = document.createElement('a')
    link.href = url
    link.download = `预警记录_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

onMounted(() => {
  fetchData()
  
    const __compatWindowListener1 = () => {
      trendChart?.resize()
      levelChart?.resize()
      typeChart?.resize()
      responseTimeChart?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

    return { __jsx: () => (
<div className={"vs-tnwpzd p-5 space-y-5"}><div className={"grid grid-cols-4 gap-5"}><Card className={"hover:shadow-lg transition-shadow"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center"}><Bell className={"w-6 h-6 text-blue-500"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.totalRecords}</div>
<div className={"text-sm text-muted-foreground"}>预警总数</div></div></div></CardContent></Card>
<Card className={"hover:shadow-lg transition-shadow"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center"}><Clock className={"w-6 h-6 text-orange-500"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.pendingRecords}</div>
<div className={"text-sm text-muted-foreground"}>待处理</div></div></div></CardContent></Card>
<Card className={"hover:shadow-lg transition-shadow"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center"}><CircleCheck className={"w-6 h-6 text-green-500"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.resolvedRecords}</div>
<div className={"text-sm text-muted-foreground"}>已解决</div></div></div></CardContent></Card>
<Card className={"hover:shadow-lg transition-shadow"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-gray-500/20 flex items-center justify-center"}><TrendingUp className={"w-6 h-6 text-gray-500"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.resolveRate.toFixed(2)}
%</div>
<div className={"text-sm text-muted-foreground"}>处理率</div></div></div></CardContent></Card></div>
<Card ><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>预警名称</label>
<Input className={"w-48"} value={queryForm.keyword ?? ''} onChange={(e) => { queryForm.keyword = e.target?.value ?? e }} placeholder={"请输入预警名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警类型</label>
<Select value={queryForm.warningType} onValueChange={(v) => { queryForm.warningType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"transaction"}>交易预警</SelectItem>
<SelectItem value={"content"}>内容预警</SelectItem>
<SelectItem value={"qualification"}>资质预警</SelectItem>
<SelectItem value={"data"}>数据预警</SelectItem>
<SelectItem value={"security"}>安全预警</SelectItem>
<SelectItem value={"user"}>用户预警</SelectItem>
<SelectItem value={"merchant"}>商家预警</SelectItem>
<SelectItem value={"system"}>系统预警</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警级别</label>
<Select value={queryForm.warningLevel} onValueChange={(v) => { queryForm.warningLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"low"}>低</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"high"}>高</SelectItem>
<SelectItem value={"critical"}>严重</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"notified"}>已通知</SelectItem>
<SelectItem value={"processing"}>处理中</SelectItem>
<SelectItem value={"resolved"}>已解决</SelectItem>
<SelectItem value={"ignored"}>已忽略</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>触发时间</label>
<div className={"flex items-center gap-2"}><Input className={"w-36"} modelValue={dateRange.value?.[0] ?? ''} type={"date"} onUpdate={(v) => setDateRange(0, v)} />
<span className={"text-muted-foreground"}>至</span>
<Input className={"w-36"} modelValue={dateRange.value?.[1] ?? ''} type={"date"} onUpdate={(v) => setDateRange(1, v)} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"flex gap-2 mb-4"}><Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchHandle}><Check className={"w-4 h-4 mr-2"} />
 批量处理 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出记录 </Button></div></CardContent></Card>
<Card ><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"w-12 p-3 text-left"}><input className={"rounded border-gray-300"} type={"checkbox"} checked={selectedRows.value?.length === tableData.value?.length && tableData.value?.length > 0} onChange={(e) => { selectedRows.value = selectedRows.value?.length === tableData.value?.length ? [] : [...tableData] }} /></th>
<th className={"p-3 text-left font-medium"}>预警名称</th>
<th className={"p-3 text-left font-medium w-28"}>预警类型</th>
<th className={"p-3 text-left font-medium w-24"}>预警级别</th>
<th className={"p-3 text-center font-medium w-24"}>触发值</th>
<th className={"p-3 text-center font-medium w-24"}>阈值</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-28"}>处理人</th>
<th className={"p-3 text-left font-medium w-36"}>触发时间</th>
<th className={"p-3 text-left font-medium w-52"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-red-50': row.status === 'pending' })}><td className={"p-3"}><input className={"rounded border-gray-300"} type={"checkbox"} checked={isSelected(row)} onChange={(e) => { toggleSelection(row) }} /></td>
<td className={"p-3 truncate max-w-36"}>{row.warningConfigName}</td>
<td className={"p-3"}><Badge variant={getWarningTypeTag(row.warningType)}>{getWarningTypeText(row.warningType)}</Badge></td>
<td className={"p-3"}><Badge variant={getWarningLevelTag(row.warningLevel)}>{getWarningLevelText(row.warningLevel)}</Badge></td>
<td className={"p-3 text-center"}>{row.triggerValue}</td>
<td className={"p-3 text-center"}>{row.threshold}</td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}>{row.processorName}</td>
<td className={"p-3"}>{row.createTime}</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleProcess(row) }}>处理</Button>
<Button className={"text-orange-600"} variant={"link"} size={"sm"} onClick={(e) => { handleIgnore(row) }}>忽略</Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between p-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={tableData.value?.length < pagination.pageSize} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<div className={"grid grid-cols-2 gap-5"}><Card ><CardHeader ><CardTitle >预警趋势</CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(trendChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card>
<Card ><CardHeader ><CardTitle >预警级别分布</CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(levelChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5"}><Card ><CardHeader ><CardTitle >预警类型分布</CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(typeChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card>
<Card ><CardHeader ><CardTitle >响应时间统计</CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(responseTimeChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >预警详情</DialogTitle></DialogHeader>
{currentRecord.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警名称</label>
<div className={"font-medium"}>{currentRecord.value?.warningConfigName}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警类型</label>
<div ><Badge variant={getWarningTypeTag(currentRecord.value?.warningType)}>{getWarningTypeText(currentRecord.value?.warningType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警级别</label>
<div ><Badge variant={getWarningLevelTag(currentRecord.value?.warningLevel)}>{getWarningLevelText(currentRecord.value?.warningLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentRecord.value?.status)}>{getStatusText(currentRecord.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>触发值</label>
<div className={"font-medium"}>{currentRecord.value?.triggerValue}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>阈值</label>
<div className={"font-medium"}>{currentRecord.value?.threshold}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>触发时间</label>
<div className={"font-medium"}>{currentRecord.value?.createTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>通知时间</label>
<div className={"font-medium"}>{currentRecord.value?.notifyTime || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理人</label>
<div className={"font-medium"}>{currentRecord.value?.processorName || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理结果</label>
<div className={"font-medium"}>{currentRecord.value?.processResult || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>触发数据</label>
<textarea className={"w-full h-36 p-2 border rounded-md bg-muted text-sm font-mono"} value={formatTriggerData(currentRecord.value?.triggerData)} readOnly={true} /></div></div></div>) : null}</DialogContent></Dialog>
<Dialog open={processDialogVisible.value} onOpenChange={(v) => { processDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >处理预警</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>预警名称</label>
<Input modelValue={currentRecord.value?.warningConfigName} disabled={true} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>处理结果 
<span className={"text-destructive"}>*</span></label>
<textarea className={"w-full h-36 p-2 border rounded-md resize-none"} value={processForm.processResult ?? ''} onChange={(e) => { processForm.processResult = e.target.value }} placeholder={"请输入处理结果"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { processDialogVisible.value = false }}>取消</Button>
<Button loading={processLoading.value} onClick={handleSubmitProcess}>提交</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
