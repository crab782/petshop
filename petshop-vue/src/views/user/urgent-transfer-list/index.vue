<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Flame } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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

const router = useRouter()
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
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <h1 class="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <Flame class="w-7 h-7 text-red-500" />
        紧急转让
      </h1>
      <Button
        :variant="showFilterPanel ? 'default' : 'outline'"
        @click="showFilterPanel = !showFilterPanel"
      >
        <Search class="w-4 h-4 mr-2" />
        {{ showFilterPanel ? '收起筛选' : '高级筛选' }}
      </Button>
    </div>

    <Card v-if="showFilterPanel" class="mb-6">
      <CardContent class="p-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">关键词</label>
            <div class="flex">
              <Input
                v-model="searchKeyword"
                placeholder="搜索转让标题、描述"
                @keyup.enter="handleSearch"
              />
              <Button variant="outline" class="ml-2" @click="handleSearch">
                <Search class="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">类型</label>
            <Select v-model="typeFilter">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">紧急度</label>
            <Select v-model="urgencyFilter">
              <SelectTrigger>
                <SelectValue placeholder="请选择紧急度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in urgencyOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">价格区间</label>
            <div class="flex items-center gap-2 px-2 py-3">
              <Input type="number" v-model="priceRange[0]" class="w-full" min="0" />
              <span class="text-gray-500">-</span>
              <Input type="number" v-model="priceRange[1]" class="w-full" min="0" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">排序</label>
            <Select v-model="sortBy">
              <SelectTrigger>
                <SelectValue placeholder="请选择排序" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in sortOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-end">
            <Button variant="outline" @click="resetFilters">重置筛选</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
      <span class="text-sm text-gray-600">共找到 <strong class="text-primary">{{ total }}</strong> 个转让信息</span>
      <Select v-model="sortBy" class="w-40">
        <SelectTrigger>
          <SelectValue placeholder="排序" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="opt in sortOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="loading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="paginatedList.length === 0" class="flex flex-col items-center justify-center py-20">
      <p class="text-gray-500">暂无转让信息</p>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <Card
        v-for="item in paginatedList"
        :key="item.id"
        class="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer"
        @click="handleViewDetail(item.id)"
      >
        <div class="relative h-48 overflow-hidden">
          <img
            :src="item.image || 'https://placeholder.com/300x300'"
            class="w-full h-full object-cover"
            alt="转让图片"
          />
          <div class="absolute top-2 left-2 text-2xl bg-white/90 px-2 py-1 rounded">
            {{ getTypeIcon(item.type) }}
          </div>
          <Badge
            :variant="getUrgencyBadgeVariant(item.urgency)"
            class="absolute top-2 right-2 text-xs px-2 py-0.5"
          >
            {{ getUrgencyLabel(item.urgency) }}
          </Badge>
          <Badge
            v-if="item.urgency === 'very_urgent'"
            variant="destructive"
            class="absolute top-10 right-2 text-xs px-2 py-0.5 animate-pulse"
          >
            <Flame class="w-3 h-3 mr-1" />
            急售
          </Badge>
        </div>

        <CardContent class="p-4 space-y-3">
          <h3 class="font-semibold text-gray-900 truncate" :title="item.title">{{ item.title }}</h3>
          <p class="text-sm text-gray-500 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            {{ item.userName }}
          </p>

          <div class="grid grid-cols-3 gap-2 text-xs">
            <div v-if="item.breed">
              <span class="text-gray-400">品种</span>
              <p class="text-gray-700 truncate">{{ item.breed }}</p>
            </div>
            <div v-if="item.age">
              <span class="text-gray-400">年龄</span>
              <p class="text-gray-700">{{ item.age }}岁</p>
            </div>
            <div>
              <span class="text-gray-400">位置</span>
              <p class="text-gray-700 truncate">{{ item.location }}</p>
            </div>
          </div>

          <p class="text-sm text-gray-600 line-clamp-2">{{ item.reason }}</p>

          <div class="space-y-1">
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-400 line-through">原价：¥{{ item.originalPrice }}</span>
              <Badge v-if="getDiscountRate(item) > 0" variant="destructive" class="text-xs">
                省{{ getDiscountRate(item) }}%
              </Badge>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-gray-500">转让价</span>
              <span class="text-xl font-bold text-red-500">¥{{ item.transferPrice }}</span>
            </div>
          </div>

          <Button
            :disabled="item.status !== 'available'"
            class="w-full"
            @click.stop="handleViewDetail(item.id)"
          >
            {{ item.status === 'available' ? '立即联系' : '查看详情' }}
          </Button>
        </CardContent>
      </Card>
    </div>

    <div v-if="total > pageSize" class="flex justify-center items-center gap-2 mt-8">
      <Button variant="outline" :disabled="currentPage === 1" @click="currentPage--">上一页</Button>
      <span class="text-sm text-gray-600">第 {{ currentPage }} 页 / 共 {{ Math.ceil(total / pageSize) }} 页</span>
      <Button variant="outline" :disabled="currentPage >= Math.ceil(total / pageSize)" @click="currentPage++">下一页</Button>
    </div>
  </div>
</template>
