// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/search/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, watch } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, ShoppingCart, Package, Store, Trash2, TrendingUp, Clock, Star, AlertCircle } from '@/migration/compat/icons'
import { searchProducts, searchServices, searchMerchants, type Product, type Service, type MerchantInfo } from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const keyword = ref('')
const activeTab = ref('products')
const products = ref<Product[]>([])
const services = ref<Service[]>([])
const merchants = ref<MerchantInfo[]>([])
const loadingProducts = ref(false)
const loadingServices = ref(false)
const loadingMerchants = ref(false)
const hasSearched = ref(false)

const searchHistory = ref<string[]>([])
const hotKeywords = ref<string[]>(['宠物美容', '宠物寄养', '宠物医疗', '宠物训练', '猫粮', '狗粮', '宠物玩具'])

const sortField = ref('default')
const sortOrder = ref('desc')

const priceRange = ref<[number, number] | null>(null)
const minPrice = ref<number | undefined>()
const maxPrice = ref<number | undefined>()

const productTypeFilter = ref<'all' | 'live_pet' | 'pet_supplies'>('all')

const loadSearchHistory = () => {
  const history = localStorage.getItem('searchHistory')
  if (history) {
    searchHistory.value = JSON.parse(history)
  }
}

const saveSearchHistory = (kw: string) => {
  if (!kw.trim()) return
  const history = searchHistory.value.filter(item => item !== kw)
  history.unshift(kw)
  if (history.length > 10) {
    history.pop()
  }
  searchHistory.value = history
  localStorage.setItem('searchHistory', JSON.stringify(history))
}

const clearSearchHistory = () => {
  searchHistory.value = []
  localStorage.removeItem('searchHistory')
}

const handleHistoryClick = (kw: string) => {
  keyword.value = kw
  handleSearch()
}

const handleHotClick = (kw: string) => {
  keyword.value = kw
  handleSearch()
}

const handleSearch = async () => {
  if (!keyword.value.trim()) return

  hasSearched.value = true
  saveSearchHistory(keyword.value.trim())
  activeTab.value = 'products'

  await Promise.all([
    fetchProducts(),
    fetchServices(),
    fetchMerchants()
  ])
}

const fetchProducts = async () => {
  loadingProducts.value = true
  try {
    const res = await searchProducts(keyword.value)
    products.value = res || []
  } catch (error) {
    console.error('搜索商品失败:', error)
    products.value = []
  } finally {
    loadingProducts.value = false
  }
}

const fetchServices = async () => {
  loadingServices.value = true
  try {
    const res = await searchServices(keyword.value)
    services.value = res || []
  } catch (error) {
    console.error('搜索服务失败:', error)
    services.value = []
  } finally {
    loadingServices.value = false
  }
}

const fetchMerchants = async () => {
  loadingMerchants.value = true
  try {
    const res = await searchMerchants(keyword.value)
    merchants.value = res || []
  } catch (error) {
    console.error('搜索商家失败:', error)
    merchants.value = []
  } finally {
    loadingMerchants.value = false
  }
}

const handleTabChange = async (tab: string) => {
  activeTab.value = tab
}

const sortProducts = (list: Product[]) => {
  if (sortField.value === 'default') return list
  return [...list].sort((a, b) => {
    const aValue = sortField.value === 'price' ? a.price : 0
    const bValue = sortField.value === 'price' ? b.price : 0
    return sortOrder.value === 'asc' ? aValue - bValue : bValue - aValue
  })
}

const sortServices = (list: Service[]) => {
  if (sortField.value === 'default') return list
  return [...list].sort((a, b) => {
    const aValue = sortField.value === 'price' ? a.price : (a.duration || 0)
    const bValue = sortField.value === 'price' ? b.price : (b.duration || 0)
    return sortOrder.value === 'asc' ? aValue - bValue : bValue - aValue
  })
}

const filterByPrice = <T extends { price: number }>(list: T[]) => {
  if (minPrice.value === undefined && maxPrice.value === undefined) return list
  return list.filter(item => {
    if (minPrice.value !== undefined && item.price < minPrice.value) return false
    if (maxPrice.value !== undefined && item.price > maxPrice.value) return false
    return true
  })
}

const filteredProducts = computed(() => {
  let filtered = sortProducts(filterByPrice(products.value))
  if (productTypeFilter.value !== 'all') {
    filtered = filtered.filter(p => p.type === productTypeFilter.value)
  }
  return filtered
})

const filteredServices = computed(() => {
  return sortServices(filterByPrice(services.value))
})

const goToProductDetail = (product: Product) => {
  router.push(`/user/product/${product.id}`)
}

const goToServiceDetail = (service: Service) => {
  router.push(`/user/service/${service.id}`)
}

const goToMerchantDetail = (merchant: MerchantInfo) => {
  router.push(`/user/shop?id=${merchant.id}`)
}

const renderStars = (rating: number) => {
  return Array(5).fill(0).map((_, i) => i < rating)
}

