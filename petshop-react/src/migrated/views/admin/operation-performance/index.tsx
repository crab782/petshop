/* 由 petshop-vue 自动迁移生成：views/admin/operation-performance/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Trash2, Eye, Settings, TrendingUp } from '@/migration/compat/icons'
import {
  getPerformances,
  getPerformanceById,
  deletePerformance,
  getKPIS,
  deleteKPI,
  getPerformanceStats,
  getOperationUsers,
  type Performance,
  type KPI,
  type OperationUser
} from '@/api/admin/operationUser'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Dialog } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const performanceList = ref<Performance[]>([])
const kpiList = ref<KPI[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const periodFilter = ref('')
const gradeFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const kpiDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentPerformance = ref<Performance | null>(null)
const currentKPI = ref<KPI | null>(null)
const isEditKPI = ref(false)
const statsData = ref<any>({})

const formData = ref({
  name: '',
  description: '',
  targetValue: 0,
  weight: 0,
  unit: ''
})

const filteredPerformance = computed(() => {
  let result = performanceList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }
  
  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }
  
  if (periodFilter.value) {
    result = result.filter(item => item.period === periodFilter.value)
  }
  
  if (gradeFilter.value) {
    result = result.filter(item => item.grade === gradeFilter.value)
  }
  
  return result
})

const paginatedPerformance = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredPerformance.value.length
  return filteredPerformance.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.realName,
    value: user.id.toString()
  }))
})

const gradeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  A: { label: 'A', variant: 'default' },
  B: { label: 'B', variant: 'secondary' },
  C: { label: 'C', variant: 'outline' },
  D: { label: 'D', variant: 'outline' },
  E: { label: 'E', variant: 'destructive' }
}

const periodTypeMap: Record<string, string> = {
  monthly: '月度',
  quarterly: '季度',
  yearly: '年度'
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  periodFilter.value = ''
  gradeFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewDetail = async (row: Performance) => {
  currentPerformance.value = row
  try {
    const data = await getPerformanceById(row.id)
    currentPerformance.value = data
    toast.success('加载成功')
  } catch {
    toast.error('加载详情失败')
  }
}

const handleDelete = async (row: Performance) => {
  if (!confirm(`确定要删除 ${row.userName} 的 ${row.period} 绩效考核吗？`)) return
  try {
    await deletePerformance(row.id)
    toast.success('删除成功')
    loadPerformances()
  } catch {
    toast.error('删除失败')
  }
}

const handleViewKPI = () => {
  kpiDialogVisible.value = true
}

const handleAddKPI = () => {
  isEditKPI.value = false
  currentKPI.value = null
  formData.value = {
    name: '',
    description: '',
    targetValue: 0,
    weight: 0,
    unit: ''
  }
}

const handleEditKPI = (row: KPI) => {
  isEditKPI.value = true
  currentKPI.value = row
  formData.value = {
    name: row.name || row.kpiName,
    description: row.description || '',
    targetValue: (row.targetValue as number) || 0,
    weight: row.weight,
    unit: row.unit || ''
  }
}

const handleDeleteKPI = async (row: KPI) => {
  if (!confirm(`确定要删除 KPI 指标 "${row.name}" 吗？`)) return
  try {
    await deleteKPI(row.id)
    toast.success('删除成功')
    loadKPIs()
  } catch {
    toast.error('删除失败')
  }
}

const handleViewStats = async () => {
  statsDialogVisible.value = true
  loading.value = true
  try {
    const params: any = {}
    if (periodFilter.value) {
      params.period = periodFilter.value
    }
    const data = await getPerformanceStats(params)
    statsData.value = data
  } catch {
    toast.error('加载统计失败')
  } finally {
    loading.value = false
  }
}

const loadPerformances = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (periodFilter.value) {
      params.period = periodFilter.value
    }
    if (gradeFilter.value) {
      params.grade = gradeFilter.value
    }
    const data = await getPerformances(params)
    performanceList.value = data.content
    pagination.value.total = data.totalElements
  } catch {
    toast.error('加载绩效考核列表失败')
  } finally {
    loading.value = false
  }
}

const loadKPIs = async () => {
  try {
    const data = await getKPIS()
    kpiList.value = data
  } catch {
    toast.error('加载 KPI 列表失败')
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data.content
  } catch {
    toast.error('加载用户列表失败')
  }
}

const generatePeriodOptions = () => {
  const periods: string[] = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    periods.push(`${year}-${month}`)
  }
  return periods
}

const periodOptions = generatePeriodOptions()

onMounted(() => {
  loadUsers()
  loadPerformances()
  loadKPIs()
})

    return { __jsx: () => (
<div className={"vs-qc8ifx p-5"}><div className={"flex flex-col gap-5"}><Card ><div className={"p-4"}><div className={"flex flex-wrap gap-3"}><div className={"flex items-center gap-2"}><Search className={"w-4 h-4 text-gray-400"} />
<<<<<<< HEAD
<Input className={"w-50"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入人员姓名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select className={"w-40"} value={userFilter.value} onValueChange={(v) => { userFilter.value = v }} placeholder={"全部人员"}>{(userOptions.value)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</Select>
<Select className={"w-40"} value={periodFilter.value} onValueChange={(v) => { periodFilter.value = v }} placeholder={"全部周期"}>{(periodOptions)?.map((period) => (<SelectItem key={period} value={period}>{period}</SelectItem>))}</Select>
<Select className={"w-30"} value={gradeFilter.value} onValueChange={(v) => { gradeFilter.value = v }} placeholder={"全部等级"}><SelectItem value={"A"}>A</SelectItem>
=======
<Input className={"w-50"} onKeyUp={(e) => { if (e.key !== "Enter") return; return handleSearch() }} /></div>
<Select value="">{(userOptions.value)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</Select>
<Select value="">{(periodOptions)?.map((period) => (<SelectItem key={period} value={period}>{period}</SelectItem>))}</Select>
<Select value=""><SelectItem value={"A"}>A</SelectItem>
>>>>>>> origin/main
<SelectItem value={"B"}>B</SelectItem>
<SelectItem value={"C"}>C</SelectItem>
<SelectItem value={"D"}>D</SelectItem>
<SelectItem value={"E"}>E</SelectItem></Select>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button>
<Button variant={"secondary"} onClick={handleViewKPI}><Settings className={"w-4 h-4 mr-2"} />
 KPI 设置 </Button>
<Button variant={"outline"} onClick={handleViewStats}><TrendingUp className={"w-4 h-4 mr-2"} />
 绩效统计 </Button></div></div></Card>
<Card ><div className={"p-4"}><div className={"overflow-x-auto"}><Table ><TableHeader ><TableRow ><TableHead className={"w-16"}>ID</TableHead>
<TableHead >人员</TableHead>
<TableHead >考核周期</TableHead>
<TableHead >周期类型</TableHead>
<TableHead >KPI 得分</TableHead>
<TableHead >绩效得分</TableHead>
<TableHead >总分</TableHead>
<TableHead >等级</TableHead>
<TableHead >状态</TableHead>
<TableHead >评语</TableHead>
<TableHead className={"w-40"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedPerformance.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.userName}</TableCell>
<TableCell >{row.period}</TableCell>
<TableCell >{periodTypeMap[row.periodType] || row.periodType}</TableCell>
<TableCell >{row.kpiScore.toFixed(1)}</TableCell>
<TableCell >{row.performanceScore.toFixed(1)}</TableCell>
<TableCell className={"text-green-600 font-bold"}>{row.totalScore.toFixed(1)}</TableCell>
<TableCell ><Badge variant={gradeMap[row.grade]?.variant || 'outline'}>{gradeMap[row.grade]?.label || row.grade}</Badge></TableCell>
<TableCell >{row.status === 'submitted' ? (<Badge variant={"default"}>已提交</Badge>) : ((row.status === 'approved' ? (<Badge variant={"secondary"}>已批准</Badge>) : (<Badge variant={"outline"}>草稿</Badge>)))}
{row.status === 'approved' ? (<Badge variant={"secondary"}>已批准</Badge>) : (<Badge variant={"outline"}>草稿</Badge>)}
null</TableCell>
<TableCell >{row.comment || '-'}</TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></TableCell></TableRow>))}</TableBody></Table></div>
<div className={"flex justify-between items-center mt-4 pt-4 border-t"}><span className={"text-sm text-gray-500"}>共 
{pagination.value?.total}
 条</span>
<<<<<<< HEAD
<div className={"flex gap-2"}><Select className={"w-20"} value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onChange={loadPerformances}><SelectItem value={"10"}>10/页</SelectItem>
=======
<div className={"flex gap-2"}><Select value="" onValueChange={loadPerformances}><SelectItem value={"10"}>10/页</SelectItem>
>>>>>>> origin/main
<SelectItem value={"20"}>20/页</SelectItem>
<SelectItem value={"50"}>50/页</SelectItem>
<SelectItem value={"100"}>100/页</SelectItem></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { () => handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.value?.current}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { () => handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div></Card></div>
<Dialog open={kpiDialogVisible.value} onOpenChange={(v) => { kpiDialogVisible.value = v }}><div className={"fixed inset-0 z-50 flex items-center justify-center bg-black/50"}><div className={"bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"}><div className={"p-6 border-b flex justify-between items-center"}><h3 className={"text-lg font-semibold text-gray-900"}>{isEditKPI.value ? '编辑 KPI' : 'KPI 设置'}</h3>
<Button onClick={handleAddKPI}><Plus className={"w-4 h-4 mr-2"} />
 添加 KPI </Button></div>
<div className={"p-6"}><Table ><TableHeader ><TableRow ><TableHead >指标名称</TableHead>
<TableHead >描述</TableHead>
<TableHead >目标值</TableHead>
<TableHead >权重</TableHead>
<TableHead >状态</TableHead>
<TableHead className={"w-40"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(kpiList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.name}</TableCell>
<TableCell >{row.description || '-'}</TableCell>
<TableCell >{row.targetValue}
{row.unit}</TableCell>
<TableCell >{(row.weight * 100).toFixed(0)}
%</TableCell>
<TableCell >{row.status === 'active' ? (<Badge variant={"default"}>启用</Badge>) : (<Badge variant={"outline"}>禁用</Badge>)}
null</TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEditKPI(row) }}>编辑</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleDeleteKPI(row) }}>删除</Button></div></TableCell></TableRow>))}</TableBody></Table></div>
<div className={"p-6 border-t flex justify-end gap-2"}><Button variant={"outline"} onClick={(e) => { kpiDialogVisible.value = false }}>关闭</Button></div></div></div></Dialog>
<Dialog open={statsDialogVisible.value} onOpenChange={(v) => { statsDialogVisible.value = v }}><div className={"fixed inset-0 z-50 flex items-center justify-center bg-black/50"}><div className={"bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"}><div className={"p-6 border-b"}><h3 className={"text-lg font-semibold text-gray-900"}>绩效统计</h3></div>
<div className={"p-6"}><div className={"grid grid-cols-3 gap-4"}><div className={"text-center p-4 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-2"}>平均总分</div>
<div className={"text-3xl font-bold text-blue-500"}>{statsData.value?.avgTotalScore || 0}
分</div></div>
<div className={"text-center p-4 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-2"}>参与人数</div>
<div className={"text-3xl font-bold text-green-500"}>{statsData.value?.totalUsers || 0}</div></div>
<div className={"text-center p-4 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-2"}>考核次数</div>
<div className={"text-3xl font-bold text-purple-500"}>{statsData.value?.totalPerformances || 0}</div></div></div>
<div className={"border-t my-4"} />
<h4 className={"text-base font-semibold text-gray-900 mb-3"}>等级分布</h4>
<Table ><TableHeader ><TableRow ><TableHead className={"w-24"}>等级</TableHead>
<TableHead >人数</TableHead>
<TableHead >占比</TableHead></TableRow></TableHeader>
<TableBody >{(statsData.value?.gradeDistribution || [])?.map((row) => (<TableRow key={row.grade}><TableCell ><Badge variant={gradeMap[row.grade]?.variant || 'outline'}>{row.grade}</Badge></TableCell>
<TableCell >{row.count}</TableCell>
<TableCell >{row.percentage}
%</TableCell></TableRow>))}</TableBody></Table></div>
<div className={"p-6 border-t flex justify-end gap-2"}><Button variant={"outline"} onClick={(e) => { statsDialogVisible.value = false }}>关闭</Button></div></div></div></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
