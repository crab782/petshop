// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/examination/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, ClipboardList } from '@/migration/compat/icons'
import { getExaminations, type Examination } from '@/api/examination'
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
const examinations = ref<Examination[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredExaminations = computed(() => {
  let result = examinations.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(exam =>
      exam.examNo.toLowerCase().includes(keyword) ||
      exam.petName.toLowerCase().includes(keyword) ||
      exam.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(exam => exam.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待检查' },
  { value: 'in_progress', label: '检查中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待检查', variant: 'warning' },
    in_progress: { text: '检查中', variant: 'info' },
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

const loadExaminations = async () => {
  loading.value = true
  try {
    examinations.value = await getExaminations()
  } catch (error) {
    toast.error('加载检查记录失败')
    console.error('加载检查记录失败:', error)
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

const goToCreate = () => {
  router.push('/merchant/examination/new')
}

const viewDetail = (exam: Examination) => {
  router.push(`/merchant/examination/${exam.id}`)
}

const editExam = (exam: Examination) => {
  router.push(`/merchant/examination/${exam.id}/edit`)
}

onMounted(() => {
  loadExaminations()
})

    return { __jsx: () => (
<div className={"vs-in7u2b examination p-6"}><div className={"page-header mb-6"}><div className={"flex items-center justify-between"}><div ><h1 className={"text-2xl font-semibold"}>检查管理</h1>
<p className={"text-muted-foreground mt-1"}>管理宠物检查记录</p></div>
<Button onClick={goToCreate}><Plus className={"w-4 h-4 mr-1"} />
 新建检查 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex-1 min-w-[200px]"}><label className={"text-sm font-medium mb-2 block"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索检查单号、宠物名、主人名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger ><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((filteredExaminations.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无检查记录 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>检查单号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>检查项目</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>检查医生</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>创建时间</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredExaminations.value)?.map((exam) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={exam.id}><td className={"px-4 py-3 font-mono text-xs"}>{exam.examNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{exam.petName}</div>
<div className={"text-xs text-muted-foreground"}>{exam.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{exam.ownerName}</div></td>
<td className={"px-4 py-3"}>{exam.examItems}</td>
<td className={"px-4 py-3"}>{exam.doctorName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(exam.status).variant}>{getStatusConfig(exam.status).text}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-muted-foreground"}><Calendar className={"w-4 h-4"} />
 
{formatDate(exam.createdAt)}</div></td>
<td className={"px-4 py-3"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(exam) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button>
{exam.status !== 'completed' && exam.status !== 'cancelled' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { editExam(exam) }}><ClipboardList className={"w-4 h-4 mr-1"} />
 编辑 </Button>) : null}</div></td></tr>))}</tbody></table></div>)))}
{filteredExaminations.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无检查记录 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>检查单号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>检查项目</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>检查医生</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>创建时间</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredExaminations.value)?.map((exam) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={exam.id}><td className={"px-4 py-3 font-mono text-xs"}>{exam.examNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{exam.petName}</div>
<div className={"text-xs text-muted-foreground"}>{exam.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{exam.ownerName}</div></td>
<td className={"px-4 py-3"}>{exam.examItems}</td>
<td className={"px-4 py-3"}>{exam.doctorName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(exam.status).variant}>{getStatusConfig(exam.status).text}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-muted-foreground"}><Calendar className={"w-4 h-4"} />
 
{formatDate(exam.createdAt)}</div></td>
<td className={"px-4 py-3"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(exam) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button>
{exam.status !== 'completed' && exam.status !== 'cancelled' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { editExam(exam) }}><ClipboardList className={"w-4 h-4 mr-1"} />
 编辑 </Button>) : null}</div></td></tr>))}</tbody></table></div>)}
null</div></div>
    ) }
  })
  return __vm.__jsx()
}
