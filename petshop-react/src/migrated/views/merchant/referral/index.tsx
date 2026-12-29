// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/referral/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, ArrowRightLeft } from '@/migration/compat/icons'
import { getReferrals, type Referral } from '@/api/referral'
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
const router = getRouter()

const loading = ref(false)
const referrals = ref<Referral[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredReferrals = computed(() => {
  let result = referrals.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(ref =>
      ref.referralNo.toLowerCase().includes(keyword) ||
      ref.petName.toLowerCase().includes(keyword) ||
      ref.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(ref => ref.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待转诊' },
  { value: 'in_transit', label: '转诊中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待转诊', variant: 'warning' },
    in_transit: { text: '转诊中', variant: 'info' },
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

const loadReferrals = async () => {
  loading.value = true
  try {
    referrals.value = await getReferrals()
  } catch (error) {
    toast.error('加载转诊列表失败')
    console.error('加载转诊列表失败:', error)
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
  router.push('/merchant/referral/new')
}

const viewDetail = (ref: Referral) => {
  router.push(`/merchant/referral/${ref.id}`)
}

onMounted(() => {
  loadReferrals()
})

    return { __jsx: () => (
<div className={"vs-v19j9z referral p-6"}><div className={"page-header mb-6"}><div className={"flex items-center justify-between"}><div ><h1 className={"text-2xl font-semibold"}>转诊管理</h1>
<p className={"text-muted-foreground mt-1"}>管理宠物转诊记录</p></div>
<Button onClick={goToCreate}><Plus className={"w-4 h-4 mr-1"} />
 新建转诊 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex-1 min-w-[200px]"}><label className={"text-sm font-medium mb-2 block"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} placeholder={"搜索转诊号、宠物名、主人名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select ><SelectTrigger ><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div></div>
    ) }
  })
  return __vm.__jsx()
}
