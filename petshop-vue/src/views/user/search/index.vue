<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, ShoppingCart, Package, Store, Trash2, TrendingUp, Clock, Star, AlertCircle } from 'lucide-vue-next'
import { searchProducts, searchServices, searchMerchants, type Product, type Service, type MerchantInfo } from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import ProductTypeTag from '@/components/ProductTypeTag.vue'

const route = useRoute()
const router = useRouter()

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
</script>

<template>
  <div class="search-page max-w-[1200px] mx-auto p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-800 m-0">搜索</h1>
    </div>

    <div class="mb-6">
      <div class="flex gap-2">
        <div class="relative flex-1">
          <Input
            v-model="keyword"
            placeholder="请输入关键词搜索商品、服务和商家"
            size="lg"
            class="pr-4"
            @keyup.enter="handleSearch"
          />
        </div>
        <Button @click="handleSearch">
          <Search class="h-4 w-4 mr-2" />
          搜索
        </Button>
      </div>
    </div>

    <div v-if="!hasSearched" class="bg-white rounded-lg p-5 mb-6">
      <div v-if="searchHistory.length > 0" class="mb-5">
        <div class="flex justify-between items-center mb-3">
          <span class="flex items-center gap-1.5 text-sm font-medium text-gray-800">
            <Clock class="h-4 w-4" />
            搜索历史
          </span>
          <Button variant="ghost" size="sm" class="text-red-500 hover:text-red-600 hover:bg-red-50" @click="clearSearchHistory">
            <Trash2 class="h-4 w-4 mr-1" />
            清空
          </Button>
        </div>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="(item, index) in searchHistory"
            :key="index"
            class="px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-full cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow"
            @click="handleHistoryClick(item)"
          >
            {{ item }}
          </span>
        </div>
      </div>

      <div>
        <div class="flex justify-between items-center mb-3">
          <span class="flex items-center gap-1.5 text-sm font-medium text-gray-800">
            <TrendingUp class="h-4 w-4" />
            热门搜索
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="(item, index) in hotKeywords"
            :key="index"
            class="px-3 py-1.5 text-sm bg-orange-50 text-orange-600 rounded-full cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow"
            @click="handleHotClick(item)"
          >
            {{ item }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="hasSearched" class="bg-white rounded-lg p-4">
      <div class="flex justify-between items-center flex-wrap gap-4 py-3 border-b border-gray-200 mb-4">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">价格筛选：</span>
          <Input
            v-model="minPrice"
            type="number"
            :min="0"
            placeholder="最低价"
            class="w-[100px]"
          />
          <span class="text-gray-400">-</span>
          <Input
            v-model="maxPrice"
            type="number"
            :min="0"
            placeholder="最高价"
            class="w-[100px]"
          />
        </div>
        <div v-if="activeTab === 'products'" class="flex items-center gap-2">
          <span class="text-sm text-gray-600">商品类型：</span>
          <div class="flex border border-gray-200 rounded-md overflow-hidden">
            <button
              :class="['px-3 py-1.5 text-sm transition-colors', productTypeFilter === 'all' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50']"
              @click="productTypeFilter = 'all'"
            >
              全部
            </button>
            <button
              :class="['px-3 py-1.5 text-sm transition-colors border-l border-gray-200', productTypeFilter === 'live_pet' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50']"
              @click="productTypeFilter = 'live_pet'"
            >
              活体宠物
            </button>
            <button
              :class="['px-3 py-1.5 text-sm transition-colors border-l border-gray-200', productTypeFilter === 'pet_supplies' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50']"
              @click="productTypeFilter = 'pet_supplies'"
            >
              宠物用品
            </button>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">排序：</span>
          <Select v-model="sortField">
            <SelectTrigger class="w-[100px]">
              <SelectValue placeholder="默认" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">默认</SelectItem>
              <SelectItem value="price">价格</SelectItem>
            </SelectContent>
          </Select>
          <Select v-if="sortField !== 'default'" v-model="sortOrder">
            <SelectTrigger class="w-[80px]">
              <SelectValue placeholder="升序" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">升序</SelectItem>
              <SelectItem value="desc">降序</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div class="flex border-b border-gray-200 mb-5">
        <button
          class="px-6 py-3 text-sm font-medium transition-colors relative flex items-center gap-1"
          :class="activeTab === 'products' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
          @click="activeTab = 'products'"
        >
          <ShoppingCart class="h-4 w-4" />
          商品 ({{ filteredProducts.length }})
        </button>
        <button
          class="px-6 py-3 text-sm font-medium transition-colors relative flex items-center gap-1"
          :class="activeTab === 'services' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
          @click="activeTab = 'services'"
        >
          <Package class="h-4 w-4" />
          服务 ({{ filteredServices.length }})
        </button>
        <button
          class="px-6 py-3 text-sm font-medium transition-colors relative flex items-center gap-1"
          :class="activeTab === 'merchants' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
          @click="activeTab = 'merchants'"
        >
          <Store class="h-4 w-4" />
          商家 ({{ merchants.length }})
        </button>
      </div>

      <div v-show="activeTab === 'products'" class="min-h-[200px]">
        <div v-if="loadingProducts" class="flex items-center justify-center py-12">
          <div class="flex items-center gap-2 text-gray-500">
            <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
            加载中...
          </div>
        </div>
        <div v-else-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center py-12">
          <AlertCircle class="h-12 w-12 text-gray-300 mb-2" />
          <span class="text-gray-500">暂无商品结果</span>
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <Card
            v-for="product in filteredProducts"
            :key="product.id"
            class="overflow-hidden cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg mb-4"
            @click="goToProductDetail(product)"
          >
            <div class="h-[120px] flex items-center justify-center bg-gray-100 overflow-hidden">
              <img v-if="product.image" :src="product.image" :alt="product.name" class="w-full h-full object-cover" />
              <ShoppingCart v-else class="h-12 w-12 text-gray-400" />
            </div>
            <CardContent class="p-3">
              <div class="flex justify-between items-center gap-2 mb-2">
                <h3 class="text-sm font-medium text-gray-800 truncate flex-1 m-0">{{ product.name }}</h3>
                <ProductTypeTag v-if="product.type" :type="product.type" />
              </div>
              <p v-if="product.description" class="text-xs text-gray-400 truncate mb-2 m-0">
                {{ product.description }}
              </p>
              <div class="flex justify-between items-center">
                <span class="text-base font-bold text-red-500">¥{{ product.price }}</span>
                <span v-if="product.stock !== undefined" class="text-xs text-gray-400">
                  库存: {{ product.stock }}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div v-show="activeTab === 'services'" class="min-h-[200px]">
        <div v-if="loadingServices" class="flex items-center justify-center py-12">
          <div class="flex items-center gap-2 text-gray-500">
            <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
            加载中...
          </div>
        </div>
        <div v-else-if="filteredServices.length === 0" class="flex flex-col items-center justify-center py-12">
          <AlertCircle class="h-12 w-12 text-gray-300 mb-2" />
          <span class="text-gray-500">暂无服务结果</span>
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <Card
            v-for="service in filteredServices"
            :key="service.id"
            class="overflow-hidden cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg mb-4"
            @click="goToServiceDetail(service)"
          >
            <div class="h-[120px] flex items-center justify-center bg-blue-50 overflow-hidden">
              <Package class="h-12 w-12 text-blue-400" />
            </div>
            <CardContent class="p-3">
              <h3 class="text-sm font-medium text-gray-800 truncate mb-1 m-0">{{ service.name }}</h3>
              <p v-if="service.merchantName" class="text-xs text-gray-400 truncate mb-2 m-0">
                {{ service.merchantName }}
              </p>
              <div class="flex justify-between items-center">
                <span class="text-base font-bold text-red-500">¥{{ service.price }}</span>
                <span v-if="service.duration" class="text-xs text-gray-400">
                  {{ service.duration }}分钟
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div v-show="activeTab === 'merchants'" class="min-h-[200px]">
        <div v-if="loadingMerchants" class="flex items-center justify-center py-12">
          <div class="flex items-center gap-2 text-gray-500">
            <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
            加载中...
          </div>
        </div>
        <div v-else-if="merchants.length === 0" class="flex flex-col items-center justify-center py-12">
          <AlertCircle class="h-12 w-12 text-gray-300 mb-2" />
          <span class="text-gray-500">暂无商家结果</span>
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Card
            v-for="merchant in merchants"
            :key="merchant.id"
            class="overflow-hidden cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg mb-4"
            @click="goToMerchantDetail(merchant)"
          >
            <CardContent class="p-4">
              <div class="flex gap-4">
                <div class="w-[80px] h-[80px] rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <img v-if="merchant.logo" :src="merchant.logo" :alt="merchant.name" class="w-full h-full object-cover" />
                  <Store v-else class="h-10 w-10 text-gray-400" />
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="text-base font-medium text-gray-800 mb-2 m-0">{{ merchant.name }}</h3>
                  <p v-if="merchant.address" class="text-xs text-gray-400 truncate mb-2 m-0">
                    {{ merchant.address }}
                  </p>
                  <div class="flex flex-col gap-1">
                    <div class="flex gap-0.5">
                      <Star
                        v-for="(filled, i) in renderStars(merchant.rating || 5)"
                        :key="i"
                        :class="['h-3 w-3', filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300']"
                      />
                    </div>
                    <span v-if="merchant.phone" class="text-xs text-gray-600">
                      {{ merchant.phone }}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>

    <div v-if="!hasSearched && searchHistory.length === 0" class="bg-white rounded-lg p-12 text-center">
      <AlertCircle class="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <p class="text-gray-500 mb-4">请输入关键词进行搜索</p>
      <Button :disabled="!keyword.trim()" @click="handleSearch">
        开始搜索
      </Button>
    </div>
  </div>
</template>
