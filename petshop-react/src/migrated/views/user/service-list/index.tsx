// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/service-list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Truck, MapPin, Star, Clock, ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import { getServices, getServicesByKeyword, getProducts, type Service, type Product } from '@/api/user'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const searchKeyword = ref('')
const currentType = ref<'all' | 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'>('all')
const selectedCategory = ref('all')
const productType = ref<'all' | 'live_pet' | 'pet_supplies'>('all')
const priceRange = ref<[number, number]>([0, 1000])
const durationRange = ref<[number, number]>([0, 240])
const ratingFilter = ref(0)
const sortBy = ref('default')
const serviceList = ref<Service[]>([])
const productList = ref<Product[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const showFilterPanel = ref(false)
const activeView = ref<'services' | 'products'>('services')

const categories = ref<Array<{ label: string; value: string }>>([])

const sortOptions = ref<Array<{ label: string; value: string }>>([])

const serviceTypeLabels: Record<string, string> = {
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务'
}

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-green-100 text-green-700 border-green-200',
  medical: 'bg-blue-100 text-blue-700 border-blue-200',
  boarding: 'bg-amber-100 text-amber-700 border-amber-200',
  training: 'bg-gray-100 text-gray-700 border-gray-200',
  transportation: 'bg-red-100 text-red-700 border-red-200',
  funeral: 'bg-slate-100 text-slate-700 border-slate-200',
  other: 'bg-gray-100 text-gray-500 border-gray-200'
}

