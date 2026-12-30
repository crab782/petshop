// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/operating-room/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, Clock, Scissors } from '@/migration/compat/icons'
import { getSurgeries, type Surgery } from '@/api/surgery'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const surgeries = ref<Surgery[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredSurgeries = computed(() => {
  let result = surgeries.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(surgery =>
      surgery.surgeryNo.toLowerCase().includes(keyword) ||
      surgery.petName.toLowerCase().includes(keyword) ||
      surgery.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(surgery => surgery.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'scheduled', label: '已排期' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    scheduled: { text: '已排期', variant: 'warning' },
    in_progress: { text: '进行中', variant: 'info' },
    completed: { text: '已完成', variant: 'success' },
    cancelled: { text: '已取消', variant: 'destructive' }
  }
  return configs[status] || { text: status, variant: 'outline' }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadSurgeries = async () => {
  loading.value = true
  try {
    surgeries.value = await getSurgeries()
  } catch (error) {
    toast.error('加载手术列表失败')
    console.error('加载手术列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // Search is handled by computed property
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = 'all'
}

const goToSchedule = () => {
  router.push('/merchant/operating-room/schedule')
}

const viewDetail = (surgery: Surgery) => {
  router.push(`/merchant/operating-room/${surgery.id}`)
}

onMounted(() => {
  loadSurgeries()
})

    return { __jsx: () => (
<div className={"vs-t742n5 operating-room p-6"}><div className={"page-header mb-6"}><div className={"flex items-center justify-between"}><div ><h1 className={"text-2xl font-semibold"}>手术室管理</h1>
<p className={"text-muted-foreground mt-1"}>管理手术排期和记录</p></div>
<Button onClick={goToSchedule}><Plus className={"w-4 h-4 mr-1"} />
 手术排期 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex-1 min-w-[200px]"}><label className={"text-sm font-medium mb-2 block"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索手术号、宠物名、主人名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger ><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((filteredSurgeries.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无手术记录 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>手术号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>手术名称</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主刀医生</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>手术室</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>计划时间</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredSurgeries.value)?.map((surgery) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={surgery.id}><td className={"px-4 py-3 font-mono text-xs"}>{surgery.surgeryNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{surgery.petName}</div>
<div className={"text-xs text-muted-foreground"}>{surgery.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{surgery.ownerName}</div></td>
<td className={"px-4 py-3"}>{surgery.surgeryName}</td>
<td className={"px-4 py-3"}>{surgery.surgeonName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Scissors className={"w-4 h-4 text-muted-foreground"} />
 
{surgery.roomName}</div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-muted-foreground"}><Clock className={"w-4 h-4"} />
 
{formatDate(surgery.scheduledTime)}</div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(surgery.status).variant}>{getStatusConfig(surgery.status).text}</Badge></td>
<td className={"px-4 py-3"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(surgery) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button></td></tr>))}</tbody></table></div>)))}
{filteredSurgeries.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无手术记录 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>手术号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>手术名称</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主刀医生</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>手术室</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>计划时间</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredSurgeries.value)?.map((surgery) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={surgery.id}><td className={"px-4 py-3 font-mono text-xs"}>{surgery.surgeryNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{surgery.petName}</div>
<div className={"text-xs text-muted-foreground"}>{surgery.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{surgery.ownerName}</div></td>
<td className={"px-4 py-3"}>{surgery.surgeryName}</td>
<td className={"px-4 py-3"}>{surgery.surgeonName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Scissors className={"w-4 h-4 text-muted-foreground"} />
 
{surgery.roomName}</div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-muted-foreground"}><Clock className={"w-4 h-4"} />
 
{formatDate(surgery.scheduledTime)}</div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(surgery.status).variant}>{getStatusConfig(surgery.status).text}</Badge></td>
<td className={"px-4 py-3"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(surgery) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button></td></tr>))}</tbody></table></div>)}
null</div></div>
    ) }
  })
  return __vm.__jsx()
}
