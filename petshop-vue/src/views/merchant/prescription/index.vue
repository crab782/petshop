<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, FileText, Printer } from 'lucide-vue-next'
import { getPrescriptions, type Prescription } from '@/api/prescription'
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
const prescriptions = ref<Prescription[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredPrescriptions = computed(() => {
  let result = prescriptions.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(presc =>
      presc.prescriptionNo.toLowerCase().includes(keyword) ||
      presc.petName.toLowerCase().includes(keyword) ||
      presc.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(presc => presc.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待取药' },
  { value: 'dispensed', label: '已取药' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待取药', variant: 'warning' },
    dispensed: { text: '已取药', variant: 'success' },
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

const loadPrescriptions = async () => {
  loading.value = true
  try {
    prescriptions.value = await getPrescriptions()
  } catch (error) {
    toast.error('加载处方列表失败')
    console.error('加载处方列表失败:', error)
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

const goToCreate = () => {
  router.push('/merchant/prescription/new')
}

const viewDetail = (presc: Prescription) => {
  router.push(`/merchant/prescription/${presc.id}`)
}

const printPrescription = (presc: Prescription) => {
  toast.success('打印功能开发中')
}

onMounted(() => {
  loadPrescriptions()
})
</script>

<template>
  <div class="prescription p-6">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">处方管理</h1>
          <p class="text-muted-foreground mt-1">管理宠物处方记录</p>
        </div>
        <Button @click="goToCreate">
          <Plus class="w-4 h-4 mr-1" />
          开具处方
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
              placeholder="搜索处方号、宠物名、主人名"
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

      <div v-else-if="filteredPrescriptions.length === 0" class="text-center py-12 text-muted-foreground">
        暂无处方记录
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 px-4 text-left font-medium text-gray-500">处方号</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">宠物信息</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主人</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">诊断</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">药品数量</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">金额</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">开方医生</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="presc in filteredPrescriptions" :key="presc.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3 font-mono text-xs">{{ presc.prescriptionNo }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <PawPrint class="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div class="font-medium">{{ presc.petName }}</div>
                    <div class="text-xs text-muted-foreground">{{ presc.petType }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <User class="w-4 h-4 text-muted-foreground" />
                  {{ presc.ownerName }}
                </div>
              </td>
              <td class="px-4 py-3 max-w-[150px] truncate">{{ presc.diagnosis }}</td>
              <td class="px-4 py-3">{{ presc.itemCount }}种</td>
              <td class="px-4 py-3 font-medium">{{ formatMoney(presc.totalAmount) }}</td>
              <td class="px-4 py-3">{{ presc.doctorName }}</td>
              <td class="px-4 py-3">
                <Badge :variant="getStatusConfig(presc.status).variant">
                  {{ getStatusConfig(presc.status).text }}
                </Badge>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <Button variant="ghost" size="sm" @click="viewDetail(presc)">
                    <Eye class="w-4 h-4 mr-1" />
                    查看
                  </Button>
                  <Button variant="ghost" size="sm" @click="printPrescription(presc)">
                    <Printer class="w-4 h-4 mr-1" />
                    打印
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.prescription {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
