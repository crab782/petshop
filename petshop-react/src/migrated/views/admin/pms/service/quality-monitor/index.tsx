// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/service/quality-monitor/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getQualityMonitorRecords,
  getQualityMonitorDetail,
  getQualityMonitorStatistics,
  type QualityMonitorRecord
} from '@/api/pms/service-control'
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
  TrendingDown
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
const monitorList = ref<QualityMonitorRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const merchantFilter = ref('')
const dateRange = ref('')

const dialogVisible = ref(false)
const currentRecord = ref<QualityMonitorRecord | null>(null)

const statistics = ref({
  totalChecks: 0,
  passCount: 0,
  warningCount: 0,
  failCount: 0,
  passRate: 0,
  avgScore: 0
})

const filteredList = computed(() => {
  let result = monitorList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (merchantFilter.value) {
    result = result.filter(item => item.merchantName?.includes(merchantFilter.value))
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query)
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
  merchantFilter.value = ''
  dateRange.value = ''
  loadMonitorRecords()
}

const handleViewDetail = async (record: QualityMonitorRecord) => {
  try {
    const res = await getQualityMonitorDetail(record.id)
    if (res.code === 200 && res.data) {
      currentRecord.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取监控详情失败')
    console.error('Error getting monitor detail:', error)
  }
}

const loadMonitorRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      merchantName: merchantFilter.value || undefined,
      dateRange: dateRange.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getQualityMonitorRecords(params)
    if (res.code === 200 && res.data) {
      monitorList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载质量监控记录失败')
    console.error('Error loading monitor records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getQualityMonitorStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pass: 'default',
    warning: 'secondary',
    fail: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pass: '合格',
    warning: '警告',
    fail: '不合格'
  }
  return texts[status] || status
}

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-500'
  if (score >= 70) return 'text-amber-500'
  return 'text-red-500'
}

const getScoreProgressColor = (score: number) => {
  if (score >= 90) return 'bg-green-500'
  if (score >= 70) return 'bg-amber-500'
  return 'bg-red-500'
}

onMounted(() => {
  loadMonitorRecords()
})

    return { __jsx: () => (
<div className={"vs-twlx0 quality-monitor p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务项目管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>服务质量监控</span></nav>
<div className={"grid grid-cols-6 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><Activity size={24} /></div>
<div ><div className={"text-xs text-muted-foreground"}>总检查数</div>
<div className={"text-xl font-bold"}>{statistics.value?.totalChecks}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><CheckCircle size={24} /></div>
<div ><div className={"text-xs text-muted-foreground"}>合格数</div>
<div className={"text-xl font-bold text-green-500"}>{statistics.value?.passCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><AlertTriangle size={24} /></div>
<div ><div className={"text-xs text-muted-foreground"}>警告数</div>
<div className={"text-xl font-bold text-amber-500"}>{statistics.value?.warningCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"}><TrendingDown size={24} /></div>
<div ><div className={"text-xs text-muted-foreground"}>不合格数</div>
<div className={"text-xl font-bold text-red-500"}>{statistics.value?.failCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><TrendingUp size={24} /></div>
<div ><div className={"text-xs text-muted-foreground"}>合格率</div>
<div className={"text-xl font-bold"}>{statistics.value?.passRate}
%</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0"}><Activity size={24} /></div>
<div ><div className={"text-xs text-muted-foreground"}>平均分</div>
<div className={"text-xl font-bold"}>{statistics.value?.avgScore}</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入商家或服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>检查状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pass"}>合格</SelectItem>
<SelectItem value={"warning"}>警告</SelectItem>
<SelectItem value={"fail"}>不合格</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>商家名称</Label>
<Input className={"w-40"} value={merchantFilter.value ?? ''} onChange={(e) => { merchantFilter.value = e.target?.value ?? e }} placeholder={"请输入商家名称"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>检查 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left font-medium"}>检查项目</th>
<th className={"px-4 py-3 text-left font-medium"}>检查分数</th>
<th className={"px-4 py-3 text-left font-medium"}>检查状态</th>
<th className={"px-4 py-3 text-left font-medium"}>检查时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{item.checkItem}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress modelValue={item.score} className={cn("w-20 h-2", getScoreProgressColor(item.score))} />
<span className={cn("font-bold", getScoreColor(item.score))}>{item.score}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.checkTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{item.checkItem}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress modelValue={item.score} className={cn("w-20 h-2", getScoreProgressColor(item.score))} />
<span className={cn("font-bold", getScoreColor(item.score))}>{item.score}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.checkTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{item.checkItem}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress modelValue={item.score} className={cn("w-20 h-2", getScoreProgressColor(item.score))} />
<span className={cn("font-bold", getScoreColor(item.score))}>{item.score}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.checkTime}</td>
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
{currentRecord.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查 ID</Label>
<div >{currentRecord.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentRecord.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>服务名称</Label>
<div >{currentRecord.value?.serviceName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查项目</Label>
<div ><Badge variant={"outline"}>{currentRecord.value?.checkItem}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查分数</Label>
<div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} modelValue={currentRecord.value?.score} />
<span className={cn("font-bold text-lg", getScoreColor(currentRecord.value?.score))}>{currentRecord.value?.score}</span></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentRecord.value?.status)}>{getStatusText(currentRecord.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查时间</Label>
<div >{currentRecord.value?.checkTime}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>检查人</Label>
<div >{currentRecord.value?.checkerName || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>检查结果</Label>
<div className={"whitespace-pre-wrap"}>{currentRecord.value?.checkResult}</div></div>
{currentRecord.value?.issues ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>发现问题</Label>
<div className={"whitespace-pre-wrap text-red-500"}>{currentRecord.value?.issues}</div></div>) : null}
{currentRecord.value?.suggestions ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>改进建议</Label>
<div className={"whitespace-pre-wrap text-amber-600"}>{currentRecord.value?.suggestions}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
