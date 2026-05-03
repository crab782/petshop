<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getScoreRecords,
  getScoreRecordDetail,
  getScoreStatistics,
  type ScoreRecord
} from '@/api/pms/quality-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  Star,
  TrendingUp,
  TrendingDown,
  Minus,
  Award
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
const scoreList = ref<ScoreRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const levelFilter = ref('')
const trendFilter = ref('')

const dialogVisible = ref(false)
const currentScore = ref<ScoreRecord | null>(null)

const statistics = ref({
  totalCount: 0,
  avgScore: 0,
  excellentCount: 0,
  passRate: 0,
  improvedCount: 0
})

const filteredList = computed(() => {
  let result = scoreList.value

  if (levelFilter.value) {
    result = result.filter(item => item.level === levelFilter.value)
  }

  if (trendFilter.value) {
    result = result.filter(item => item.trend === trendFilter.value)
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
  levelFilter.value = ''
  trendFilter.value = ''
  loadScoreRecords()
}

const handleViewDetail = async (score: ScoreRecord) => {
  try {
    const res = await getScoreRecordDetail(score.id)
    if (res.code === 200 && res.data) {
      currentScore.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取评分详情失败')
    console.error('Error getting score detail:', error)
  }
}

const loadScoreRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      level: levelFilter.value || undefined,
      trend: trendFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getScoreRecords(params)
    if (res.code === 200 && res.data) {
      scoreList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载评分记录失败')
    console.error('Error loading score records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getScoreStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getLevelBadgeVariant = (level: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    excellent: 'default',
    good: 'secondary',
    qualified: 'outline',
    unqualified: 'destructive'
  }
  return variants[level] || 'outline'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    excellent: '优秀',
    good: '良好',
    qualified: '合格',
    unqualified: '不合格'
  }
  return texts[level] || level
}

const getTrendIcon = (trend: string) => {
  const icons: Record<string, any> = {
    up: TrendingUp,
    down: TrendingDown,
    stable: Minus
  }
  return icons[trend] || Minus
}

const getTrendColor = (trend: string) => {
  const colors: Record<string, string> = {
    up: 'text-green-500',
    down: 'text-red-500',
    stable: 'text-gray-500'
  }
  return colors[trend] || 'text-gray-500'
}

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-500'
  if (score >= 70) return 'text-amber-500'
  return 'text-red-500'
}

onMounted(() => {
  loadScoreRecords()
})
</script>

<template>
  <div class="score-management p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务质量管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">评分管理</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <Star :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">评分总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Award :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">平均分</div>
            <div class="text-2xl font-bold">{{ statistics.avgScore }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <Star :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">优秀数</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.excellentCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">合格率</div>
            <div class="text-2xl font-bold">{{ statistics.passRate }}%</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">提升数</div>
            <div class="text-2xl font-bold">{{ statistics.improvedCount }}</div>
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
            <Label class="whitespace-nowrap">评级</Label>
            <Select v-model="levelFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="excellent">优秀</SelectItem>
                <SelectItem value="good">良好</SelectItem>
                <SelectItem value="qualified">合格</SelectItem>
                <SelectItem value="unqualified">不合格</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">趋势</Label>
            <Select v-model="trendFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="up">上升</SelectItem>
                <SelectItem value="down">下降</SelectItem>
                <SelectItem value="stable">持平</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">评分 ID</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">服务名称</th>
                <th class="px-4 py-3 text-left font-medium">综合评分</th>
                <th class="px-4 py-3 text-left font-medium">评级</th>
                <th class="px-4 py-3 text-left font-medium">趋势</th>
                <th class="px-4 py-3 text-left font-medium">评分时间</th>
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
                  <div class="flex items-center gap-2">
                    <Progress :model-value="item.score" class="w-20 h-2" />
                    <span :class="getScoreColor(item.score)" class="font-bold">{{ item.score }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getLevelBadgeVariant(item.level)">
                    {{ getLevelText(item.level) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-1">
                    <component :is="getTrendIcon(item.trend)" :size="16" :class="getTrendColor(item.trend)" />
                  </div>
                </td>
                <td class="px-4 py-3">{{ item.scoreTime }}</td>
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
          <DialogTitle>评分详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentScore" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">评分 ID</Label>
            <div>{{ currentScore.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentScore.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">服务名称</Label>
            <div>{{ currentScore.serviceName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">综合评分</Label>
            <div class="flex items-center gap-2">
              <Progress :model-value="currentScore.score" class="w-24 h-2" />
              <span :class="getScoreColor(currentScore.score)" class="font-bold text-lg">{{ currentScore.score }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">评级</Label>
            <div>
              <Badge :variant="getLevelBadgeVariant(currentScore.level)">
                {{ getLevelText(currentScore.level) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">趋势</Label>
            <div class="flex items-center gap-1">
              <component :is="getTrendIcon(currentScore.trend)" :size="16" :class="getTrendColor(currentScore.trend)" />
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">评分时间</Label>
            <div>{{ currentScore.scoreTime }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">评分人</Label>
            <div>{{ currentScore.scorerName || '-' }}</div>
          </div>
          <div v-if="currentScore.dimensions" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">维度评分</Label>
            <div class="grid grid-cols-2 gap-2">
              <div v-for="(value, key) in currentScore.dimensions" :key="key" class="flex justify-between">
                <span>{{ key }}:</span>
                <span :class="getScoreColor(value)">{{ value }}</span>
              </div>
            </div>
          </div>
          <div v-if="currentScore.comment" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">评语</Label>
            <div class="whitespace-pre-wrap">{{ currentScore.comment }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
