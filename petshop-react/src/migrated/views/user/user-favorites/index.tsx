// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-favorites/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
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

const router = getRouter()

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
<div ><div className={"min-h-[400px] flex items-center justify-center"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>
null
null</div>
<div ><div className={"min-h-[400px] flex items-center justify-center"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>
null
null</div>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmDialogMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
