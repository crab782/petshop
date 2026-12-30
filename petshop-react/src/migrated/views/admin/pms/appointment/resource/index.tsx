// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/appointment/resource/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import {
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Search,
  Calendar,
  Clock,
  Check,
  X,
  User,
  Building2,
  Wrench,
  Monitor,
  AlertCircle
} from '@/migration/compat/icons'
import type { EChartsOption } from 'echarts'
import { VueEcharts as VChart } from '@/migration/compat/vue-packages'
import type {
  ResourceSchedule,
  ResourceScheduleRequest,
  ResourceScheduleUpdateRequest
} from '@/api/pms/appointment-control'
import {
  getResourceSchedules,
  getResourceScheduleDetail,
  createResourceSchedule,
  updateResourceSchedule,
  deleteResourceSchedule,
  getResourceUsageStatistics,
  checkResourceConflict,
  getResourceAvailability
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
// 资源列表
const resourceList = ref<ResourceSchedule[]>([])

// 资源统计
const usageStatistics = reactive({
  totalSchedules: 0,
  availableSchedules: 0,
  bookedSchedules: 0,
  unavailableSchedules: 0,
  usageRate: 0,
  byResourceType: [] as Array<{
    resourceType: string
    total: number
    booked: number
    usageRate: number
  }>
})

// 查询参数
const queryParams = reactive({
  merchantId: undefined as number | undefined,
  resourceType: '',
  resourceId: undefined as number | undefined,
  startDate: '',
  endDate: '',
  status: '',
  page: 1,
  pageSize: 20
})

// 加载状态
const loading = ref(false)

// 分页
const pagination = reactive({
  total: 0,
  page: 1,
  pageSize: 20
})

// 日历视图
const calendarView = ref<'day' | 'week' | 'month'>('week')
const currentDate = ref(new Date())

// 对话框
const dialogVisible = ref(false)
const dialogTitle = computed(() => editingId.value ? '编辑排班' : '创建排班')
const editingId = ref<number | undefined>()

// 表单数据
const form = reactive({
  merchantId: 1,
  resourceType: 'staff' as 'staff' | 'vet' | 'room' | 'equipment',
  resourceName: '',
  resourceId: 1,
  scheduleDate: new Date().toISOString().split('T')[0],
  startTime: '09:00',
  endTime: '18:00',
  status: 'available' as 'available' | 'booked' | 'unavailable'
})

// 表单引用
const formRef = ref()

// 资源类型选项
const resourceTypeOptions = [
  { label: '技师', value: 'staff' },
  { label: '兽医', value: 'vet' },
  { label: '房间', value: 'room' },
  { label: '设备', value: 'equipment' }
]

// 资源状态选项
const statusOptions = [
  { label: '可用', value: 'available', color: 'bg-green-500' },
  { label: '已预订', value: 'booked', color: 'bg-blue-500' },
  { label: '不可用', value: 'unavailable', color: 'bg-red-500' }
]

// 资源使用率图表
const usageChartData = ref<EChartsOption>({
  title: {
    text: '资源使用率分析',
    left: 'center'
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle'
  },
  series: [
    {
      name: '资源状态',
      type: 'pie',
      radius: '60%',
      data: [
        { value: 0, name: '可用', itemStyle: { color: '#67C23A' } },
        { value: 0, name: '已预订', itemStyle: { color: '#409EFF' } },
        { value: 0, name: '不可用', itemStyle: { color: '#F56C6C' } }
      ] as Array<{ value: number; name: string; itemStyle: { color: string } }>,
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

// 资源类型使用率图表
const resourceTypeChartData = ref<EChartsOption>({
  title: {
    text: '各类资源使用率',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  legend: {
    data: ['使用率', '预订率'],
    top: '10%'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '20%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [] as string[]
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  series: [
    {
      name: '使用率',
      type: 'bar',
      data: [] as number[],
      itemStyle: {
        color: '#409EFF'
      },
      label: {
        show: true,
        formatter: '{c}%'
      }
    },
    {
      name: '预订率',
      type: 'bar',
      data: [] as number[],
      itemStyle: {
        color: '#67C23A'
      },
      label: {
        show: true,
        formatter: '{c}%'
      }
    }
  ]
})

// 状态标签类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, 'default' | 'secondary' | 'destructive'> = {
    available: 'default',
    booked: 'secondary',
    unavailable: 'destructive'
  }
  return typeMap[status] || 'default'
}

// 资源类型标签
const getResourceTypeLabel = (type: string) => {
  const option = resourceTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

// 加载资源列表
const loadResourceList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      pageSize: queryParams.pageSize
    }
    
    if (queryParams.resourceType) params.resourceType = queryParams.resourceType
    if (queryParams.resourceId) params.resourceId = queryParams.resourceId
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate
    if (queryParams.status) params.status = queryParams.status

    const res = await getResourceSchedules(params)
    if (res.code === 200 && res.data) {
      resourceList.value = res.data
      pagination.total = res.data.length
    }
  } catch (error) {
    toast.error('加载资源列表失败')
    console.error('加载资源列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadUsageStatistics = async () => {
  try {
    const params: any = {}
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate
    if (queryParams.resourceType) params.resourceType = queryParams.resourceType

    const res = await getResourceUsageStatistics(params)
    if (res.code === 200 && res.data) {
      usageStatistics.totalSchedules = res.data.totalSchedules
      usageStatistics.availableSchedules = res.data.availableSchedules
      usageStatistics.bookedSchedules = res.data.bookedSchedules
      usageStatistics.unavailableSchedules = res.data.unavailableSchedules
      usageStatistics.usageRate = res.data.usageRate
      usageStatistics.byResourceType = res.data.byResourceType

      // 更新饼图
      usageChartData.value.series![0].data = [
        { value: res.data.availableSchedules, name: '可用', itemStyle: { color: '#67C23A' } },
        { value: res.data.bookedSchedules, name: '已预订', itemStyle: { color: '#409EFF' } },
        { value: res.data.unavailableSchedules, name: '不可用', itemStyle: { color: '#F56C6C' } }
      ]

      // 更新柱状图
      if (res.data.byResourceType) {
        resourceTypeChartData.value.xAxis!.data = res.data.byResourceType.map(item => {
          const typeOption = resourceTypeOptions.find(opt => opt.value === item.resourceType)
          return typeOption?.label || item.resourceType
        })
        resourceTypeChartData.value.series![0].data = res.data.byResourceType.map(item => 
          parseFloat(item.usageRate.toFixed(2))
        )
        resourceTypeChartData.value.series![1].data = res.data.byResourceType.map(item => 
          parseFloat(((item.booked / item.total) * 100).toFixed(2))
        )
      }
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 打开创建对话框
const openCreateDialog = () => {
  editingId.value = undefined
  resetForm()
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = async (schedule: ResourceSchedule) => {
  editingId.value = schedule.id
  try {
    const res = await getResourceScheduleDetail(schedule.id)
    if (res.code === 200 && res.data) {
      const data = res.data
      form.merchantId = data.merchantId
      form.resourceType = data.resourceType
      form.resourceName = data.resourceName || ''
      form.resourceId = data.resourceId
      form.scheduleDate = data.scheduleDate
      form.startTime = data.startTime
      form.endTime = data.endTime
      form.status = data.status
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('加载排班详情失败')
    console.error('加载排班详情失败:', error)
  }
}

// 重置表单
const resetForm = () => {
  form.merchantId = 1
  form.resourceType = 'staff'
  form.resourceName = ''
  form.resourceId = 1
  form.scheduleDate = new Date().toISOString().split('T')[0]
  form.startTime = '09:00'
  form.endTime = '18:00'
  form.status = 'available'
}

// 冲突检测
const checkConflict = async () => {
  try {
    const res = await checkResourceConflict(
      form.merchantId,
      form.resourceType,
      form.resourceId,
      form.scheduleDate,
      form.startTime,
      form.endTime
    )

    if (res.code === 200 && res.data) {
      if (res.data.hasConflict) {
        const confirmed = window.confirm(
          `检测到 ${res.data.conflicts.length} 个时间冲突，是否继续保存？`
        )
        if (!confirmed) return false
      }
    }
    return true
  } catch (error) {
    console.error('冲突检测失败:', error)
    return true
  }
}

// 提交表单
const submitForm = async () => {
  try {
    // 冲突检测
    const hasConflict = await checkConflict()
    if (!hasConflict) return

    const data: ResourceScheduleRequest = {
      merchantId: form.merchantId,
      resourceType: form.resourceType,
      resourceId: form.resourceId,
      scheduleDate: form.scheduleDate,
      startTime: form.startTime,
      endTime: form.endTime,
      status: form.status
    }

    if (editingId.value) {
      const updateData: ResourceScheduleUpdateRequest = {
        status: form.status,
        startTime: form.startTime,
        endTime: form.endTime
      }
      await updateResourceSchedule(editingId.value, updateData)
      toast.success('更新成功')
    } else {
      await createResourceSchedule(data)
      toast.success('创建成功')
    }

    dialogVisible.value = false
    loadResourceList()
    loadUsageStatistics()
  } catch (error) {
    toast.error('操作失败')
    console.error('操作失败:', error)
  }
}

// 删除排班
const deleteSchedule = async (id: number) => {
  const confirmed = window.confirm('确定要删除这条排班记录吗？')
  if (!confirmed) return

  try {
    await deleteResourceSchedule(id)
    toast.success('删除成功')
    loadResourceList()
    loadUsageStatistics()
  } catch (error) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  queryParams.page = 1
  loadResourceList()
  loadUsageStatistics()
}

// 重置筛选
const resetFilter = () => {
  queryParams.resourceType = ''
  queryParams.resourceId = undefined
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.status = ''
  queryParams.page = 1
  loadResourceList()
  loadUsageStatistics()
}

// 刷新数据
const refreshData = () => {
  loadResourceList()
  loadUsageStatistics()
  toast.success('数据已刷新')
}

// 分页变化
const handleSizeChange = (val: number) => {
  queryParams.pageSize = val
  loadResourceList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  loadResourceList()
}

// 日历视图变化
const onCalendarViewChange = (view: 'day' | 'week' | 'month') => {
  calendarView.value = view
  loadResourceList()
}

// 查询资源可用性
const checkAvailability = async () => {
  if (!queryParams.merchantId || !queryParams.resourceType || !queryParams.startDate) {
    toast.warning('请选择商家、资源类型和日期')
    return
  }

  try {
    const res = await getResourceAvailability(
      queryParams.merchantId!,
      queryParams.resourceType,
      queryParams.startDate
    )

    if (res.code === 200 && res.data) {
      resourceList.value = res.data
      toast.success(`查询到 ${res.data.length} 个可用资源`)
    }
  } catch (error) {
    toast.error('查询可用性失败')
    console.error('查询可用性失败:', error)
  }
}

onMounted(() => {
  loadResourceList()
  loadUsageStatistics()
})

    return { __jsx: () => (
<div className={"vs-yg66gq appointment-resource min-h-screen bg-gray-50 p-6"}><div className={"page-header flex justify-between items-center mb-5"}><div className={"header-left"}><h2 className={"text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1"}><Calendar className={"text-blue-500"} size={24} />
 资源统筹 </h2>
<p className={"text-gray-600"}>PMS 系统 - 资源排班管理与使用率分析</p></div>
<div className={"header-right flex items-center gap-2"}><Button variant={"outline"} onClick={refreshData} disabled={loading.value}><RefreshCw size={16} className={cn("mr-2", { 'animate-spin': loading.value })} />
 刷新 </Button>
<Button onClick={openCreateDialog}><Plus className={"mr-2"} size={16} />
 创建排班 </Button></div></div>
<div className={"stats-row grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5"}><Card className={"stat-card total-card hover:shadow-lg hover:-translate-y-1 transition-all"}><CardContent className={"p-5"}><div className={"stat-title text-sm text-gray-500 mb-2"}>总排班数</div>
<div className={"stat-value text-3xl font-bold text-gray-900 mb-2"}>{usageStatistics.totalSchedules}</div>
<div className={"stat-detail text-xs text-gray-500"}>所有资源</div></CardContent></Card>
<Card className={"stat-card available-card hover:shadow-lg hover:-translate-y-1 transition-all"}><CardContent className={"p-5"}><div className={"stat-title text-sm text-gray-500 mb-2"}>可用资源</div>
<div className={"stat-value text-3xl font-bold text-green-600 mb-2"}>{usageStatistics.availableSchedules}</div>
<div className={"stat-detail text-xs text-gray-500"}> 占比：
{usageStatistics.totalSchedules > 0 ? ((usageStatistics.availableSchedules / usageStatistics.totalSchedules) * 100).toFixed(1) : 0}
% </div></CardContent></Card>
<Card className={"stat-card booked-card hover:shadow-lg hover:-translate-y-1 transition-all"}><CardContent className={"p-5"}><div className={"stat-title text-sm text-gray-500 mb-2"}>已预订</div>
<div className={"stat-value text-3xl font-bold text-blue-600 mb-2"}>{usageStatistics.bookedSchedules}</div>
<div className={"stat-detail text-xs text-gray-500"}> 占比：
{usageStatistics.totalSchedules > 0 ? ((usageStatistics.bookedSchedules / usageStatistics.totalSchedules) * 100).toFixed(1) : 0}
% </div></CardContent></Card>
<Card className={"stat-card usage-card hover:shadow-lg hover:-translate-y-1 transition-all"}><CardContent className={"p-5"}><div className={"stat-title text-sm text-gray-500 mb-2"}>使用率</div>
<div className={"stat-value text-3xl font-bold text-purple-600 mb-2"}>{usageStatistics.usageRate.toFixed(1)}
%</div>
<div className={"stat-detail text-xs text-gray-500"}> 平均资源利用率 </div></CardContent></Card></div>
<Card className={"mb-5"}><CardContent className={"p-5"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex flex-col gap-1"}><label className={"text-sm font-medium text-gray-700"}>资源类型</label>
<Select className={"w-36"} value={queryParams.resourceType} onValueChange={(v) => { queryParams.resourceType = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(resourceTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select className={"w-32"} value={queryParams.status} onValueChange={(v) => { queryParams.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium text-gray-700"}>开始日期</label>
<Input className={"w-40"} value={queryParams.startDate ?? ''} onChange={(e) => { queryParams.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium text-gray-700"}>结束日期</label>
<Input className={"w-40"} value={queryParams.endDate ?? ''} onChange={(e) => { queryParams.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-2"} size={16} />
 搜索 </Button>
<Button variant={"outline"} onClick={resetFilter}><RefreshCw className={"mr-2"} size={16} />
 重置 </Button>
<Button variant={"secondary"} onClick={checkAvailability}><AlertCircle className={"mr-2"} size={16} />
 查询可用性 </Button></div></div></CardContent></Card>
<div className={"charts-row grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2 text-lg"}><Monitor className={"text-blue-500"} size={20} />
 资源状态分布 </CardTitle></CardHeader>
<CardContent ><v-chart option={usageChartData.value} autoresize={true} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2 text-lg"}><Wrench className={"text-green-500"} size={20} />
 各类资源使用率 </CardTitle></CardHeader>
<CardContent ><v-chart option={resourceTypeChartData.value} autoresize={true} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"flex items-center gap-2 text-lg"}> 资源列表 </CardTitle>
<div className={"view-switcher flex gap-1"}><Button variant={calendarView.value === 'day' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { onCalendarViewChange('day') }}> 日视图 </Button>
<Button variant={calendarView.value === 'week' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { onCalendarViewChange('week') }}> 周视图 </Button>
<Button variant={calendarView.value === 'month' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { onCalendarViewChange('month') }}> 月视图 </Button></div></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>排班 ID</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>商家</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>资源类型</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>资源名称</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>排班日期</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>开始时间</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>结束时间</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"9"}> 加载中... </td></tr>) : ((resourceList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"9"}> 暂无数据 </td></tr>) : ((resourceList.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><Badge variant={"outline"}>{getResourceTypeLabel(row.resourceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.resourceName}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{new Date(row.scheduleDate).toLocaleDateString('zh-CN')}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1"}><Clock size={14} />
 
{row.startTime}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1"}><Clock size={14} />
 
{row.endTime}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><Badge variant={getStatusType(row.status)}>{statusOptions.find(s => s.value === row.status)?.label || row.status}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { openEditDialog(row) }}><Pencil className={"mr-1"} size={14} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { deleteSchedule(row.id) }}><Trash2 className={"mr-1 text-red-500"} size={14} /></Button></div></td></tr>)))))}
{resourceList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"9"}> 暂无数据 </td></tr>) : ((resourceList.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><Badge variant={"outline"}>{getResourceTypeLabel(row.resourceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.resourceName}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{new Date(row.scheduleDate).toLocaleDateString('zh-CN')}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1"}><Clock size={14} />
 
{row.startTime}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1"}><Clock size={14} />
 
{row.endTime}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><Badge variant={getStatusType(row.status)}>{statusOptions.find(s => s.value === row.status)?.label || row.status}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { openEditDialog(row) }}><Pencil className={"mr-1"} size={14} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { deleteSchedule(row.id) }}><Trash2 className={"mr-1 text-red-500"} size={14} /></Button></div></td></tr>)))}
{(resourceList.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><Badge variant={"outline"}>{getResourceTypeLabel(row.resourceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{row.resourceName}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}>{new Date(row.scheduleDate).toLocaleDateString('zh-CN')}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1"}><Clock size={14} />
 
{row.startTime}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1"}><Clock size={14} />
 
{row.endTime}</td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><Badge variant={getStatusType(row.status)}>{statusOptions.find(s => s.value === row.status)?.label || row.status}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-900 border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { openEditDialog(row) }}><Pencil className={"mr-1"} size={14} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { deleteSchedule(row.id) }}><Trash2 className={"mr-1 text-red-500"} size={14} /></Button></div></td></tr>))}</tbody></table></div>
<div className={"flex justify-end items-center mt-4 gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { handleCurrentChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"text-sm text-gray-600"}> 第 
{pagination.page}
 页，共 
{Math.ceil(pagination.total / pagination.pageSize)}
 页 </span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)} onClick={(e) => { handleCurrentChange(pagination.page + 1) }}> 下一页 </Button></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle>
<DialogDescription > 填写排班信息 </DialogDescription></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid gap-2"}><label className={"text-sm font-medium"}>商家 ID</label>
<Input value={form.merchantId ?? ''} onChange={(e) => { form.merchantId = e.target?.value ?? e }} type={"number"} /></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>资源类型</label>
<Select value={form.resourceType} onValueChange={(v) => { form.resourceType = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(resourceTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>资源 ID</label>
<Input value={form.resourceId ?? ''} onChange={(e) => { form.resourceId = e.target?.value ?? e }} type={"number"} /></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>资源名称</label>
<Input value={form.resourceName ?? ''} onChange={(e) => { form.resourceName = e.target?.value ?? e }} placeholder={"选填"} /></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>排班日期</label>
<Input value={form.scheduleDate ?? ''} onChange={(e) => { form.scheduleDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>时间范围</label>
<div className={"flex gap-2 items-center"}><Input className={"flex-1"} value={form.startTime ?? ''} onChange={(e) => { form.startTime = e.target?.value ?? e }} type={"time"} />
<span className={"text-gray-500"}>至</span>
<Input className={"flex-1"} value={form.endTime ?? ''} onChange={(e) => { form.endTime = e.target?.value ?? e }} type={"time"} /></div></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={form.status} onValueChange={(v) => { form.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={submitForm}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
