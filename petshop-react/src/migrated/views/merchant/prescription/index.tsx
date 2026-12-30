// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/prescription/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, FileText, Printer } from '@/migration/compat/icons'
import { getPrescriptions, type Prescription } from '@/api/prescription'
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
const prescriptions = ref<Prescription[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredPrescriptions = computed(() => {
  let result = prescriptions.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(presc =>
      presc.prescriptionNo.toLowerCase().includes(keyword) ||
      presc.petName.toLowerCase().includes(keyword) ||
      presc.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(presc => presc.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待取药' },
  { value: 'dispensed', label: '已取药' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待取药', variant: 'warning' },
    dispensed: { text: '已取药', variant: 'success' },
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

const formatMoney = (amount: number) => {
  return '¥' + amount.toFixed(2)
}

const loadPrescriptions = async () => {
  loading.value = true
  try {
    prescriptions.value = await getPrescriptions()
  } catch (error) {
    toast.error('加载处方列表失败')
    console.error('加载处方列表失败:', error)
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
  router.push('/merchant/prescription/new')
}

const viewDetail = (presc: Prescription) => {
  router.push(`/merchant/prescription/${presc.id}`)
}

const printPrescription = (presc: Prescription) => {
  toast.success('打印功能开发中')
}

onMounted(() => {
  loadPrescriptions()
})

    return { __jsx: () => (
<div className={"vs-qayefo prescription p-6"}><div className={"page-header mb-6"}><div className={"flex items-center justify-between"}><div ><h1 className={"text-2xl font-semibold"}>处方管理</h1>
<p className={"text-muted-foreground mt-1"}>管理宠物处方记录</p></div>
<Button onClick={goToCreate}><Plus className={"w-4 h-4 mr-1"} />
 开具处方 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex-1 min-w-[200px]"}><label className={"text-sm font-medium mb-2 block"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索处方号、宠物名、主人名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger ><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((filteredPrescriptions.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无处方记录 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>处方号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>诊断</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>药品数量</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>金额</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>开方医生</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredPrescriptions.value)?.map((presc) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={presc.id}><td className={"px-4 py-3 font-mono text-xs"}>{presc.prescriptionNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{presc.petName}</div>
<div className={"text-xs text-muted-foreground"}>{presc.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{presc.ownerName}</div></td>
<td className={"px-4 py-3 max-w-[150px] truncate"}>{presc.diagnosis}</td>
<td className={"px-4 py-3"}>{presc.itemCount}
种</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(presc.totalAmount)}</td>
<td className={"px-4 py-3"}>{presc.doctorName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(presc.status).variant}>{getStatusConfig(presc.status).text}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(presc) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { printPrescription(presc) }}><Printer className={"w-4 h-4 mr-1"} />
 打印 </Button></div></td></tr>))}</tbody></table></div>)))}
{filteredPrescriptions.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无处方记录 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>处方号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>诊断</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>药品数量</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>金额</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>开方医生</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredPrescriptions.value)?.map((presc) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={presc.id}><td className={"px-4 py-3 font-mono text-xs"}>{presc.prescriptionNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{presc.petName}</div>
<div className={"text-xs text-muted-foreground"}>{presc.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{presc.ownerName}</div></td>
<td className={"px-4 py-3 max-w-[150px] truncate"}>{presc.diagnosis}</td>
<td className={"px-4 py-3"}>{presc.itemCount}
种</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(presc.totalAmount)}</td>
<td className={"px-4 py-3"}>{presc.doctorName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(presc.status).variant}>{getStatusConfig(presc.status).text}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(presc) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { printPrescription(presc) }}><Printer className={"w-4 h-4 mr-1"} />
 打印 </Button></div></td></tr>))}</tbody></table></div>)}
null</div></div>
    ) }
  })
  return __vm.__jsx()
}
