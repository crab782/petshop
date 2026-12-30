// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-merchant/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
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
const router = useRouter()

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
<div className={"relative"}><Input className={"w-[200px] pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"请输入商家名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} /></div></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>评分筛选</label>
<Select value={searchForm.rating} onValueChange={(v) => { searchForm.rating = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"全部评分"} /></SelectTrigger>
<SelectContent >{(ratingOptions)?.map((item) => (<SelectItem key={String(item.value)} value={String(item.value)}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>排序方式</label>
<Select value={searchForm.sortBy} onValueChange={(v) => { searchForm.sortBy = v }}><SelectTrigger className={"w-[160px]"}><SelectValue placeholder={"默认排序"} /></SelectTrigger>
<SelectContent >{(sortOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div></CardContent></Card>
<div className={"merchant-content min-h-[400px]"}>{loading.value ? (<div className={"flex justify-center py-16"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>) : ((filteredMerchants.value?.length === 0 ? (<div className={"text-center py-16 text-gray-500"}> 暂无商家数据 </div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(filteredMerchants.value)?.map((merchant) => (<Card className={"merchant-card mb-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"} key={merchant.id} onClick={(e) => { handleViewDetail(merchant.id) }}><CardContent className={"p-4"}><div className={"merchant-header flex items-start gap-3 mb-4 relative"}><Avatar className={"merchant-logo w-16 h-16 bg-gray-100 text-3xl shrink-0"}>{merchant.logo ? (<img src={merchant.logo} alt={merchant.name} />) : (<span className={"flex items-center justify-center w-full h-full"}>{getDefaultLogo(merchant.name)}</span>)}
null</Avatar>
<div className={"merchant-basic flex-1 min-w-0"}><h3 className={"merchant-name text-base font-medium text-gray-800 m-0 mb-2 whitespace-nowrap overflow-hidden text-ellipsis"}>{merchant.name}</h3>
{merchant.rating ? (<div className={"merchant-rating flex items-center gap-0.5"}>{(renderStars(merchant.rating))?.map((filled, i) => (<Star key={i} className={cn("w-3 h-3", filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}
<span className={"text-xs text-gray-500 ml-1"}>{merchant.rating}</span></div>) : null}</div>
<Button className={"favorite-btn absolute top-0 right-0"} variant={merchant.isFavorited ? 'default' : 'outline'} size={"icon"} onClick={(e) => { handleToggleFavorite(merchant, e) }}><Star className={cn("w-4 h-4", merchant.isFavorited ? 'fill-current' : '')} /></Button></div>
<div className={"merchant-info flex flex-col gap-2 mb-4 p-3 bg-gray-50 rounded-lg"}>{merchant.address ? (<div className={"info-item flex items-start gap-2 text-xs text-gray-600"}><MapPin className={"w-4 h-4 shrink-0 text-gray-400 mt-0.5"} />
<span className={"info-value flex-1 break-all leading-relaxed"}>{merchant.address}</span></div>) : null}
{merchant.phone ? (<div className={"info-item flex items-start gap-2 text-xs text-gray-600"}><Phone className={"w-4 h-4 shrink-0 text-gray-400 mt-0.5"} />
<span className={"info-value flex-1 break-all leading-relaxed"}>{merchant.phone}</span></div>) : null}
<div className={"info-item flex items-start gap-2 text-xs text-gray-600"}><Wrench className={"w-4 h-4 shrink-0 text-gray-400 mt-0.5"} />
<span className={"info-value flex-1 break-all leading-relaxed"}>服务数量：
{merchant.serviceCount}
 项</span></div></div>
<div className={"card-footer flex justify-end"}><Button size={"sm"} onClick={(e) => { e.stopPropagation(); handleViewDetail(merchant.id) }}> 查看详情 </Button></div></CardContent></Card>))}</div>)))}
{filteredMerchants.value?.length === 0 ? (<div className={"text-center py-16 text-gray-500"}> 暂无商家数据 </div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(filteredMerchants.value)?.map((merchant) => (<Card className={"merchant-card mb-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"} key={merchant.id} onClick={(e) => { handleViewDetail(merchant.id) }}><CardContent className={"p-4"}><div className={"merchant-header flex items-start gap-3 mb-4 relative"}><Avatar className={"merchant-logo w-16 h-16 bg-gray-100 text-3xl shrink-0"}>{merchant.logo ? (<img src={merchant.logo} alt={merchant.name} />) : (<span className={"flex items-center justify-center w-full h-full"}>{getDefaultLogo(merchant.name)}</span>)}
null</Avatar>
<div className={"merchant-basic flex-1 min-w-0"}><h3 className={"merchant-name text-base font-medium text-gray-800 m-0 mb-2 whitespace-nowrap overflow-hidden text-ellipsis"}>{merchant.name}</h3>
{merchant.rating ? (<div className={"merchant-rating flex items-center gap-0.5"}>{(renderStars(merchant.rating))?.map((filled, i) => (<Star key={i} className={cn("w-3 h-3", filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}
<span className={"text-xs text-gray-500 ml-1"}>{merchant.rating}</span></div>) : null}</div>
<Button className={"favorite-btn absolute top-0 right-0"} variant={merchant.isFavorited ? 'default' : 'outline'} size={"icon"} onClick={(e) => { handleToggleFavorite(merchant, e) }}><Star className={cn("w-4 h-4", merchant.isFavorited ? 'fill-current' : '')} /></Button></div>
<div className={"merchant-info flex flex-col gap-2 mb-4 p-3 bg-gray-50 rounded-lg"}>{merchant.address ? (<div className={"info-item flex items-start gap-2 text-xs text-gray-600"}><MapPin className={"w-4 h-4 shrink-0 text-gray-400 mt-0.5"} />
<span className={"info-value flex-1 break-all leading-relaxed"}>{merchant.address}</span></div>) : null}
{merchant.phone ? (<div className={"info-item flex items-start gap-2 text-xs text-gray-600"}><Phone className={"w-4 h-4 shrink-0 text-gray-400 mt-0.5"} />
<span className={"info-value flex-1 break-all leading-relaxed"}>{merchant.phone}</span></div>) : null}
<div className={"info-item flex items-start gap-2 text-xs text-gray-600"}><Wrench className={"w-4 h-4 shrink-0 text-gray-400 mt-0.5"} />
<span className={"info-value flex-1 break-all leading-relaxed"}>服务数量：
{merchant.serviceCount}
 项</span></div></div>
<div className={"card-footer flex justify-end"}><Button size={"sm"} onClick={(e) => { e.stopPropagation(); handleViewDetail(merchant.id) }}> 查看详情 </Button></div></CardContent></Card>))}</div>)}
null
{total.value > 0 ? (<div className={"pagination flex justify-center items-center gap-4 mt-6"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>共 
{total.value}
 条</span>
<Select modelValue={String(pageSize.value)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"12"}>12 条/页</SelectItem>
<SelectItem value={"24"}>24 条/页</SelectItem>
<SelectItem value={"36"}>36 条/页</SelectItem>
<SelectItem value={"48"}>48 条/页</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}><ChevronLeft className={"w-4 h-4"} /></Button>
{(totalPages.value)?.map((page) => (<>{page === 1 || page === totalPages.value || (page >= currentPage.value - 1 && page <= currentPage.value + 1) ? (<Button variant={page === currentPage.value ? 'default' : 'outline'} size={"icon"} onClick={(e) => { handlePageChange(page) }}>{page}</Button>) : ((page === currentPage.value - 2 || page === currentPage.value + 2 ? (<span className={"px-2"}>...</span>) : null))}
{page === currentPage.value - 2 || page === currentPage.value + 2 ? (<span className={"px-2"}>...</span>) : null}</>))}
<Button variant={"outline"} size={"icon"} disabled={currentPage.value === totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}><ChevronRight className={"w-4 h-4"} /></Button></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>前往</span>
<Input className={"w-16 text-center"} type={"number"} modelValue={currentPage.value} onKeyUp={(e) => { if (e.key !== "Enter") return; handlePageChange(Number((e.target as HTMLInputElement).value)) }} />
<span className={"text-sm text-gray-600"}>页</span></div></div>) : null}</div></div>
    ) }
  })
  return __vm.__jsx()
}
