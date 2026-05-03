<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, ClipboardList } from 'lucide-vue-next'
import { getExaminations, type Examination } from '@/api/examination'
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
const examinations = ref<Examination[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')

const filteredExaminations = computed(() => {
  let result = examinations.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(exam =>
      exam.examNo.toLowerCase().includes(keyword) ||
      exam.petName.toLowerCase().includes(keyword) ||
      exam.ownerName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(exam => exam.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待检查' },
  { value: 'in_progress', label: '检查中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'warning' | 'info' | 'success' | 'destructive' | 'outline' }> = {
    pending: { text: '待检查', variant: 'warning' },
    in_progress: { text: '检查中', variant: 'info' },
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

const loadExaminations = async () => {
  loading.value = true
  try {
    examinations.value = await getExaminations()
  } catch (error) {
    toast.error('加载检查记录失败')
    console.error('加载检查记录失败:', error)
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
  router.push('/merchant/examination/new')
}

const viewDetail = (exam: Examination) => {
  router.push(`/merchant/examination/${exam.id}`)
}

const editExam = (exam: Examination) => {
  router.push(`/merchant/examination/${exam.id}/edit`)
}

onMounted(() => {
  loadExaminations()
})
</script>

<template>
  <div class="examination p-6">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">检查管理</h1>
          <p class="text-muted-foreground mt-1">管理宠物检查记录</p>
        </div>
        <Button @click="goToCreate">
          <Plus class="w-4 h-4 mr-1" />
          新建检查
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
              placeholder="搜索检查单号、宠物名、主人名"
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

      <div v-else-if="filteredExaminations.length === 0" class="text-center py-12 text-muted-foreground">
        暂无检查记录
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 px-4 text-left font-medium text-gray-500">检查单号</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">宠物信息</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主人</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">检查项目</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">检查医生</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">创建时间</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="exam in filteredExaminations" :key="exam.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3 font-mono text-xs">{{ exam.examNo }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <PawPrint class="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div class="font-medium">{{ exam.petName }}</div>
                    <div class="text-xs text-muted-foreground">{{ exam.petType }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <User class="w-4 h-4 text-muted-foreground" />
                  {{ exam.ownerName }}
                </div>
              </td>
              <td class="px-4 py-3">{{ exam.examItems }}</td>
              <td class="px-4 py-3">{{ exam.doctorName }}</td>
              <td class="px-4 py-3">
                <Badge :variant="getStatusConfig(exam.status).variant">
                  {{ getStatusConfig(exam.status).text }}
                </Badge>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-1 text-muted-foreground">
                  <Calendar class="w-4 h-4" />
                  {{ formatDate(exam.createdAt) }}
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <Button variant="ghost" size="sm" @click="viewDetail(exam)">
                    <Eye class="w-4 h-4 mr-1" />
                    查看
                  </Button>
                  <Button
                    v-if="exam.status !== 'completed' && exam.status !== 'cancelled'"
                    variant="ghost"
                    size="sm"
                    @click="editExam(exam)"
                  >
                    <ClipboardList class="w-4 h-4 mr-1" />
                    编辑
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
.examination {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
