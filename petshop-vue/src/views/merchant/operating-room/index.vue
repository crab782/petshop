<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, Clock, Scissors } from 'lucide-vue-next'
import { getSurgeries, type Surgery } from '@/api/surgery'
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
const surgeries = ref<Surgery[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredSurgeries = computed(() => {
  let result = surgeries.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(surgery =>
      surgery.surgeryNo.toLowerCase().includes(keyword) ||
      surgery.petName.toLowerCase().includes(keyword) ||
      surgery.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(surgery => surgery.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'scheduled', label: '已排期' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    scheduled: { text: '已排期', variant: 'warning' },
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

const loadSurgeries = async () => {
  loading.value = true
  try {
    surgeries.value = await getSurgeries()
  } catch (error) {
    toast.error('加载手术列表失败')
    console.error('加载手术列表失败:', error)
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

const goToSchedule = () => {
  router.push('/merchant/operating-room/schedule')
}

const viewDetail = (surgery: Surgery) => {
  router.push(`/merchant/operating-room/${surgery.id}`)
}

onMounted(() => {
  loadSurgeries()
})
</script>

<template>
  <div class="operating-room p-6">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">手术室管理</h1>
          <p class="text-muted-foreground mt-1">管理手术排期和记录</p>
        </div>
        <Button @click="goToSchedule">
          <Plus class="w-4 h-4 mr-1" />
          手术排期
        </Button>
      </div>
    </div>

    <div class="p-4 rounded-lg border bg-card mb-6">
      <div class="flex flex-wrap gap-4 items-end">
        <div class="flex-1 min-w-[200px]">
          <label class="text-sm font-medium mb-2 block">搜索</label>
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              v-model="searchKeyword"
              placeholder="搜索手术号、宠物名、主人名"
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

      <div v-else-if="filteredSurgeries.length === 0" class="text-center py-12 text-muted-foreground">
        暂无手术记录
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 px-4 text-left font-medium text-gray-500">手术号</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">宠物信息</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主人</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">手术名称</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主刀医生</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">手术室</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">计划时间</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="surgery in filteredSurgeries" :key="surgery.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3 font-mono text-xs">{{ surgery.surgeryNo }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <PawPrint class="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div class="font-medium">{{ surgery.petName }}</div>
                    <div class="text-xs text-muted-foreground">{{ surgery.petType }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <User class="w-4 h-4 text-muted-foreground" />
                  {{ surgery.ownerName }}
                </div>
              </td>
              <td class="px-4 py-3">{{ surgery.surgeryName }}</td>
              <td class="px-4 py-3">{{ surgery.surgeonName }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-1">
                  <Scissors class="w-4 h-4 text-muted-foreground" />
                  {{ surgery.roomName }}
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-1 text-muted-foreground">
                  <Clock class="w-4 h-4" />
                  {{ formatDate(surgery.scheduledTime) }}
                </div>
              </td>
              <td class="px-4 py-3">
                <Badge :variant="getStatusConfig(surgery.status).variant">
                  {{ getStatusConfig(surgery.status).text }}
                </Badge>
              </td>
              <td class="px-4 py-3">
                <Button variant="ghost" size="sm" @click="viewDetail(surgery)">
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
.operating-room {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
