// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-merchant/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Star, MapPin, Phone, Wrench, Loader2, ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import {
  getMerchantList,
  addFavorite,
  removeFavorite,
  type MerchantListItem
} from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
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
const merchantList = ref<MerchantListItem[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(12)

const searchForm = reactive({
  keyword: '',
  rating: '' as string,
  sortBy: 'default'
})

const sortOptions = [
  { label: '默认排序', value: 'default' },
  { label: '评分从高到低', value: 'rating_desc' },
  { label: '评分从低到高', value: 'rating_asc' },
  { label: '服务数量从多到少', value: 'service_desc' }
]

const ratingOptions = [
  { label: '全部评分', value: '' },
  { label: '4.5分以上', value: '4.5' },
  { label: '4分以上', value: '4' },
  { label: '3.5分以上', value: '3.5' },
  { label: '3分以上', value: '3' }
]

const filteredMerchants = computed(() => {
  const list = [...merchantList.value]

  if (searchForm.sortBy === 'rating_desc') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  } else if (searchForm.sortBy === 'rating_asc') {
    list.sort((a, b) => (a.rating || 0) - (b.rating || 0))
  } else if (searchForm.sortBy === 'service_desc') {
    list.sort((a, b) => b.serviceCount - a.serviceCount)
  }

  return list
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const fetchMerchantList = async () => {
  loading.value = true
  try {
    const res = await getMerchantList({
      name: searchForm.keyword || undefined,
      minRating: searchForm.rating ? Number(searchForm.rating) : undefined,
      page: currentPage.value,
      pageSize: pageSize.value
    })
    if (res && Array.isArray(res.data)) {
      merchantList.value = res.data
      total.value = res.total || 0
    } else if (Array.isArray(res)) {
      merchantList.value = res
      total.value = res.length
    } else {
      merchantList.value = []
      total.value = 0
    }
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '获取商家列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchMerchantList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.rating = ''
  searchForm.sortBy = 'default'
  currentPage.value = 1
  fetchMerchantList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchMerchantList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchMerchantList()
}

const handleViewDetail = (merchantId: number) => {
  router.push(`/user/shop?id=${merchantId}`)
}

const handleToggleFavorite = async (merchant: MerchantListItem, event: Event) => {
  event.stopPropagation()
  try {
    if (merchant.isFavorited) {
      await removeFavorite(merchant.id)
      merchant.isFavorited = false
      toast.success('已取消收藏')
    } else {
      await addFavorite(merchant.id)
      merchant.isFavorited = true
      toast.success('收藏成功')
    }
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '操作失败')
  }
}

const getDefaultLogo = (name: string) => {
  const emojis: Record<string, string> = {
    '美容': '💇',
    '宠物': '🐾',
    '医院': '🏥',
    '商店': '🏪',
    '训练': '🎓',
    '寄养': '🏠'
  }
  for (const key of Object.keys(emojis)) {
    if (name.includes(key)) {
      return emojis[key]
    }
  }
  return '🏪'
}

const renderStars = (rating: number) => {
  return Array(5).fill(0).map((_, i) => i < Math.floor(rating))
}

onMounted(() => {
  fetchMerchantList()
})

    return { __jsx: () => (
<div className={"vs-z7zown merchant-list max-w-[1200px] mx-auto"}><h1 className={"page-title text-2xl font-bold text-gray-800 m-0 mb-6"}>商家列表</h1>
<Card className={"search-card mb-6"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>商家名称</label>
<div className={"relative"}><Input className={"w-[200px] pl-9"} placeholder={"请输入商家名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} /></div></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>评分筛选</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"全部评分"} /></SelectTrigger>
<SelectContent >{(ratingOptions)?.map((item) => (<SelectItem key={String(item.value)} value={String(item.value)}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>排序方式</label>
<Select ><SelectTrigger className={"w-[160px]"}><SelectValue placeholder={"默认排序"} /></SelectTrigger>
<SelectContent >{(sortOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div></CardContent></Card>
<div className={"merchant-content min-h-[400px]"}><div className={"flex justify-center py-16"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>
null
null
<div className={"pagination flex justify-center items-center gap-4 mt-6"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>共 
{total.value}
 条</span>
<Select modelValue={String(pageSize.value)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"12"}>12 条/页</SelectItem>
<SelectItem value={"24"}>24 条/页</SelectItem>
<SelectItem value={"36"}>36 条/页</SelectItem>
<SelectItem value={"48"}>48 条/页</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}><ChevronLeft className={"w-4 h-4"} /></Button>
{(totalPages.value)?.map((page) => (<><Button variant={page === currentPage.value ? 'default' : 'outline'} size={"icon"} onClick={(e) => { handlePageChange(page) }}>{page}</Button>
null</>))}
<Button variant={"outline"} size={"icon"} disabled={currentPage.value === totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}><ChevronRight className={"w-4 h-4"} /></Button></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>前往</span>
<Input className={"w-16 text-center"} type={"number"} modelValue={currentPage.value} onKeyUp={(e) => { if (e.key !== "Enter") return; handlePageChange(Number((e.target as HTMLInputElement).value)) }} />
<span className={"text-sm text-gray-600"}>页</span></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
