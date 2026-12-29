// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/urgent-transfer-list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { Search, Flame } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  originalPrice: number
  transferPrice: number
  image: string
  images?: string[]
  reason: string
  description: string
  condition?: string
  location: string
  contactPhone: string
  userId: number
  userName: string
  urgency: 'normal' | 'urgent' | 'very_urgent'
  status: 'available' | 'sold' | 'reserved'
  createdAt: string
  views?: number
}

const router = getRouter()
const transferList = ref<UrgentTransfer[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const typeFilter = ref<string>('all')
const urgencyFilter = ref<string>('all')
const priceRange = ref<[number, number]>([0, 10000])
const sortBy = ref('default')

const showFilterPanel = ref(false)

const filteredAndSortedList = computed(() => {
  let list = [...transferList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword) ||
      item.userName.toLowerCase().includes(keyword) ||
      (item.breed && item.breed.toLowerCase().includes(keyword))
    )
  }

  if (typeFilter.value !== 'all') {
    list = list.filter(item => item.type === typeFilter.value)
  }

  if (urgencyFilter.value !== 'all') {
    list = list.filter(item => item.urgency === urgencyFilter.value)
  }

  list = list.filter(item => {
    return item.transferPrice >= priceRange.value[0] && item.transferPrice <= priceRange.value[1]
  })

  switch (sortBy.value) {
    case 'price_asc':
      list.sort((a, b) => a.transferPrice - b.transferPrice)
      break
    case 'price_desc':
      list.sort((a, b) => b.transferPrice - a.transferPrice)
      break
    case 'urgency':
      const urgencyOrder: Record<string, number> = { very_urgent: 3, urgent: 2, normal: 1 }
      list.sort((a, b) => urgencyOrder[b.urgency] - urgencyOrder[a.urgency])
      break
    case 'latest':
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      break
    default:
      break
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredAndSortedList.value.length
  return filteredAndSortedList.value.slice(start, end)
})

const fetchTransfers = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/urgent-transfers')
    const data = await res.json()
    transferList.value = data.data || data || []
  } catch {
    toast.error('获取转让列表失败')
    transferList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const resetFilters = () => {
  searchKeyword.value = ''
  typeFilter.value = 'all'
  urgencyFilter.value = 'all'
  priceRange.value = [0, 10000]
  sortBy.value = 'default'
  currentPage.value = 1
}

const handleViewDetail = (id: number) => {
  router.push(`/user/urgent-transfer/${id}`)
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    cat: '🐱 猫',
    dog: '🐶 狗',
    supplies: '🛍️ 用品',
    other: '📦 其他'
  }
  return labels[type] || type
}

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    supplies: '🛍️',
    other: '📦'
  }
  return icons[type] || '🐾'
}

const getUrgencyBadgeVariant = (urgency: string): 'destructive' | 'warning' | 'secondary' => {
  const variants: Record<string, 'destructive' | 'warning' | 'secondary'> = {
    very_urgent: 'destructive',
    urgent: 'warning',
    normal: 'secondary'
  }
  return variants[urgency] || 'secondary'
}

const getUrgencyLabel = (urgency: string) => {
  const labels: Record<string, string> = {
    very_urgent: '🔥 非常紧急',
    urgent: '⚠️ 紧急',
    normal: '📝 普通'
  }
  return labels[urgency] || urgency
}

const getStatusBadgeVariant = (status: string): 'success' | 'secondary' | 'warning' => {
  const variants: Record<string, 'success' | 'secondary' | 'warning'> = {
    available: 'success',
    sold: 'secondary',
    reserved: 'warning'
  }
  return variants[status] || 'secondary'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    available: '可转让',
    sold: '已转让',
    reserved: '已预留'
  }
  return labels[status] || status
}

const getDiscountRate = (item: UrgentTransfer) => {
  if (!item.originalPrice || !item.transferPrice) return 0
  const discount = ((item.originalPrice - item.transferPrice) / item.originalPrice) * 100
  return Math.round(discount)
}

const sortOptions = ref<Array<{ label: string; value: string }>>([
  { label: '默认排序', value: 'default' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
  { label: '紧急优先', value: 'urgency' },
  { label: '最新发布', value: 'latest' }
])

const typeOptions = ref<Array<{ label: string; value: string }>>([
  { label: '全部类型', value: 'all' },
  { label: '猫', value: 'cat' },
  { label: '狗', value: 'dog' },
  { label: '宠物用品', value: 'supplies' },
  { label: '其他', value: 'other' }
])

const urgencyOptions = ref<Array<{ label: string; value: string }>>([
  { label: '全部紧急度', value: 'all' },
  { label: '非常紧急', value: 'very_urgent' },
  { label: '紧急', value: 'urgent' },
  { label: '普通', value: 'normal' }
])

onMounted(() => {
  fetchTransfers()
})

    return { __jsx: () => (
<div className={"vs-uqslo5 max-w-6xl mx-auto px-4 py-6"}><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"}><h1 className={"text-2xl font-bold text-gray-900 flex items-center gap-2"}><Flame className={"w-7 h-7 text-red-500"} />
 紧急转让 </h1>
<Button variant={showFilterPanel.value ? 'default' : 'outline'} onClick={(e) => { showFilterPanel.value = !showFilterPanel.value }}><Search className={"w-4 h-4 mr-2"} />
 
{showFilterPanel.value ? '收起筛选' : '高级筛选'}</Button></div>
<Card className={"mb-6"}><CardContent className={"p-6"}><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}><div ><label className={"block text-sm font-medium text-gray-700 mb-1"}>关键词</label>
<div className={"flex"}><Input placeholder={"搜索转让标题、描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Button className={"ml-2"} variant={"outline"} onClick={handleSearch}><Search className={"w-4 h-4"} /></Button></div></div>
<div ><label className={"block text-sm font-medium text-gray-700 mb-1"}>类型</label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions.value)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div ><label className={"block text-sm font-medium text-gray-700 mb-1"}>紧急度</label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择紧急度"} /></SelectTrigger>
<SelectContent >{(urgencyOptions.value)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div ><label className={"block text-sm font-medium text-gray-700 mb-1"}>价格区间</label>
<div className={"flex items-center gap-2 px-2 py-3"}><Input className={"w-full"} type={"number"} min={"0"} />
<span className={"text-gray-500"}>-</span>
<Input className={"w-full"} type={"number"} min={"0"} /></div></div>
<div ><label className={"block text-sm font-medium text-gray-700 mb-1"}>排序</label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择排序"} /></SelectTrigger>
<SelectContent >{(sortOptions.value)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end"}><Button variant={"outline"} onClick={resetFilters}>重置筛选</Button></div></div></CardContent></Card>
<div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4"}><span className={"text-sm text-gray-600"}>共找到 
<strong className={"text-primary"}>{total.value}</strong>
 个转让信息</span>
<Select className={"w-40"}><SelectTrigger ><SelectValue placeholder={"排序"} /></SelectTrigger>
<SelectContent >{(sortOptions.value)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex justify-center py-20"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>
null
null
<div className={"flex justify-center items-center gap-2 mt-8"}><Button variant={"outline"} disabled={currentPage.value === 1} onClick={(e) => { currentPage.value-- }}>上一页</Button>
<span className={"text-sm text-gray-600"}>第 
{currentPage.value}
 页 / 共 
{Math.ceil(total.value / pageSize.value)}
 页</span>
<Button variant={"outline"} disabled={currentPage.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { currentPage.value++ }}>下一页</Button></div></div>
    ) }
  })
  return __vm.__jsx()
}
