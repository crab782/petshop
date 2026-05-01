<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Lightbulb,
  MessageSquare,
  Search,
  RefreshCw,
  Download,
  Check,
  X,
  Star,
  TrendingUp,
  Clock,
  User
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Recommendation } from '@/api/bi/recommendations'
import { getRecommendations, updateRecommendationStatus, exportRecommendations } from '@/api/bi/recommendations'

const router = useRouter()

interface RecommendationFormData {
  type?: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
  category?: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
  priority?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
  keyword?: string
  page: number
  pageSize: number
}

const recommendations = ref<Recommendation[]>([])
const loading = ref(false)
const total = ref(0)
const searchForm = reactive<RecommendationFormData>({
  page: 1,
  pageSize: 10
})

const categoryOptions = [
  { value: 'pricing', label: '定价优化' },
  { value: 'inventory', label: '库存管理' },
  { value: 'marketing', label: '营销策略' },
  { value: 'service', label: '服务质量' },
  { value: 'product', label: '产品优化' },
  { value: 'customer', label: '客户管理' }
]

const typeOptions = [
  { value: 'revenue', label: '营收增长' },
  { value: 'cost', label: '成本优化' },
  { value: 'efficiency', label: '效率提升' },
  { value: 'quality', label: '质量改进' },
  { value: 'growth', label: '业务增长' },
  { value: 'retention', label: '客户留存' }
]

const priorityOptions = [
  { value: 'critical', label: '紧急', variant: 'destructive' },
  { value: 'high', label: '高', variant: 'warning' },
  { value: 'medium', label: '中', variant: 'secondary' },
  { value: 'low', label: '低', variant: 'outline' }
]

const statusOptions = [
  { value: 'new', label: '未读', variant: 'default' },
  { value: 'reviewing', label: '审阅中', variant: 'warning' },
  { value: 'accepted', label: '已采纳', variant: 'success' },
  { value: 'rejected', label: '已拒绝', variant: 'secondary' },
  { value: 'implemented', label: '已执行', variant: 'success' }
]

const loadingChart = ref(false)
const showRejectDialog = ref(false)
const rejectReason = ref('')
const currentRejectItem = ref<Recommendation | null>(null)
const showConfirmDialog = ref(false)
const currentConfirmItem = ref<Recommendation | null>(null)

const getPriorityVariant = (priority: string) => {
  const option = priorityOptions.find(opt => opt.value === priority)
  return option?.variant || 'secondary'
}

