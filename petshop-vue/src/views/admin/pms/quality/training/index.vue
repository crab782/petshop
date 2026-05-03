<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getTrainingRecords,
  getTrainingRecordDetail,
  getTrainingStatistics,
  type TrainingRecord
} from '@/api/pms/quality-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  GraduationCap,
  Users,
  CheckCircle,
  Clock,
  Calendar
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

const loading = ref(false)
const trainingList = ref<TrainingRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const typeFilter = ref('')

const dialogVisible = ref(false)
const currentTraining = ref<TrainingRecord | null>(null)

const statistics = ref({
  totalCount: 0,
  completedCount: 0,
  ongoingCount: 0,
  totalParticipants: 0,
  completionRate: 0
})

const filteredList = computed(() => {
  let result = trainingList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.trainingType === typeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
        item.trainer?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  typeFilter.value = ''
  loadTrainingRecords()
}

const handleViewDetail = async (training: TrainingRecord) => {
  try {
    const res = await getTrainingRecordDetail(training.id)
    if (res.code === 200 && res.data) {
      currentTraining.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取培训详情失败')
    console.error('Error getting training detail:', error)
  }
}

const loadTrainingRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      trainingType: typeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getTrainingRecords(params)
    if (res.code === 200 && res.data) {
      trainingList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载培训记录失败')
    console.error('Error loading training records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getTrainingStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    completed: 'default',
    ongoing: 'secondary',
    upcoming: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    ongoing: '进行中',
    upcoming: '即将开始'
  }
  return texts[status] || status
}

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    service: '服务培训',
    safety: '安全培训',
    skill: '技能培训',
    compliance: '合规培训'
  }
  return texts[type] || type
}

onMounted(() => {
  loadTrainingRecords()
})
</script>

<template>
  <div class="training-management p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务质量管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">培训管理</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <GraduationCap :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">培训总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">已完成</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.completedCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <Clock :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">进行中</div>
            <div class="text-2xl font-bold text-amber-500">{{ statistics.ongoingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Users :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">参与人数</div>
            <div class="text-2xl font-bold">{{ statistics.totalParticipants }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
            <Calendar :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">完成率</div>
            <div class="text-2xl font-bold">{{ statistics.completionRate }}%</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="search-card mb-5">
      <CardContent class="p-4">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="请输入培训标题或讲师"
                class="w-64 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">培训类型</Label>
            <Select v-model="typeFilter">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="service">服务培训</SelectItem>
                <SelectItem value="safety">安全培训</SelectItem>
                <SelectItem value="skill">技能培训</SelectItem>
                <SelectItem value="compliance">合规培训</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="upcoming">即将开始</SelectItem>
                <SelectItem value="ongoing">进行中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted/50 border-b">
              <tr>
                <th class="px-4 py-3 text-left font-medium">培训 ID</th>
                <th class="px-4 py-3 text-left font-medium">培训标题</th>
                <th class="px-4 py-3 text-left font-medium">培训类型</th>
                <th class="px-4 py-3 text-left font-medium">讲师</th>
                <th class="px-4 py-3 text-left font-medium">参与人数</th>
                <th class="px-4 py-3 text-left font-medium">培训时间</th>
                <th class="px-4 py-3 text-left font-medium">状态</th>
                <th class="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="paginatedList.length === 0">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-else v-for="item in paginatedList" :key="item.id" class="border-b hover:bg-muted/30 transition-colors">
                <td class="px-4 py-3">{{ item.id }}</td>
                <td class="px-4 py-3 font-medium">{{ item.title }}</td>
                <td class="px-4 py-3">
                  <Badge variant="outline">{{ getTypeText(item.trainingType) }}</Badge>
                </td>
                <td class="px-4 py-3">{{ item.trainer }}</td>
                <td class="px-4 py-3">{{ item.participants }}人</td>
                <td class="px-4 py-3">{{ item.trainingDate }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Button size="sm" variant="outline" @click="handleViewDetail(item)">
                    <Eye class="h-4 w-4 mr-1" />
                    详情
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between px-4 py-3 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select :model-value="String(pageSize)" @update:model-value="(v: string) => setPageSize(Number(v))">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-muted-foreground">条/页</span>
            <div class="flex gap-1">
              <Button 
                size="sm" 
                variant="outline" 
                :disabled="page <= 1"
                @click="setPage(page - 1)"
              >
                上一页
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                :disabled="page >= Math.ceil(total / pageSize)"
                @click="setPage(page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>培训详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentTraining" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">培训 ID</Label>
            <div>{{ currentTraining.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">培训标题</Label>
            <div>{{ currentTraining.title }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">培训类型</Label>
            <div>
              <Badge variant="outline">{{ getTypeText(currentTraining.trainingType) }}</Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">讲师</Label>
            <div>{{ currentTraining.trainer }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">培训时间</Label>
            <div>{{ currentTraining.trainingDate }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">培训时长</Label>
            <div>{{ currentTraining.duration }}小时</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">参与人数</Label>
            <div>{{ currentTraining.participants }}人</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentTraining.status)">
                {{ getStatusText(currentTraining.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">培训内容</Label>
            <div class="whitespace-pre-wrap">{{ currentTraining.content }}</div>
          </div>
          <div v-if="currentTraining.result" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">培训成果</Label>
            <div class="whitespace-pre-wrap">{{ currentTraining.result }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