onMounted(() => {
  loadSearchHistory()
  const queryKeyword = route.query.keyword as string
  if (queryKeyword) {
    keyword.value = queryKeyword
    handleSearch()
  }
})

    return { __jsx: () => (
<div className={"vs-5vjsqn search-page max-w-[1200px] mx-auto p-6"}><div className={"mb-6"}><h1 className={"text-2xl font-bold text-gray-800 m-0"}>搜索</h1></div>
<div className={"mb-6"}><div className={"flex gap-2"}><div className={"relative flex-1"}><Input className={"pr-4"} placeholder={"请输入关键词搜索商品、服务和商家"} size={"lg"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button></div></div>
<div className={"bg-white rounded-lg p-5 mb-6"}><div className={"mb-5"}><div className={"flex justify-between items-center mb-3"}><span className={"flex items-center gap-1.5 text-sm font-medium text-gray-800"}><Clock className={"h-4 w-4"} />
 搜索历史 </span>
<Button className={"text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={clearSearchHistory}><Trash2 className={"h-4 w-4 mr-1"} />
 清空 </Button></div>
<div className={"flex flex-wrap gap-2"}>{(searchHistory.value)?.map((item, index) => (<span className={"px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-full cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow"} key={index} onClick={(e) => { handleHistoryClick(item) }}>{item}</span>))}</div></div>
<div ><div className={"flex justify-between items-center mb-3"}><span className={"flex items-center gap-1.5 text-sm font-medium text-gray-800"}><TrendingUp className={"h-4 w-4"} />
 热门搜索 </span></div>
<div className={"flex flex-wrap gap-2"}>{(hotKeywords.value)?.map((item, index) => (<span className={"px-3 py-1.5 text-sm bg-orange-50 text-orange-600 rounded-full cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow"} key={index} onClick={(e) => { handleHotClick(item) }}>{item}</span>))}</div></div></div>
<div className={"bg-white rounded-lg p-4"}><div className={"flex justify-between items-center flex-wrap gap-4 py-3 border-b border-gray-200 mb-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>价格筛选：</span>
<Input className={"w-[100px]"} type={"number"} min={0} placeholder={"最低价"} />
<span className={"text-gray-400"}>-</span>
<Input className={"w-[100px]"} type={"number"} min={0} placeholder={"最高价"} /></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>商品类型：</span>
<div className={"flex border border-gray-200 rounded-md overflow-hidden"}><button onClick={(e) => { productTypeFilter.value = 'all' }} className={cn("", ['px-3 py-1.5 text-sm transition-colors', productTypeFilter.value === 'all' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'])}> 全部 </button>
<button onClick={(e) => { productTypeFilter.value = 'live_pet' }} className={cn("", ['px-3 py-1.5 text-sm transition-colors border-l border-gray-200', productTypeFilter.value === 'live_pet' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'])}> 活体宠物 </button>
<button onClick={(e) => { productTypeFilter.value = 'pet_supplies' }} className={cn("", ['px-3 py-1.5 text-sm transition-colors border-l border-gray-200', productTypeFilter.value === 'pet_supplies' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'])}> 宠物用品 </button></div></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>排序：</span>
<Select ><SelectTrigger className={"w-[100px]"}><SelectValue placeholder={"默认"} /></SelectTrigger>
<SelectContent ><SelectItem value={"default"}>默认</SelectItem>
<SelectItem value={"price"}>价格</SelectItem></SelectContent></Select>
<Select ><SelectTrigger className={"w-[80px]"}><SelectValue placeholder={"升序"} /></SelectTrigger>
<SelectContent ><SelectItem value={"asc"}>升序</SelectItem>
<SelectItem value={"desc"}>降序</SelectItem></SelectContent></Select></div></div>
<div className={"flex border-b border-gray-200 mb-5"}><button onClick={(e) => { activeTab.value = 'products' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative flex items-center gap-1", activeTab.value === 'products' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}><ShoppingCart className={"h-4 w-4"} />
 商品 (
{filteredProducts.value?.length}
) </button>
<button onClick={(e) => { activeTab.value = 'services' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative flex items-center gap-1", activeTab.value === 'services' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}><Package className={"h-4 w-4"} />
 服务 (
{filteredServices.value?.length}
) </button>
<button onClick={(e) => { activeTab.value = 'merchants' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative flex items-center gap-1", activeTab.value === 'merchants' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}><Store className={"h-4 w-4"} />
 商家 (
{merchants.value?.length}
) </button></div>
<div className={"min-h-[200px]"}><div className={"flex items-center justify-center py-12"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>
null
null</div>
<div className={"min-h-[200px]"}><div className={"flex items-center justify-center py-12"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>
null
null</div>
<div className={"min-h-[200px]"}><div className={"flex items-center justify-center py-12"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>
null
null</div></div>
<div className={"bg-white rounded-lg p-12 text-center"}><AlertCircle className={"h-16 w-16 text-gray-300 mx-auto mb-4"} />
<p className={"text-gray-500 mb-4"}>请输入关键词进行搜索</p>
<Button disabled={!keyword.value?.trim()} onClick={handleSearch}> 开始搜索 </Button></div></div>
    ) }
  })
  return __vm.__jsx()
}