const filteredAndSortedList = computed(() => {
  let list: any[] = activeView.value === 'services' ? [...serviceList.value] : [...productList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(s =>
      s.name.toLowerCase().includes(keyword) ||
      (s.description && s.description.toLowerCase().includes(keyword)) ||
      (s.merchantName && s.merchantName.toLowerCase().includes(keyword))
    )
  }

  if (activeView.value === 'products') {
    if (productType.value !== 'all') {
      list = list.filter(s => s.type === productType.value)
    }
  }

  if (selectedCategory.value !== 'all') {
    list = list.filter(s => s.category === selectedCategory.value)
  }

  list = list.filter(s => {
    const price = s.price || 0
    return price >= priceRange.value[0] && price <= priceRange.value[1]
  })

  if (activeView.value === 'services') {
    list = list.filter(s => {
      const duration = s.duration || 60
      return duration >= durationRange.value[0] && duration <= durationRange.value[1]
    })
  }

  if (ratingFilter.value > 0) {
    list = list.filter(s => {
      const rating = s.rating || 4.5
      return rating >= ratingFilter.value
    })
  }

  switch (sortBy.value) {
    case 'price_asc':
      list.sort((a, b) => (a.price || 0) - (b.price || 0))
      break
    case 'price_desc':
      list.sort((a, b) => (b.price || 0) - (a.price || 0))
      break
    case 'rating_desc':
      list.sort((a, b) => {
        const ratingA = (a as Service & { rating?: number }).rating || 4.5
        const ratingB = (b as Service & { rating?: number }).rating || 4.5
        return ratingB - ratingA
      })
      break
    case 'duration_asc':
      list.sort((a, b) => ((a as Service).duration || 60) - ((b as Service).duration || 60))
      break
    case 'duration_desc':
      list.sort((a, b) => ((b as Service).duration || 60) - ((a as Service).duration || 60))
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

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const fetchServices = async () => {
  loading.value = true
  try {
    let res
    if (activeView.value === 'services') {
      if (searchKeyword.value) {
        res = await getServicesByKeyword(searchKeyword.value)
      } else {
        const serviceType = currentType.value !== 'all' ? currentType.value : undefined
        res = await getServices({ serviceType })
      }
      serviceList.value = res || []
    } else {
      res = await getProducts({ page: 1, pageSize: 100 })
      productList.value = res || []
    }

    categories.value = [
      { label: '全部', value: 'all' },
      { label: '宠物美容', value: 'beauty' },
      { label: '宠物寄养', value: 'boarding' },
      { label: '健康体检', value: 'health' },
      { label: '宠物饮食', value: 'food' },
      { label: '宠物训练', value: 'training' }
    ]

    sortOptions.value = [
      { label: '默认排序', value: 'default' },
      { label: '价格从低到高', value: 'price_asc' },
      { label: '价格从高到低', value: 'price_desc' },
      { label: '评分从高到低', value: 'rating_desc' },
      { label: '时长从短到长', value: 'duration_asc' },
      { label: '时长从长到短', value: 'duration_desc' }
    ]
  } catch {
    toast.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchServices()
}

const handleTabChange = () => {
  currentPage.value = 1
  fetchServices()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleBook = (service: Service) => {
  router.push(`/user/appointments/book?serviceId=${service.id}&serviceType=${service.serviceType || 'other'}`)
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/shop/${merchantId}`)
}

const resetFilters = () => {
  searchKeyword.value = ''
  selectedCategory.value = 'all'
  productType.value = 'all'
  priceRange.value = [0, 1000]
  durationRange.value = [0, 240]
  ratingFilter.value = 0
  sortBy.value = 'default'
  currentPage.value = 1
}

const handleViewChange = () => {
  currentPage.value = 1
  fetchServices()
}

const isProduct = (item: Service | Product): item is Product => {
  return 'stock' in item
}

const getServiceImage = (service: Service) => {
  return '🐾'
}

const formatDuration = (minutes: number) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const getServiceTypeLabel = (type?: string) => {
  if (!type) return '其他服务'
  return serviceTypeLabels[type] || '其他服务'
}

const getServiceTypeColor = (type?: string) => {
  if (!type) return serviceTypeColors.other
  return serviceTypeColors[type] || serviceTypeColors.other
}

const hasRequirements = (service: Service) => {
  return service.requirements && service.requirements.trim().length > 0
}

const getStarArray = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

watch([selectedCategory, priceRange, durationRange, ratingFilter, sortBy], () => {
  currentPage.value = 1
})

onMounted(() => {
  fetchServices()
})

    return { __jsx: () => (
<div className={"vs-w9rrcj max-w-[1200px] mx-auto"}><div className={"flex justify-between items-center mb-6"}><h1 className={"text-2xl font-bold text-gray-800 m-0"}>服务项目</h1>
<div className={"flex items-center gap-4"}><div className={"flex border rounded-lg overflow-hidden"}><button onClick={(e) => { activeView.value = 'services'; handleViewChange() }} className={cn("", ['px-4 py-2 text-sm font-medium transition-colors', activeView.value === 'services' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'])}> 服务 </button>
<button onClick={(e) => { activeView.value = 'products'; handleViewChange() }} className={cn("", ['px-4 py-2 text-sm font-medium transition-colors', activeView.value === 'products' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'])}> 商品 </button></div>
<Button className={"flex items-center gap-2"} variant={showFilterPanel.value ? 'default' : 'outline'} onClick={(e) => { showFilterPanel.value = !showFilterPanel.value }}><Search className={"w-4 h-4"} />
 
{showFilterPanel.value ? '收起筛选' : '高级筛选'}</Button></div></div>
<div className={"mb-5 border-b"}><div className={"flex gap-1 overflow-x-auto pb-px"}>{({ all: '全部', grooming: '美容洗护', medical: '医疗服务', boarding: '寄养服务', training: '训练服务', transportation: '出行服务', funeral: '殡葬服务', other: '其他服务' })?.map((label, key) => (<button key={key} onClick={(e) => { currentType.value = key as any; handleTabChange() }} className={cn("", ['px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap', currentType.value === key ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}>{label}</button>))}</div></div>
<div className={"mb-5"}><Select onValueChange={(v) => { handleViewChange }}><SelectTrigger className={"w-[200px]"}><SelectValue placeholder={"选择商品类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部商品</SelectItem>
<SelectItem value={"live_pet"}>活体宠物</SelectItem>
<SelectItem value={"pet_supplies"}>宠物用品</SelectItem></SelectContent></Select></div>
<Card className={"mb-5"}><CardContent className={"p-5"}><div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5"}><div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>关键词</label>
<div className={"flex gap-2"}><Input className={"flex-1"} placeholder={"搜索服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Button onClick={handleSearch}><Search className={"w-4 h-4"} /></Button></div></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>价格区间: ¥
{priceRange.value[0]}
 - ¥
{priceRange.value[1]}</label>
<div className={"flex items-center gap-2"}><input className={"flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"} type={"range"} min={"0"} max={"1000"} step={"10"} />
<input className={"flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"} type={"range"} min={"0"} max={"1000"} step={"10"} /></div></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>时长区间: 
{durationRange.value[0]}
分钟 - 
{durationRange.value[1]}
分钟</label>
<div className={"flex items-center gap-2"}><input className={"flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"} type={"range"} min={"0"} max={"240"} step={"15"} />
<input className={"flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"} type={"range"} min={"0"} max={"240"} step={"15"} /></div></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>最低评分</label>
<div className={"flex items-center gap-1"}>{(getStarArray(ratingFilter.value))?.map((isFilled, index) => (<Star key={index} onClick={(e) => { ratingFilter.value = index + 1 }} className={cn("", ['w-5 h-5 cursor-pointer', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}
<span className={"text-sm text-gray-500 ml-2"}>{ratingFilter.value > 0 ? `${ratingFilter}分以上` : '不限'}</span></div></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>排序方式</label>
<Select ><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择排序方式"} /></SelectTrigger>
<SelectContent >{(sortOptions.value)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end"}><Button variant={"outline"} onClick={resetFilters}>重置筛选</Button></div></div></CardContent></Card>
<div className={"flex justify-between items-center mb-4"}><span className={"text-sm text-gray-600"}>共找到 
<strong className={"text-primary"}>{total.value}</strong>
 个
{activeView.value === 'services' ? '服务' : '商品'}</span>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"排序"} /></SelectTrigger>
<SelectContent >{(sortOptions.value)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"min-h-[400px]"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<><div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(paginatedList.value)?.map((item) => (<Card className={"overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"} key={item.id}><CardContent className={"p-0"}><div className={"relative h-[140px] mb-3 rounded-t-lg overflow-hidden"}><img className={"w-full h-full object-cover"} src={(item as Product).image || 'https://placeholder.com/300x200'} alt={item.name} />
<ProductTypeTag className={"absolute top-2 right-2"} type={((item as Product).type || 'live_pet') as 'live_pet' | 'pet_supplies'} /></div>
null
<div className={"px-3 pb-3"}><h3 className={"text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{item.name}</h3>
<p className={"text-sm text-blue-500 m-0 mb-3 truncate cursor-pointer hover:underline"} onClick={(e) => { e.stopPropagation(); handleViewMerchant((item as Service).merchantId) }}>{(item as Service).merchantName}</p>
<div className={"mb-2"}><div className={"flex items-center gap-1 text-xs text-amber-600 p-2 bg-gray-50 rounded mb-1"}><Truck className={"w-3 h-3"} />
<span >剩余床位：
{(item as Service).availableCapacity}
/
{(item as Service).maxCapacity}</span></div>
<div className={"flex items-center gap-1 text-xs text-blue-600 p-2 bg-gray-50 rounded"}><MapPin className={"w-3 h-3"} />
<span >服务距离：
{(item as Service).distance}
km</span></div></div>
<div className={"flex items-center justify-between mb-2"}><span className={"text-lg font-bold text-red-500"}>¥
{item.price}</span>
<span className={"flex items-center gap-1 text-xs text-gray-600"}><Clock className={"w-3 h-3"} />
 
{formatDuration((item as Service).duration || 60)}</span>
null</div>
<div className={"flex items-center gap-1 mb-3 text-xs"}><Star className={"w-3 h-3 text-gray-400"} />
<span className={"text-red-500 font-bold"}>{(item as Service & { rating?: number }).rating?.toFixed(1) || '4.5'}</span>
<span className={"text-gray-400"}>(
{(item as Service).reviewCount || 0}
)</span></div>
<Button className={"w-full"} onClick={(e) => { handleBook(item as Service) }}> 立即预约 </Button>
null</div></CardContent></Card>))}</div>
<div className={"flex justify-center items-center gap-2 mt-6"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}><ChevronLeft className={"w-4 h-4"} /></Button>
<div className={"flex items-center gap-1"}>{(Array.from({ length: Math.min(5, totalPages.value) }, (_, i) => {
                const start = Math.max(1, Math.min(currentPage.value - 2, totalPages.value - 4))
                return start + i
              }))?.map((page) => (<button key={page} onClick={(e) => { handlePageChange(page) }} className={cn("", ['w-8 h-8 rounded text-sm font-medium transition-colors', currentPage.value === page ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'])}>{page}</button>))}</div>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value >= totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}><ChevronRight className={"w-4 h-4"} /></Button>
<span className={"text-sm text-gray-500 ml-2"}>共 
{total.value}
 条</span>
<Select onValueChange={(v) => { currentPage.value = 1 }}><SelectTrigger className={"w-[100px] ml-2"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"8"}>8条/页</SelectItem>
<SelectItem value={"16"}>16条/页</SelectItem>
<SelectItem value={"24"}>24条/页</SelectItem>
<SelectItem value={"32"}>32条/页</SelectItem></SelectContent></Select></div></></div></div>
    ) }
  })
  return __vm.__jsx()
}
