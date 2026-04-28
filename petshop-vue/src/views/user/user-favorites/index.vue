<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Store, PawPrint, Eye, Trash2, Star } from 'lucide-vue-next'
import { getFavorites, removeFavorite, type FavoriteMerchant, getServiceFavorites, removeServiceFavorite, type Service } from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'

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
</script>

<template>
  <div class="favorites-page max-w-[1200px] mx-auto">
    <h1 class="text-2xl font-bold text-gray-800 mb-6">我的收藏</h1>

    <div class="flex border-b border-gray-200 mb-5">
      <button
        class="px-6 py-3 text-sm font-medium transition-colors relative"
        :class="activeTab === 'merchant' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
        @click="activeTab = 'merchant'"
      >
        商家收藏
      </button>
      <button
        class="px-6 py-3 text-sm font-medium transition-colors relative"
        :class="activeTab === 'service' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
        @click="activeTab = 'service'"
      >
        服务收藏
      </button>
    </div>

    <div v-show="activeTab === 'merchant'">
      <div v-if="loading" class="min-h-[400px] flex items-center justify-center">
        <div class="flex items-center gap-2 text-gray-500">
          <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
          加载中...
        </div>
      </div>

      <div v-else-if="merchantFavorites.length === 0" class="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <Store class="h-16 w-16 text-gray-300" />
        <p class="text-gray-500">暂无收藏商家</p>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <Card
          v-for="item in merchantFavorites"
          :key="item.id"
          class="overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer"
        >
          <CardContent class="p-4">
            <div class="flex items-center gap-4 mb-4">
              <Avatar class="w-[60px] h-[60px] bg-gray-100 text-2xl flex-shrink-0">
                <img
                  v-if="item.merchantLogo"
                  :src="item.merchantLogo"
                  :alt="item.merchantName"
                />
                <span v-else class="flex items-center justify-center w-full h-full">
                  {{ getDefaultLogo(item.merchantName) }}
                </span>
              </Avatar>
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-medium text-gray-800 truncate m-0">{{ item.merchantName }}</h3>
                <p class="text-xs text-gray-400 m-0 mt-1">
                  收藏于 {{ item.createdAt }}
                </p>
              </div>
            </div>

            <div class="bg-gray-50 rounded-lg p-3 mb-4">
              <div class="flex items-start mb-2 last:mb-0">
                <span class="text-xs text-gray-400 flex-shrink-0">地址：</span>
                <span class="text-xs text-gray-600 break-all">{{ item.merchantAddress || '暂无' }}</span>
              </div>
              <div class="flex items-start">
                <span class="text-xs text-gray-400 flex-shrink-0">电话：</span>
                <span class="text-xs text-gray-600">{{ item.merchantPhone || '暂无' }}</span>
              </div>
            </div>

            <div class="flex gap-3">
              <Button class="flex-1" @click="handleViewMerchantDetail(item.merchantId)">
                <Eye class="h-4 w-4 mr-1" />
                查看详情
              </Button>
              <Button variant="outline" class="flex-1 text-red-600 border-red-300 hover:bg-red-50" @click="handleRemoveMerchantFavorite(item)">
                <Trash2 class="h-4 w-4 mr-1" />
                取消收藏
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <div v-show="activeTab === 'service'">
      <div v-if="loading" class="min-h-[400px] flex items-center justify-center">
        <div class="flex items-center gap-2 text-gray-500">
          <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
          加载中...
        </div>
      </div>

      <div v-else-if="serviceFavorites.length === 0" class="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <PawPrint class="h-16 w-16 text-gray-300" />
        <p class="text-gray-500">暂无收藏服务</p>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <Card
          v-for="item in serviceFavorites"
          :key="item.id"
          class="overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer p-0"
        >
          <div class="w-full h-[150px] overflow-hidden">
            <img
              v-if="item.serviceImage"
              :src="item.serviceImage"
              :alt="item.serviceName"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center bg-gray-100 text-5xl">
              🐾
            </div>
          </div>

          <div class="p-4">
            <h3 class="text-base font-medium text-gray-800 truncate m-0 mb-2">{{ item.serviceName }}</h3>
            <p class="text-xs text-gray-400 m-0 mb-3">{{ item.merchantName }}</p>
            <div class="flex justify-between items-center mb-2">
              <span class="text-lg font-bold text-red-500">¥{{ item.servicePrice }}</span>
              <span class="text-xs text-gray-400">{{ item.serviceDuration || 60 }}分钟</span>
            </div>
            <p class="text-xs text-gray-300 m-0">收藏于 {{ item.createdAt }}</p>
          </div>

          <div class="flex gap-3 px-4 pb-4">
            <Button class="flex-1" @click="handleViewServiceDetail(item.serviceId)">
              <Eye class="h-4 w-4 mr-1" />
              查看详情
            </Button>
            <Button variant="outline" class="flex-1 text-red-600 border-red-300 hover:bg-red-50" @click="handleRemoveServiceFavorite(item)">
              <Trash2 class="h-4 w-4 mr-1" />
              取消收藏
            </Button>
          </div>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialogTitle }}</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">{{ confirmDialogMessage }}</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
