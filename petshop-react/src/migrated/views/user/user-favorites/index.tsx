// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-favorites/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Store, PawPrint, Eye, Trash2, Star } from '@/migration/compat/icons'
import { getFavorites, removeFavorite, type FavoriteMerchant, getServiceFavorites, removeServiceFavorite, type Service } from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface FavoriteService {
  id: number
  serviceId: number
  serviceName: string
  serviceImage: string
  servicePrice: number
  serviceDuration: number
  merchantId: number
  merchantName: string
  createdAt: string
}

const router = useRouter()

const activeTab = ref<'merchant' | 'service'>('merchant')
const merchantFavorites = ref<FavoriteMerchant[]>([])
const serviceFavorites = ref<FavoriteService[]>([])
const loading = ref(false)
const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogAction = ref<(() => Promise<void>) | null>(null)

const currentFavorites = computed(() => {
  return activeTab.value === 'merchant' ? merchantFavorites.value : serviceFavorites.value
})

const fetchMerchantFavorites = async () => {
  try {
    const res = await getFavorites()
    merchantFavorites.value = res || []
  } catch (error) {
    console.error('获取商家收藏列表失败:', error)
    toast.error('获取商家收藏列表失败，请稍后重试')
  }
}

const fetchServiceFavorites = async () => {
  try {
    const res = await getServiceFavorites()
    serviceFavorites.value = res || []
  } catch (error) {
    console.error('获取服务收藏列表失败:', error)
    toast.error('获取服务收藏列表失败，请稍后重试')
  }
}

const fetchAllFavorites = async () => {
  loading.value = true
  try {
    await Promise.all([fetchMerchantFavorites(), fetchServiceFavorites()])
  } finally {
    loading.value = false
  }
}

const handleViewMerchantDetail = (merchantId: number) => {
  router.push(`/user/merchant/${merchantId}`)
}

const handleViewServiceDetail = (serviceId: number) => {
  router.push(`/user/service/${serviceId}`)
}

const showConfirmDialog = (title: string, message: string, action: () => Promise<void>) => {
  confirmDialogTitle.value = title
  confirmDialogMessage.value = message
  confirmDialogAction.value = action
  confirmDialogVisible.value = true
}

const handleConfirmAction = async () => {
  if (confirmDialogAction.value) {
    await confirmDialogAction.value()
  }
  confirmDialogVisible.value = false
}

const handleRemoveMerchantFavorite = async (merchant: FavoriteMerchant) => {
  showConfirmDialog(
    '取消收藏',
    `确定要取消收藏商家"${merchant.merchantName}"吗？`,
    async () => {
      try {
        await removeFavorite(merchant.merchantId)
        toast.success('已取消收藏')
        fetchMerchantFavorites()
      } catch (error) {
        console.error('取消收藏失败:', error)
        toast.error('取消收藏失败，请稍后重试')
      }
    }
  )
}

const handleRemoveServiceFavorite = async (service: FavoriteService) => {
  showConfirmDialog(
    '取消收藏',
    `确定要取消收藏服务"${service.serviceName}"吗？`,
    async () => {
      try {
        await removeServiceFavorite(service.serviceId)
        toast.success('已取消收藏')
        fetchServiceFavorites()
      } catch (error) {
        console.error('取消收藏失败:', error)
        toast.error('取消收藏失败，请稍后重试')
      }
    }
  )
}

const getDefaultLogo = (name: string) => {
  return '🏪'
}

const handleTabChange = () => {
}

