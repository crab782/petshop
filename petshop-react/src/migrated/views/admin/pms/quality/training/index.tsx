// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/quality/training/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getTrainingRecords,
  getTrainingRecordDetail,
  getTrainingStatistics,
  type TrainingRecord
} from '@/api/pms/quality-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  GraduationCap,
  Users,
  CheckCircle,
  Clock,
  Calendar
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
const trainingList = ref<TrainingRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const typeFilter = ref('')

const dialogVisible = ref(false)
const currentTraining = ref<TrainingRecord | null>(null)

const statistics = ref({
  totalCount: 0,
  completedCount: 0,
  ongoingCount: 0,
  totalParticipants: 0,
  completionRate: 0
})

const filteredList = computed(() => {
  let result = trainingList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.trainingType === typeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
        item.trainer?.toLowerCase().includes(query)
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
  typeFilter.value = ''
  loadTrainingRecords()
}

const handleViewDetail = async (training: TrainingRecord) => {
  try {
    const res = await getTrainingRecordDetail(training.id)
    if (res.code === 200 && res.data) {
      currentTraining.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取培训详情失败')
    console.error('Error getting training detail:', error)
  }
}

const loadTrainingRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      trainingType: typeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getTrainingRecords(params)
    if (res.code === 200 && res.data) {
      trainingList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载培训记录失败')
    console.error('Error loading training records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getTrainingStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    completed: 'default',
    ongoing: 'secondary',
    upcoming: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    ongoing: '进行中',
    upcoming: '即将开始'
  }
  return texts[status] || status
}

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    service: '服务培训',
    safety: '安全培训',
    skill: '技能培训',
    compliance: '合规培训'
  }
  return texts[type] || type
}

onMounted(() => {
  loadTrainingRecords()
})

    return { __jsx: () => (
<div className={"vs-yzlasa training-management p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务质量管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>培训管理</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><GraduationCap size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>培训总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><CheckCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已完成</div>
<div className={"text-2xl font-bold text-green-500"}>{statistics.value?.completedCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><Clock size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>进行中</div>
<div className={"text-2xl font-bold text-amber-500"}>{statistics.value?.ongoingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Users size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>参与人数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalParticipants}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0"}><Calendar size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>完成率</div>
<div className={"text-2xl font-bold"}>{statistics.value?.completionRate}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入培训标题或讲师"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>培训类型</Label>
<Select value={typeFilter.value} onValueChange={(v) => { typeFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"service"}>服务培训</SelectItem>
<SelectItem value={"safety"}>安全培训</SelectItem>
<SelectItem value={"skill"}>技能培训</SelectItem>
<SelectItem value={"compliance"}>合规培训</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"upcoming"}>即将开始</SelectItem>
<SelectItem value={"ongoing"}>进行中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>培训 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>培训标题</th>
<th className={"px-4 py-3 text-left font-medium"}>培训类型</th>
<th className={"px-4 py-3 text-left font-medium"}>讲师</th>
<th className={"px-4 py-3 text-left font-medium"}>参与人数</th>
<th className={"px-4 py-3 text-left font-medium"}>培训时间</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.title}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getTypeText(item.trainingType)}</Badge></td>
<td className={"px-4 py-3"}>{item.trainer}</td>
<td className={"px-4 py-3"}>{item.participants}
人</td>
<td className={"px-4 py-3"}>{item.trainingDate}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.title}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getTypeText(item.trainingType)}</Badge></td>
<td className={"px-4 py-3"}>{item.trainer}</td>
<td className={"px-4 py-3"}>{item.participants}
人</td>
<td className={"px-4 py-3"}>{item.trainingDate}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.title}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getTypeText(item.trainingType)}</Badge></td>
<td className={"px-4 py-3"}>{item.trainer}</td>
<td className={"px-4 py-3"}>{item.participants}
人</td>
<td className={"px-4 py-3"}>{item.trainingDate}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >培训详情</DialogTitle></DialogHeader>
{currentTraining.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>培训 ID</Label>
<div >{currentTraining.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>培训标题</Label>
<div >{currentTraining.value?.title}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>培训类型</Label>
<div ><Badge variant={"outline"}>{getTypeText(currentTraining.value?.trainingType)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>讲师</Label>
<div >{currentTraining.value?.trainer}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>培训时间</Label>
<div >{currentTraining.value?.trainingDate}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>培训时长</Label>
<div >{currentTraining.value?.duration}
小时</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>参与人数</Label>
<div >{currentTraining.value?.participants}
人</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentTraining.value?.status)}>{getStatusText(currentTraining.value?.status)}</Badge></div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>培训内容</Label>
<div className={"whitespace-pre-wrap"}>{currentTraining.value?.content}</div></div>
{currentTraining.value?.result ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>培训成果</Label>
<div className={"whitespace-pre-wrap"}>{currentTraining.value?.result}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
