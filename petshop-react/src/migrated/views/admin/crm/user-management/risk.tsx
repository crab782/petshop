// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/user-management/risk.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, CircleCheck, XCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRiskUsers,
  getRiskStats,
  recordViolation,
  getViolationRecords,
  getUserViolations,
  updateViolationStatus,
  adjustRiskLevel
} from '@/api/admin/crm'
import type { CRMUser, RiskStats, ViolationRecord, UserListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Risk = RiskPage
export default function RiskPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const riskUsers = ref<CRMUser[]>([])
const riskStats = ref<RiskStats | null>(null)
const selectedUsers = ref<CRMUser[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  riskLevel: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const violationDialogVisible = ref(false)
const currentUserId = ref<number | null>(null)
const currentUsername = ref('')
const userViolations = ref<ViolationRecord[]>([])
const violationForm = reactive({
  userId: 0,
  type: 'other' as 'spam' | 'fraud' | 'abuse' | 'cancel' | 'other',
  description: '',
  level: 'warning' as 'warning' | 'minor' | 'serious' | 'critical',
  penalty: ''
})

const riskChartRef = ref<HTMLElement | null>(null)
let riskChart: echarts.ECharts | null = null

const riskLevelOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' }
]

const violationTypeOptions = [
  { label: '垃圾信息', value: 'spam' },
  { label: '欺诈行为', value: 'fraud' },
  { label: '恶意行为', value: 'abuse' },
  { label: '恶意取消', value: 'cancel' },
  { label: '其他', value: 'other' }
]

const violationLevelOptions = [
  { label: '警告', value: 'warning' },
  { label: '轻微', value: 'minor' },
  { label: '严重', value: 'serious' },
  { label: '危急', value: 'critical' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadRiskUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.riskLevel = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadRiskUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadRiskUsers()
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === riskUsers.value.length) {
    selectedIds.value = []
    selectedUsers.value = []
  } else {
    selectedIds.value = riskUsers.value.map(u => u.id)
    selectedUsers.value = [...riskUsers.value]
  }
}

const toggleSelect = (user: CRMUser) => {
  const index = selectedIds.value.indexOf(user.id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
    selectedUsers.value = selectedUsers.value.filter(u => u.id !== user.id)
  } else {
    selectedIds.value.push(user.id)
    selectedUsers.value.push(user)
  }
}

const loadRiskUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      riskLevel: searchForm.riskLevel || undefined
    }
    
    const response = await getRiskUsers(params)
    riskUsers.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载风险用户列表失败')
    console.error('Error loading risk users:', error)
  } finally {
    loading.value = false
  }
}

const loadRiskStats = async () => {
  try {
    riskStats.value = await getRiskStats()
    await nextTick()
    initRiskChart()
  } catch (error) {
    console.error('Error loading risk stats:', error)
  }
}

const initRiskChart = () => {
  if (!riskChartRef.value || !riskStats.value) return
  
  if (riskChart) {
    riskChart.dispose()
  }
  riskChart = echarts.init(riskChartRef.value)
  
  const option: EChartsOption = {
    title: {
      text: '风险用户趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['高风险', '中风险', '低风险'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: riskStats.value.riskTrend.map(item => item.date)
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '高风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.highRisk),
        itemStyle: {
          color: '#F56C6C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '中风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.mediumRisk),
        itemStyle: {
          color: '#E6A23C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '低风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.lowRisk),
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          opacity: 0.3
        }
      }
    ]
  }
  
  riskChart.setOption(option)
  
    const __compatWindowListener1 = () => {
      riskChart?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

const handleViewDetail = (user: CRMUser) => {
  currentUserId.value = user.id
  currentUsername.value = user.username
  loadUserViolations(user.id)
  violationDialogVisible.value = true
}

const loadUserViolations = async (userId: number) => {
  try {
    userViolations.value = await getUserViolations(userId)
  } catch (error) {
    console.error('Error loading user violations:', error)
  }
}

const handleRecordViolation = async () => {
  if (!currentUserId.value) return
  
  const description = prompt('请输入违规描述')
  if (!description) {
    toast.warning('请输入违规描述')
    return
  }
  
  try {
    await recordViolation({
      userId: currentUserId.value,
      type: violationForm.type,
      description,
      level: violationForm.level
    })
    toast.success('违规记录成功')
    loadUserViolations(currentUserId.value)
    loadRiskStats()
  } catch (error) {
    toast.error('记录违规失败')
    console.error('Error recording violation:', error)
  }
}

const handleAdjustRiskLevel = async (user: CRMUser, newLevel: 'low' | 'medium' | 'high') => {
  try {
    await adjustRiskLevel(user.id, newLevel)
    toast.success('调整成功')
    await loadRiskUsers()
    await loadRiskStats()
  } catch (error) {
    toast.error('调整失败')
    console.error('Error adjusting risk level:', error)
  }
}

const handleProcessViolation = async (violation: ViolationRecord) => {
  const penalty = prompt('请输入处罚措施:')
  if (penalty === null) return
  
  try {
    await updateViolationStatus(violation.id, 'processed', penalty || undefined)
    toast.success('处理成功')
    if (currentUserId.value) {
      loadUserViolations(currentUserId.value)
    }
  } catch (error) {
    toast.error('处理失败')
    console.error('Error processing violation:', error)
  }
}

const getRiskLevelBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: level }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadRiskUsers()
  loadRiskStats()
})