onMounted(() => {
  fetchAllFavorites()
})

    return { __jsx: () => (
<div className={"vs-xxn9as favorites-page max-w-[1200px] mx-auto"}><h1 className={"text-2xl font-bold text-gray-800 mb-6"}>我的收藏</h1>
<div className={"flex border-b border-gray-200 mb-5"}><button onClick={(e) => { activeTab.value = 'merchant' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative", activeTab.value === 'merchant' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 商家收藏 </button>
<button onClick={(e) => { activeTab.value = 'service' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative", activeTab.value === 'service' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 服务收藏 </button></div>
<div >{loading.value ? (<div className={"min-h-[400px] flex items-center justify-center"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>) : ((merchantFavorites.value?.length === 0 ? (<div className={"min-h-[400px] flex flex-col items-center justify-center gap-4"}><Store className={"h-16 w-16 text-gray-300"} />
<p className={"text-gray-500"}>暂无收藏商家</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(merchantFavorites.value)?.map((item) => (<Card className={"overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer"} key={item.id}><CardContent className={"p-4"}><div className={"flex items-center gap-4 mb-4"}><Avatar className={"w-[60px] h-[60px] bg-gray-100 text-2xl flex-shrink-0"}>{item.merchantLogo ? (<img src={item.merchantLogo} alt={item.merchantName} />) : (<span className={"flex items-center justify-center w-full h-full"}>{getDefaultLogo(item.merchantName)}</span>)}
null</Avatar>
<div className={"flex-1 min-w-0"}><h3 className={"text-base font-medium text-gray-800 truncate m-0"}>{item.merchantName}</h3>
<p className={"text-xs text-gray-400 m-0 mt-1"}> 收藏于 
{item.createdAt}</p></div></div>
<div className={"bg-gray-50 rounded-lg p-3 mb-4"}><div className={"flex items-start mb-2 last:mb-0"}><span className={"text-xs text-gray-400 flex-shrink-0"}>地址：</span>
<span className={"text-xs text-gray-600 break-all"}>{item.merchantAddress || '暂无'}</span></div>
<div className={"flex items-start"}><span className={"text-xs text-gray-400 flex-shrink-0"}>电话：</span>
<span className={"text-xs text-gray-600"}>{item.merchantPhone || '暂无'}</span></div></div>
<div className={"flex gap-3"}><Button className={"flex-1"} onClick={(e) => { handleViewMerchantDetail(item.merchantId) }}><Eye className={"h-4 w-4 mr-1"} />
 查看详情 </Button>
<Button className={"flex-1 text-red-600 border-red-300 hover:bg-red-50"} variant={"outline"} onClick={(e) => { handleRemoveMerchantFavorite(item) }}><Trash2 className={"h-4 w-4 mr-1"} />
 取消收藏 </Button></div></CardContent></Card>))}</div>)))}
{merchantFavorites.value?.length === 0 ? (<div className={"min-h-[400px] flex flex-col items-center justify-center gap-4"}><Store className={"h-16 w-16 text-gray-300"} />
<p className={"text-gray-500"}>暂无收藏商家</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(merchantFavorites.value)?.map((item) => (<Card className={"overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer"} key={item.id}><CardContent className={"p-4"}><div className={"flex items-center gap-4 mb-4"}><Avatar className={"w-[60px] h-[60px] bg-gray-100 text-2xl flex-shrink-0"}>{item.merchantLogo ? (<img src={item.merchantLogo} alt={item.merchantName} />) : (<span className={"flex items-center justify-center w-full h-full"}>{getDefaultLogo(item.merchantName)}</span>)}
null</Avatar>
<div className={"flex-1 min-w-0"}><h3 className={"text-base font-medium text-gray-800 truncate m-0"}>{item.merchantName}</h3>
<p className={"text-xs text-gray-400 m-0 mt-1"}> 收藏于 
{item.createdAt}</p></div></div>
<div className={"bg-gray-50 rounded-lg p-3 mb-4"}><div className={"flex items-start mb-2 last:mb-0"}><span className={"text-xs text-gray-400 flex-shrink-0"}>地址：</span>
<span className={"text-xs text-gray-600 break-all"}>{item.merchantAddress || '暂无'}</span></div>
<div className={"flex items-start"}><span className={"text-xs text-gray-400 flex-shrink-0"}>电话：</span>
<span className={"text-xs text-gray-600"}>{item.merchantPhone || '暂无'}</span></div></div>
<div className={"flex gap-3"}><Button className={"flex-1"} onClick={(e) => { handleViewMerchantDetail(item.merchantId) }}><Eye className={"h-4 w-4 mr-1"} />
 查看详情 </Button>
<Button className={"flex-1 text-red-600 border-red-300 hover:bg-red-50"} variant={"outline"} onClick={(e) => { handleRemoveMerchantFavorite(item) }}><Trash2 className={"h-4 w-4 mr-1"} />
 取消收藏 </Button></div></CardContent></Card>))}</div>)}
null</div>
<div >{loading.value ? (<div className={"min-h-[400px] flex items-center justify-center"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>) : ((serviceFavorites.value?.length === 0 ? (<div className={"min-h-[400px] flex flex-col items-center justify-center gap-4"}><PawPrint className={"h-16 w-16 text-gray-300"} />
<p className={"text-gray-500"}>暂无收藏服务</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(serviceFavorites.value)?.map((item) => (<Card className={"overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer p-0"} key={item.id}><div className={"w-full h-[150px] overflow-hidden"}>{item.serviceImage ? (<img className={"w-full h-full object-cover"} src={item.serviceImage} alt={item.serviceName} />) : (<div className={"w-full h-full flex items-center justify-center bg-gray-100 text-5xl"}> 🐾 </div>)}
null</div>
<div className={"p-4"}><h3 className={"text-base font-medium text-gray-800 truncate m-0 mb-2"}>{item.serviceName}</h3>
<p className={"text-xs text-gray-400 m-0 mb-3"}>{item.merchantName}</p>
<div className={"flex justify-between items-center mb-2"}><span className={"text-lg font-bold text-red-500"}>¥
{item.servicePrice}</span>
<span className={"text-xs text-gray-400"}>{item.serviceDuration || 60}
分钟</span></div>
<p className={"text-xs text-gray-300 m-0"}>收藏于 
{item.createdAt}</p></div>
<div className={"flex gap-3 px-4 pb-4"}><Button className={"flex-1"} onClick={(e) => { handleViewServiceDetail(item.serviceId) }}><Eye className={"h-4 w-4 mr-1"} />
 查看详情 </Button>
<Button className={"flex-1 text-red-600 border-red-300 hover:bg-red-50"} variant={"outline"} onClick={(e) => { handleRemoveServiceFavorite(item) }}><Trash2 className={"h-4 w-4 mr-1"} />
 取消收藏 </Button></div></Card>))}</div>)))}
{serviceFavorites.value?.length === 0 ? (<div className={"min-h-[400px] flex flex-col items-center justify-center gap-4"}><PawPrint className={"h-16 w-16 text-gray-300"} />
<p className={"text-gray-500"}>暂无收藏服务</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(serviceFavorites.value)?.map((item) => (<Card className={"overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer p-0"} key={item.id}><div className={"w-full h-[150px] overflow-hidden"}>{item.serviceImage ? (<img className={"w-full h-full object-cover"} src={item.serviceImage} alt={item.serviceName} />) : (<div className={"w-full h-full flex items-center justify-center bg-gray-100 text-5xl"}> 🐾 </div>)}
null</div>
<div className={"p-4"}><h3 className={"text-base font-medium text-gray-800 truncate m-0 mb-2"}>{item.serviceName}</h3>
<p className={"text-xs text-gray-400 m-0 mb-3"}>{item.merchantName}</p>
<div className={"flex justify-between items-center mb-2"}><span className={"text-lg font-bold text-red-500"}>¥
{item.servicePrice}</span>
<span className={"text-xs text-gray-400"}>{item.serviceDuration || 60}
分钟</span></div>
<p className={"text-xs text-gray-300 m-0"}>收藏于 
{item.createdAt}</p></div>
<div className={"flex gap-3 px-4 pb-4"}><Button className={"flex-1"} onClick={(e) => { handleViewServiceDetail(item.serviceId) }}><Eye className={"h-4 w-4 mr-1"} />
 查看详情 </Button>
<Button className={"flex-1 text-red-600 border-red-300 hover:bg-red-50"} variant={"outline"} onClick={(e) => { handleRemoveServiceFavorite(item) }}><Trash2 className={"h-4 w-4 mr-1"} />
 取消收藏 </Button></div></Card>))}</div>)}
null</div>
<Dialog open={confirmDialogVisible.value} onOpenChange={(v) => { confirmDialogVisible.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmDialogMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
