<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Star, MapPin, Phone, Wrench, Loader2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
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
    ElMessage.error(err.message || '获取商家列表失败')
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
      ElMessage.success('已取消收藏')
    } else {
      await addFavorite(merchant.id)
      merchant.isFavorited = true
      ElMessage.success('收藏成功')
    }
  } catch (error: unknown) {
    const err = error as Error
    ElMessage.error(err.message || '操作失败')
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
</script>

<template>
  <div class="merchant-list max-w-[1200px] mx-auto">
    <h1 class="page-title text-2xl font-bold text-gray-800 m-0 mb-6">商家列表</h1>

    <Card class="search-card mb-6">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm text-gray-600">商家名称</label>
            <div class="relative">
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入商家名称"
                class="w-[200px] pl-9"
                @keyup.enter="handleSearch"
              />
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm text-gray-600">评分筛选</label>
            <Select v-model="searchForm.rating" @update:model-value="handleSearch">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="全部评分" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem 
                  v-for="item in ratingOptions" 
                  :key="String(item.value)" 
                  :value="String(item.value)"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm text-gray-600">排序方式</label>
            <Select v-model="searchForm.sortBy">
              <SelectTrigger class="w-[160px]">
                <SelectValue placeholder="默认排序" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem 
                  v-for="item in sortOptions" 
                  :key="item.value" 
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="merchant-content min-h-[400px]">
      <div v-if="loading" class="flex justify-center py-16">
        <Loader2 class="w-8 h-8 animate-spin text-green-500" />
      </div>
      
      <div v-else-if="filteredMerchants.length === 0" class="text-center py-16 text-gray-500">
        暂无商家数据
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <Card 
          v-for="merchant in filteredMerchants" 
          :key="merchant.id" 
          class="merchant-card mb-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
          @click="handleViewDetail(merchant.id)"
        >
          <CardContent class="p-4">
            <div class="merchant-header flex items-start gap-3 mb-4 relative">
              <Avatar class="merchant-logo w-16 h-16 bg-gray-100 text-3xl shrink-0">
                <img
                  v-if="merchant.logo"
                  :src="merchant.logo"
                  :alt="merchant.name"
                />
                <span v-else class="flex items-center justify-center w-full h-full">
                  {{ getDefaultLogo(merchant.name) }}
                </span>
              </Avatar>
              <div class="merchant-basic flex-1 min-w-0">
                <h3 class="merchant-name text-base font-medium text-gray-800 m-0 mb-2 whitespace-nowrap overflow-hidden text-ellipsis">{{ merchant.name }}</h3>
                <div class="merchant-rating flex items-center gap-0.5" v-if="merchant.rating">
                  <Star v-for="(filled, i) in renderStars(merchant.rating)" :key="i" 
                    class="w-3 h-3" 
                    :class="filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'" 
                  />
                  <span class="text-xs text-gray-500 ml-1">{{ merchant.rating }}</span>
                </div>
              </div>
              <Button
                :variant="merchant.isFavorited ? 'default' : 'outline'"
                size="icon"
                class="favorite-btn absolute top-0 right-0"
                @click="handleToggleFavorite(merchant, $event)"
              >
                <Star class="w-4 h-4" :class="merchant.isFavorited ? 'fill-current' : ''" />
              </Button>
            </div>

            <div class="merchant-info flex flex-col gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
              <div class="info-item flex items-start gap-2 text-xs text-gray-600" v-if="merchant.address">
                <MapPin class="w-4 h-4 shrink-0 text-gray-400 mt-0.5" />
                <span class="info-value flex-1 break-all leading-relaxed">{{ merchant.address }}</span>
              </div>
              <div class="info-item flex items-start gap-2 text-xs text-gray-600" v-if="merchant.phone">
                <Phone class="w-4 h-4 shrink-0 text-gray-400 mt-0.5" />
                <span class="info-value flex-1 break-all leading-relaxed">{{ merchant.phone }}</span>
              </div>
              <div class="info-item flex items-start gap-2 text-xs text-gray-600">
                <Wrench class="w-4 h-4 shrink-0 text-gray-400 mt-0.5" />
                <span class="info-value flex-1 break-all leading-relaxed">服务数量：{{ merchant.serviceCount }} 项</span>
              </div>
            </div>

            <div class="card-footer flex justify-end">
              <Button size="sm" @click.stop="handleViewDetail(merchant.id)">
                查看详情
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div v-if="total > 0" class="pagination flex justify-center items-center gap-4 mt-6">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">共 {{ total }} 条</span>
          <Select :model-value="String(pageSize)" @update:model-value="handleSizeChange(Number($event))">
            <SelectTrigger class="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="12">12 条/页</SelectItem>
              <SelectItem value="24">24 条/页</SelectItem>
              <SelectItem value="36">36 条/页</SelectItem>
              <SelectItem value="48">48 条/页</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div class="flex items-center gap-1">
          <Button 
            variant="outline" 
            size="icon" 
            :disabled="currentPage === 1"
            @click="handlePageChange(currentPage - 1)"
          >
            <ChevronLeft class="w-4 h-4" />
          </Button>
          
          <template v-for="page in totalPages" :key="page">
            <Button
              v-if="page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)"
              :variant="page === currentPage ? 'default' : 'outline'"
              size="icon"
              @click="handlePageChange(page)"
            >
              {{ page }}
            </Button>
            <span v-else-if="page === currentPage - 2 || page === currentPage + 2" class="px-2">...</span>
          </template>
          
          <Button 
            variant="outline" 
            size="icon" 
            :disabled="currentPage === totalPages"
            @click="handlePageChange(currentPage + 1)"
          >
            <ChevronRight class="w-4 h-4" />
          </Button>
        </div>
        
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">前往</span>
          <Input 
            type="number" 
            :model-value="currentPage"
            class="w-16 text-center"
            @keyup.enter="handlePageChange(Number(($event.target as HTMLInputElement).value))"
          />
          <span class="text-sm text-gray-600">页</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  .merchant-list :deep(.flex-wrap) {
    flex-direction: column;
    align-items: stretch;
  }

  .merchant-list :deep(.w-\[200px\]),
  .merchant-list :deep(.w-\[140px\]),
  .merchant-list :deep(.w-\[160px\]) {
    width: 100% !important;
  }
}
</style>