const getStatusVariant = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.variant || 'secondary'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getCategoryLabel = (category: string) => {
  const option = categoryOptions.find(opt => opt.value === category)
  return option?.label || category
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const loadRecommendations = async () => {
  loading.value = true
  try {
    const params: any = {
      page: searchForm.page,
      pageSize: searchForm.pageSize
    }
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.priority) params.priority = searchForm.priority
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getRecommendations(params)
    recommendations.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('加载推荐列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  loadRecommendations()
}

const handleReset = () => {
  searchForm.type = undefined
  searchForm.category = undefined
  searchForm.priority = undefined
  searchForm.status = undefined
  searchForm.keyword = undefined
  searchForm.page = 1
  loadRecommendations()
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  loadRecommendations()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  loadRecommendations()
}

const handleViewDetail = (id: number) => {
  router.push(`/admin/bi/recommendations/${id}`)
}

const handleApply = (recommendation: Recommendation) => {
  currentConfirmItem.value = recommendation
  showConfirmDialog.value = true
}

const confirmApply = async () => {
  if (!currentConfirmItem.value) return
  try {
    await updateRecommendationStatus(currentConfirmItem.value.id, 'accepted')
    showConfirmDialog.value = false
    currentConfirmItem.value = null
    loadRecommendations()
  } catch (error) {
    console.error('操作失败')
  }
}

const handleReject = (recommendation: Recommendation) => {
  currentRejectItem.value = recommendation
  rejectReason.value = ''
  showRejectDialog.value = true
}

const confirmReject = async () => {
  if (!currentRejectItem.value) return
  try {
    await updateRecommendationStatus(currentRejectItem.value.id, 'rejected', rejectReason.value)
    showRejectDialog.value = false
    currentRejectItem.value = null
    rejectReason.value = ''
    loadRecommendations()
  } catch (error) {
    console.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    loadingChart.value = true
    const params: any = {
      format: 'excel'
    }
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.category) params.category = searchForm.category

    const res = await exportRecommendations(params)
    console.log(`导出成功，文件将在 ${res.fileName} 中下载`)
    window.open(res.downloadUrl)
  } catch (error) {
    console.error('导出失败')
  } finally {
    loadingChart.value = false
  }
}

const handleCategoryFilter = (category: string) => {
  if (searchForm.category === category) {
    searchForm.category = undefined
  } else {
    searchForm.category = category as any
  }
  searchForm.page = 1
  loadRecommendations()
}

const totalPages = Math.ceil(total.value / searchForm.pageSize)

onMounted(() => {
  loadRecommendations()
})
</script>

<template>
  <div class="bi-recommendations space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <Lightbulb class="w-6 h-6" />
        决策支持 - 智能建议
      </h2>
      <Button @click="handleExport" :disabled="loadingChart">
        <Download class="w-4 h-4 mr-2" />
        导出列表
      </Button>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>类型筛选</Label>
            <Select v-model="searchForm.type" @update:model-value="handleSearch">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>分类筛选</Label>
            <Select v-model="searchForm.category" @update:model-value="handleSearch">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>优先级</Label>
            <Select v-model="searchForm.priority" @update:model-value="handleSearch">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部优先级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in priorityOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status" @update:model-value="handleSearch">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>关键字</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchForm.keyword"
                placeholder="搜索建议标题或描述"
                class="w-[200px] pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="bg-gray-50 rounded-lg p-4">
      <span class="font-semibold text-gray-600 mr-3">快速分类筛选：</span>
      <div class="inline-flex flex-wrap gap-2">
        <Badge
          v-for="cat in categoryOptions"
          :key="cat.value"
          :variant="searchForm.category === cat.value ? 'default' : 'secondary'"
          class="cursor-pointer hover:opacity-80 transition-opacity"
          @click="handleCategoryFilter(cat.value)"
        >
          {{ cat.label }}
        </Badge>
      </div>
    </div>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>智能建议列表</CardTitle>
          <Badge variant="secondary">共 {{ total }} 条建议</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center items-center py-12">
          <RefreshCw class="w-6 h-6 animate-spin text-gray-400" />
        </div>
        <div v-else-if="recommendations.length === 0" class="text-center py-12 text-gray-500">
          暂无智能建议
        </div>
        <div v-else class="space-y-4">
          <div
            v-for="item in recommendations"
            :key="item.id"
            class="border border-gray-200 rounded-lg p-5 bg-white hover:shadow-lg hover:border-green-400 transition-all cursor-pointer -translate-y-0.5 hover:-translate-y-1"
            @click="handleViewDetail(item.id)"
          >
            <div class="flex justify-between items-start mb-3">
              <div class="flex items-center gap-2 flex-1">
                <Star
                  v-if="item.priority === 'critical' || item.priority === 'high'"
                  class="w-5 h-5"
                  :class="item.priority === 'critical' ? 'text-red-500' : 'text-orange-500'"
                />
                <span class="text-base font-bold text-gray-900">{{ item.title }}</span>
              </div>
              <div class="flex gap-2 flex-wrap">
                <Badge :variant="getPriorityVariant(item.priority)">
                  {{ priorityOptions.find(p => p.value === item.priority)?.label }}
                </Badge>
                <Badge :variant="getStatusVariant(item.status)">
                  {{ getStatusLabel(item.status) }}
                </Badge>
                <Badge variant="outline">
                  {{ getCategoryLabel(item.category) }}
                </Badge>
              </div>
            </div>

            <p class="text-gray-600 text-sm leading-relaxed mb-4">{{ item.description }}</p>

            <div class="flex gap-6 flex-wrap mb-3 text-gray-500 text-sm">
              <div class="flex items-center gap-2">
                <Clock class="w-4 h-4" />
                <span>创建时间：{{ new Date(item.createdAt).toLocaleDateString() }}</span>
              </div>
              <div v-if="item.confidence" class="flex items-center gap-2">
                <TrendingUp class="w-4 h-4" />
                <span>置信度：{{ (item.confidence * 100).toFixed(1) }}%</span>
              </div>
              <div v-if="item.assignedToName" class="flex items-center gap-2">
                <User class="w-4 h-4" />
                <span>负责人：{{ item.assignedToName }}</span>
              </div>
            </div>

            <div v-if="item.expectedImpact && item.expectedImpact.length > 0" class="mb-4">
              <span class="font-semibold text-gray-600 mr-2">预期影响：</span>
              <Badge
                v-for="(impact, index) in item.expectedImpact.slice(0, 3)"
                :key="index"
                variant="outline"
                class="mr-2 mb-2"
              >
                {{ impact.metric }}: {{ impact.value }}{{ impact.unit }}
              </Badge>
            </div>

            <div class="flex gap-2 justify-end border-t pt-3" @click.stop>
              <Button size="sm" @click="handleViewDetail(item.id)">
                查看详情
              </Button>
              <Button
                v-if="item.status === 'new' || item.status === 'reviewing'"
                size="sm"
                variant="default"
                class="bg-green-600 hover:bg-green-700"
                @click="handleApply(item)"
              >
                <Check class="w-4 h-4 mr-1" />
                采纳
              </Button>
              <Button
                v-if="item.status === 'new' || item.status === 'reviewing'"
                size="sm"
                variant="destructive"
                @click="handleReject(item)"
              >
                <X class="w-4 h-4 mr-1" />
                拒绝
              </Button>
            </div>
          </div>
        </div>

        <div v-if="recommendations.length > 0" class="flex justify-end items-center gap-4 mt-6">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="searchForm.page === 1"
              @click="handlePageChange(searchForm.page - 1)"
            >
              上一页
            </Button>
            <span class="flex items-center text-sm">
              {{ searchForm.page }} / {{ totalPages || 1 }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="searchForm.page >= totalPages"
              @click="handlePageChange(searchForm.page + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="showConfirmDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>采纳建议</DialogTitle>
          <DialogDescription>
            确定要采纳该建议吗？采纳后将状态标记为"已采纳"。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showConfirmDialog = false">取消</Button>
          <Button @click="confirmApply">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showRejectDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>拒绝建议</DialogTitle>
          <DialogDescription>
            请输入拒绝原因（可选）
          </DialogDescription>
        </DialogHeader>
        <Input v-model="rejectReason" placeholder="请输入拒绝原因" />
        <DialogFooter>
          <Button variant="outline" @click="showRejectDialog = false">取消</Button>
          <Button variant="destructive" @click="confirmReject">确定拒绝</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