onBeforeUnmount(() => {
  riskChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-8bjzuy risk-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>风险管理</span></nav>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-blue-100"}><AlertTriangle className={"h-6 w-6 text-blue-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{riskStats.value?.totalRiskUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>风险用户总数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-red-100"}><XCircle className={"h-6 w-6 text-red-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{riskStats.value?.highRiskUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>高风险用户</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-yellow-100"}><AlertTriangle className={"h-6 w-6 text-yellow-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{riskStats.value?.mediumRiskUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>中风险用户</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-green-100"}><CircleCheck className={"h-6 w-6 text-green-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{riskStats.value?.lowRiskUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>低风险用户</p></div></div></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(riskChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"用户名/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >风险等级</Label>
<Select value={searchForm.riskLevel} onValueChange={(v) => { searchForm.riskLevel = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(riskLevelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"text-sm text-muted-foreground mb-4"}>已选择 
{selectedUsers.value?.length}
 项</div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"w-12 px-4 py-3 text-left"}><input className={"h-4 w-4"} type={"checkbox"} checked={selectedIds.value?.length === riskUsers.value?.length && riskUsers.value?.length > 0} onChange={toggleSelectAll} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户名</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>手机号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>邮箱</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>风险等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>消费统计</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>注册时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 加载中... </td></tr>) : ((riskUsers.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null))}
{riskUsers.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null}
{(riskUsers.value)?.map((user) => (<tr className={"hover:bg-muted/50"} key={user.id}><td className={"px-4 py-3"}><input className={"h-4 w-4"} type={"checkbox"} checked={selectedIds.value?.includes(user.id)} onChange={(e) => { toggleSelect(user) }} /></td>
<td className={"px-4 py-3 text-sm"}>{user.id}</td>
<td className={"px-4 py-3 text-sm"}>{user.username}</td>
<td className={"px-4 py-3 text-sm"}>{user.phone || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{user.email || '-'}</td>
<td className={"px-4 py-3"}><Badge variant={getRiskLevelBadge(user.riskLevel || 'low').variant}>{getRiskLevelBadge(user.riskLevel || 'low').label}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(user.status).variant}>{getStatusBadge(user.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}><div >订单：
{user.orderCount || 0}</div>
<div >金额：¥
{(user.totalConsumption || 0).toFixed(2)}</div></td>
<td className={"px-4 py-3 text-sm"}>{user.createTime}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(user) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<DropdownMenu ><DropdownMenuTrigger as-child={true}><Button size={"sm"} variant={"outline"}> 调整等级 </Button></DropdownMenuTrigger>
<DropdownMenuContent ><DropdownMenuItem onClick={(e) => { handleAdjustRiskLevel(user, 'low') }}> 调至低风险 </DropdownMenuItem>
<DropdownMenuItem onClick={(e) => { handleAdjustRiskLevel(user, 'medium') }}> 调至中风险 </DropdownMenuItem>
<DropdownMenuItem onClick={(e) => { handleAdjustRiskLevel(user, 'high') }}> 调至高风险 </DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={violationDialogVisible.value} onOpenChange={(v) => { violationDialogVisible.value = v }}><DialogContent className={"sm:max-w-[800px]"}><DialogHeader ><DialogTitle >{currentUsername.value}
 - 违规管理</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"flex items-center justify-between"}><h4 className={"font-medium"}>违规记录</h4>
<Button size={"sm"} onClick={handleRecordViolation}> 记录违规 </Button></div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>描述</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>处罚</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时间</th>
{userViolations.value?.some(v => v.status === 'pending') ? (<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th>) : null}</tr></thead>
<tbody className={"divide-y"}>{(userViolations.value)?.map((violation) => (<tr className={"hover:bg-muted/50"} key={violation.id}><td className={"px-4 py-3 text-sm"}>{violation.type}</td>
<td className={"px-4 py-3 text-sm"}>{violation.description}</td>
<td className={"px-4 py-3"}><Badge variant={getRiskLevelBadge(violation.level).variant}>{getRiskLevelBadge(violation.level).label}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={violation.status === 'processed' ? 'default' : 'secondary'}>{violation.status === 'pending' ? '待处理' : '已处理'}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{violation.penalty}</td>
<td className={"px-4 py-3 text-sm"}>{violation.createTime}</td>
{userViolations.value?.some(v => v.status === 'pending') ? (<td className={"px-4 py-3"}>{violation.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleProcessViolation(violation) }}> 处理 </Button>) : null}</td>) : null}</tr>))}</tbody></table></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
