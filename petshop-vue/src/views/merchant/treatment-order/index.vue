<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Eye, RefreshCw, Calendar, User, PawPrint } from 'lucide-vue-next'
import { getTreatmentOrders, type TreatmentOrder } from '@/api/treatment'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const router = useRouter()

const loading = ref(false)
const orders = ref<TreatmentOrder[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredOrders = computed(() => {
  let result = orders.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(order =>
      order.orderNo.toLowerCase().includes(keyword) ||
      order.petName.toLowerCase().includes(keyword) ||
      order.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(order => order.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待处理', variant: 'warning' },
    in_progress: { text: '进行中', variant: 'info' },
    completed: { text: '已完成', variant: 'success' },
    cancelled: { text: '已取消', variant: 'destructive' }
  }
  return configs[status] || { text: status, variant: 'outline' }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatMoney = (amount: number) => {
  return '¥' + amount.toFixed(2)
}

const loadOrders = async () => {
  loading.value = true
  try {
    orders.value = await getTreatmentOrders()
  } catch (error) {
    toast.error('加载诊疗订单失败')
    console.error('加载诊疗订单失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // Search is handled by computed property
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = 'all'
}

const viewDetail = (order: TreatmentOrder) => {
  router.push(`/merchant/treatment-order/${order.id}`)
}

onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="treatment-order p-6">
    <div class="page-header mb-6">
      <h1 class="text-2xl font-semibold">诊疗订单</h1>
      <p class="text-muted-foreground mt-1">管理所有诊疗订单</p>
    </div>

    <div class="p-4 rounded-lg border bg-card mb-6">
      <div class="flex flex-wrap gap-4 items-end">
        <div class="flex-1 min-w-[200px]">
          <label class="text-sm font-medium mb-2 block">搜索</label>
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              v-model="searchKeyword"
              placeholder="搜索订单号、宠物名、主人名"
              class="pl-9"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>
        <div class="w-[160px]">
          <label class="text-sm font-medium mb-2 block">状态筛选</label>
          <Select v-model="statusFilter">
            <SelectTrigger>
              <SelectValue placeholder="选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" @click="handleReset">
          <RefreshCw class="w-4 h-4 mr-1" />
          重置
        </Button>
      </div>
    </div>

    <div class="p-4 rounded-lg border bg-card">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>

      <div v-else-if="filteredOrders.length === 0" class="text-center py-12 text-muted-foreground">
        暂无诊疗订单
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 px-4 text-left font-medium text-gray-500">订单号</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">宠物信息</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主人</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">诊疗项目</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">金额</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">创建时间</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in filteredOrders" :key="order.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3 font-mono text-xs">{{ order.orderNo }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <PawPrint class="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div class="font-medium">{{ order.petName }}</div>
                    <div class="text-xs text-muted-foreground">{{ order.petType }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <User class="w-4 h-4 text-muted-foreground" />
                  {{ order.ownerName }}
                </div>
              </td>
              <td class="px-4 py-3">{{ order.treatmentItems }}</td>
              <td class="px-4 py-3 font-medium">{{ formatMoney(order.amount) }}</td>
              <td class="px-4 py-3">
                <Badge :variant="getStatusConfig(order.status).variant">
                  {{ getStatusConfig(order.status).text }}
                </Badge>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-1 text-muted-foreground">
                  <Calendar class="w-4 h-4" />
                  {{ formatDate(order.createdAt) }}
                </div>
              </td>
              <td class="px-4 py-3">
                <Button variant="ghost" size="sm" @click="viewDetail(order)">
                  <Eye class="w-4 h-4 mr-1" />
                  查看
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.treatment-order {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
