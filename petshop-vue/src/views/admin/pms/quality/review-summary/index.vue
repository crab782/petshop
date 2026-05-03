<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getReviewSummaries,
  getReviewSummaryDetail,
  getReviewSummaryStatistics,
  type ReviewSummary
} from '@/api/pms/quality-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  MessageSquare,
  Star,
  TrendingUp,
  TrendingDown,
  ThumbsUp,
  ThumbsDown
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
const summaryList = ref<ReviewSummary[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const sentimentFilter = ref('')
const ratingFilter = ref('')

const dialogVisible = ref(false)
const currentSummary = ref<ReviewSummary | null>(null)

const statistics = ref({
  totalCount: 0,
  avgRating: 0,
  positiveCount: 0,
  negativeCount: 0,
  responseRate: 0
})

const filteredList = computed(() => {
  let result = summaryList.value

  if (sentimentFilter.value) {
    result = result.filter(item => item.sentiment === sentimentFilter.value)
  }

  if (ratingFilter.value) {
    result = result.filter(item => item.rating === Number(ratingFilter.value))
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query)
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
  sentimentFilter.value = ''
  ratingFilter.value = ''
  loadSummaries()
}

const handleViewDetail = async (summary: ReviewSummary) => {
  try {
    const res = await getReviewSummaryDetail(summary.id)
    if (res.code === 200 && res.data) {
      currentSummary.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取评价汇总详情失败')
    console.error('Error getting summary detail:', error)
  }
}

const loadSummaries = async () => {
  loading.value = true
  try {
    const params: any = {
      sentiment: sentimentFilter.value || undefined,
      rating: ratingFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getReviewSummaries(params)
    if (res.code === 200 && res.data) {
      summaryList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载评价汇总失败')
    console.error('Error loading summaries:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getReviewSummaryStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getSentimentBadgeVariant = (sentiment: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    positive: 'default',
    neutral: 'secondary',
    negative: 'destructive'
  }
  return variants[sentiment] || 'outline'
}

const getSentimentText = (sentiment: string) => {
  const texts: Record<string, string> = {
    positive: '正面',
    neutral: '中性',
    negative: '负面'
  }
  return texts[sentiment] || sentiment
}

const getSentimentIcon = (sentiment: string) => {
  const icons: Record<string, any> = {
    positive: ThumbsUp,
    neutral: Minus,
    negative: ThumbsDown
  }
  return icons[sentiment] || Minus
}

const getRatingColor = (rating: number) => {
  if (rating >= 4) return 'text-green-500'
  if (rating >= 3) return 'text-amber-500'
  return 'text-red-500'
}

import { Minus } from 'lucide-vue-next'

onMounted(() => {
  loadSummaries()
})
</script>

<template>
  <div class="review-summary p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务质量管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">评价汇总</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <MessageSquare :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">评价总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Star :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">平均评分</div>
            <div class="text-2xl font-bold">{{ statistics.avgRating }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <ThumbsUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">正面评价</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.positiveCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
            <ThumbsDown :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">负面评价</div>
            <div class="text-2xl font-bold text-red-500">{{ statistics.negativeCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">回复率</div>
            <div class="text-2xl font-bold">{{ statistics.responseRate }}%</div>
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
                placeholder="请输入商家或服务名称"
                class="w-64 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">情感倾向</Label>
            <Select v-model="sentimentFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="positive">正面</SelectItem>
                <SelectItem value="neutral">中性</SelectItem>
                <SelectItem value="negative">负面</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">评分</Label>
            <Select v-model="ratingFilter">
              <SelectTrigger class="w-24">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="5">5星</SelectItem>
                <SelectItem value="4">4星</SelectItem>
                <SelectItem value="3">3星</SelectItem>
                <SelectItem value="2">2星</SelectItem>
                <SelectItem value="1">1星</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">汇总 ID</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">服务名称</th>
                <th class="px-4 py-3 text-left font-medium">评分</th>
                <th class="px-4 py-3 text-left font-medium">情感倾向</th>
                <th class="px-4 py-3 text-left font-medium">评价数量</th>
                <th class="px-4 py-3 text-left font-medium">汇总时间</th>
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
                <td class="px-4 py-3">{{ item.merchantName }}</td>
                <td class="px-4 py-3">{{ item.serviceName }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-1">
                    <Star :size="16" class="text-amber-400 fill-amber-400" />
                    <span :class="getRatingColor(item.rating)" class="font-bold">{{ item.rating }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getSentimentBadgeVariant(item.sentiment)">
                    <component :is="getSentimentIcon(item.sentiment)" :size="14" class="mr-1" />
                    {{ getSentimentText(item.sentiment) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.reviewCount }}条</td>
                <td class="px-4 py-3">{{ item.summaryTime }}</td>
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
          <DialogTitle>评价汇总详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentSummary" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">汇总 ID</Label>
            <div>{{ currentSummary.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentSummary.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">服务名称</Label>
            <div>{{ currentSummary.serviceName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">评分</Label>
            <div class="flex items-center gap-1">
              <Star :size="16" class="text-amber-400 fill-amber-400" />
              <span :class="getRatingColor(currentSummary.rating)" class="font-bold text-lg">{{ currentSummary.rating }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">情感倾向</Label>
            <div>
              <Badge :variant="getSentimentBadgeVariant(currentSummary.sentiment)">
                <component :is="getSentimentIcon(currentSummary.sentiment)" :size="14" class="mr-1" />
                {{ getSentimentText(currentSummary.sentiment) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">评价数量</Label>
            <div>{{ currentSummary.reviewCount }}条</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">汇总时间</Label>
            <div>{{ currentSummary.summaryTime }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">回复状态</Label>
            <div>{{ currentSummary.responded ? '已回复' : '未回复' }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">评价摘要</Label>
            <div class="whitespace-pre-wrap">{{ currentSummary.summary }}</div>
          </div>
          <div v-if="currentSummary.keywords" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">关键词</Label>
            <div class="flex flex-wrap gap-2">
              <Badge v-for="keyword in currentSummary.keywords" :key="keyword" variant="outline">
                {{ keyword }}
              </Badge>
            </div>
          </div>
          <div v-if="currentSummary.response" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">商家回复</Label>
            <div class="whitespace-pre-wrap">{{ currentSummary.response }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
