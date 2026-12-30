// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/project/monitor/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getProjectMonitors,
  getProjectMonitorDetail,
  getProjectMonitorSummary,
  type ProjectMonitor
} from '@/api/pms/project-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Server
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const monitorList = ref<ProjectMonitor[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const healthFilter = ref('')

const dialogVisible = ref(false)
const currentMonitor = ref<ProjectMonitor | null>(null)

const summary = ref({
  totalProjects: 0,
  healthyCount: 0,
  warningCount: 0,
  criticalCount: 0,
  avgUptime: 0
})

const filteredList = computed(() => {
  let result = monitorList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (healthFilter.value) {
    result = result.filter(item => item.health === healthFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.projectName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  healthFilter.value = ''
  loadMonitors()
}

const handleViewDetail = async (monitor: ProjectMonitor) => {
  try {
    const res = await getProjectMonitorDetail(monitor.id)
    if (res.code === 200 && res.data) {
      currentMonitor.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取监控详情失败')
    console.error('Error getting monitor detail:', error)
  }
}

const loadMonitors = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      health: healthFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getProjectMonitors(params)
    if (res.code === 200 && res.data) {
      monitorList.value = res.data
      setTotal(res.data.length)
    }

    loadSummary()
  } catch (error) {
    toast.error('加载项目监控失败')
    console.error('Error loading monitors:', error)
  } finally {
    loading.value = false
  }
}

const loadSummary = async () => {
  try {
    const res = await getProjectMonitorSummary({})
    if (res.code === 200 && res.data) {
      summary.value = res.data
    }
  } catch (error) {
    console.error('Error loading summary:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    inactive: 'secondary',
    maintenance: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '运行中',
    inactive: '已停止',
    maintenance: '维护中'
  }
  return texts[status] || status
}

const getHealthBadgeVariant = (health: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    healthy: 'default',
    warning: 'secondary',
    critical: 'destructive'
  }
  return variants[health] || 'outline'
}

const getHealthText = (health: string) => {
  const texts: Record<string, string> = {
    healthy: '健康',
    warning: '警告',
    critical: '严重'
  }
  return texts[health] || health
}

const getUptimeColor = (uptime: number) => {
  if (uptime >= 99) return 'text-green-500'
  if (uptime >= 95) return 'text-amber-500'
  return 'text-red-500'
}

onMounted(() => {
  loadMonitors()
})

    return { __jsx: () => (
<div className={"vs-6bqfum project-monitor p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >项目管理</span>
<span >/</span>
<span className={"text-foreground font-medium"}>项目监控</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><Server size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>监控项目</div>
<div className={"text-2xl font-bold"}>{summary.value?.totalProjects}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><CheckCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>健康</div>
<div className={"text-2xl font-bold text-green-500"}>{summary.value?.healthyCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><AlertTriangle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>警告</div>
<div className={"text-2xl font-bold text-amber-500"}>{summary.value?.warningCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"}><Activity size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>严重</div>
<div className={"text-2xl font-bold text-red-500"}>{summary.value?.criticalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><TrendingUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>平均可用率</div>
<div className={"text-2xl font-bold"}>{summary.value?.avgUptime}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入项目或商家名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>运行状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"active"}>运行中</SelectItem>
<SelectItem value={"inactive"}>已停止</SelectItem>
<SelectItem value={"maintenance"}>维护中</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>健康状态</Label>
<Select value={healthFilter.value} onValueChange={(v) => { healthFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"healthy"}>健康</SelectItem>
<SelectItem value={"warning"}>警告</SelectItem>
<SelectItem value={"critical"}>严重</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>监控 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>项目名称</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>运行状态</th>
<th className={"px-4 py-3 text-left font-medium"}>健康状态</th>
<th className={"px-4 py-3 text-left font-medium"}>可用率</th>
<th className={"px-4 py-3 text-left font-medium"}>响应时间</th>
<th className={"px-4 py-3 text-left font-medium"}>最后检查</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.projectName}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getHealthBadgeVariant(item.health)}>{getHealthText(item.health)}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-16 h-2"} modelValue={item.uptime} />
<span className={cn("text-sm font-bold", getUptimeColor(item.uptime))}>{item.uptime}
%</span></div></td>
<td className={"px-4 py-3"}>{item.responseTime}
ms</td>
<td className={"px-4 py-3"}>{item.lastCheckTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.projectName}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getHealthBadgeVariant(item.health)}>{getHealthText(item.health)}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-16 h-2"} modelValue={item.uptime} />
<span className={cn("text-sm font-bold", getUptimeColor(item.uptime))}>{item.uptime}
%</span></div></td>
<td className={"px-4 py-3"}>{item.responseTime}
ms</td>
<td className={"px-4 py-3"}>{item.lastCheckTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.projectName}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getHealthBadgeVariant(item.health)}>{getHealthText(item.health)}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-16 h-2"} modelValue={item.uptime} />
<span className={cn("text-sm font-bold", getUptimeColor(item.uptime))}>{item.uptime}
%</span></div></td>
<td className={"px-4 py-3"}>{item.responseTime}
ms</td>
<td className={"px-4 py-3"}>{item.lastCheckTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between px-4 py-3 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select modelValue={String(pageSize.value)} onValueChange={(v) => { (v: string) => setPageSize.value(Number(v)) }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-muted-foreground"}>条/页</span>
<div className={"flex gap-1"}><Button size={"sm"} variant={"outline"} disabled={page.value <= 1} onClick={(e) => { setPage.value(page.value - 1) }}> 上一页 </Button>
<Button size={"sm"} variant={"outline"} disabled={page.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { setPage.value(page.value + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >监控详情</DialogTitle></DialogHeader>
{currentMonitor.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>监控 ID</Label>
<div >{currentMonitor.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>项目名称</Label>
<div >{currentMonitor.value?.projectName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentMonitor.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>运行状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentMonitor.value?.status)}>{getStatusText(currentMonitor.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>健康状态</Label>
<div ><Badge variant={getHealthBadgeVariant(currentMonitor.value?.health)}>{getHealthText(currentMonitor.value?.health)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>可用率</Label>
<div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} modelValue={currentMonitor.value?.uptime} />
<span className={cn("font-bold", getUptimeColor(currentMonitor.value?.uptime))}>{currentMonitor.value?.uptime}
%</span></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>响应时间</Label>
<div >{currentMonitor.value?.responseTime}
ms</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>最后检查</Label>
<div >{currentMonitor.value?.lastCheckTime}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>监控地址</Label>
<div >{currentMonitor.value?.monitorUrl}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查间隔</Label>
<div >{currentMonitor.value?.checkInterval}
秒</div></div>
{currentMonitor.value?.metrics ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>性能指标</Label>
<div className={"grid grid-cols-2 gap-2"}>{(currentMonitor.value?.metrics)?.map((value, key) => (<div className={"flex justify-between"} key={key}><span >{key}
:</span>
<span className={"font-medium"}>{value}</span></div>))}</div></div>) : null}
{currentMonitor.value?.alerts && currentMonitor.value?.alerts.length > 0 ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>告警记录</Label>
<div className={"space-y-2"}>{(currentMonitor.value?.alerts)?.map((alert) => (<div className={"p-2 bg-muted/50 rounded text-sm"} key={alert.id}><div className={"flex justify-between"}><span >{alert.message}</span>
<span className={"text-muted-foreground"}>{alert.time}</span></div></div>))}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
