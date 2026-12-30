// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/treatment-order/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Eye, RefreshCw, Calendar, User, PawPrint } from '@/migration/compat/icons'
import { getTreatmentOrders, type TreatmentOrder } from '@/api/treatment'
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
const orders = ref<TreatmentOrder[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredOrders = computed(() => {
  let result = orders.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(order =>
      order.orderNo.toLowerCase().includes(keyword) ||
      order.petName.toLowerCase().includes(keyword) ||
      order.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(order => order.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待处理', variant: 'warning' },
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

const formatMoney = (amount: number) => {
  return '¥' + amount.toFixed(2)
}

const loadOrders = async () => {
  loading.value = true
  try {
    orders.value = await getTreatmentOrders()
  } catch (error) {
    toast.error('加载诊疗订单失败')
    console.error('加载诊疗订单失败:', error)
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

const viewDetail = (order: TreatmentOrder) => {
  router.push(`/merchant/treatment-order/${order.id}`)
}

onMounted(() => {
  loadOrders()
})

    return { __jsx: () => (
<div className={"vs-th7sd1 treatment-order p-6"}><div className={"page-header mb-6"}><h1 className={"text-2xl font-semibold"}>诊疗订单</h1>
<p className={"text-muted-foreground mt-1"}>管理所有诊疗订单</p></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex-1 min-w-[200px]"}><label className={"text-sm font-medium mb-2 block"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索订单号、宠物名、主人名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger ><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((filteredOrders.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无诊疗订单 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>订单号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>诊疗项目</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>金额</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>创建时间</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredOrders.value)?.map((order) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={order.id}><td className={"px-4 py-3 font-mono text-xs"}>{order.orderNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{order.petName}</div>
<div className={"text-xs text-muted-foreground"}>{order.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{order.ownerName}</div></td>
<td className={"px-4 py-3"}>{order.treatmentItems}</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(order.amount)}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(order.status).variant}>{getStatusConfig(order.status).text}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-muted-foreground"}><Calendar className={"w-4 h-4"} />
 
{formatDate(order.createdAt)}</div></td>
<td className={"px-4 py-3"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(order) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button></td></tr>))}</tbody></table></div>)))}
{filteredOrders.value?.length === 0 ? (<div className={"text-center py-12 text-muted-foreground"}> 暂无诊疗订单 </div>) : (<div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>订单号</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>宠物信息</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>主人</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>诊疗项目</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>金额</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>创建时间</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{(filteredOrders.value)?.map((order) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={order.id}><td className={"px-4 py-3 font-mono text-xs"}>{order.orderNo}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<div ><div className={"font-medium"}>{order.petName}</div>
<div className={"text-xs text-muted-foreground"}>{order.petType}</div></div></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><User className={"w-4 h-4 text-muted-foreground"} />
 
{order.ownerName}</div></td>
<td className={"px-4 py-3"}>{order.treatmentItems}</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(order.amount)}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusConfig(order.status).variant}>{getStatusConfig(order.status).text}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-muted-foreground"}><Calendar className={"w-4 h-4"} />
 
{formatDate(order.createdAt)}</div></td>
<td className={"px-4 py-3"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(order) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button></td></tr>))}</tbody></table></div>)}
null</div></div>
    ) }
  })
  return __vm.__jsx()
}
