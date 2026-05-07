﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getQualityMonitorRecords,
  getQualityMonitorDetail,
  getQualityMonitorStatistics,
  type QualityMonitorRecord
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown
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
const monitorList = ref<QualityMonitorRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const merchantFilter = ref('')
const dateRange = ref('')

const dialogVisible = ref(false)
const currentRecord = ref<QualityMonitorRecord | null>(null)

const statistics = ref({
  totalChecks: 0,
  passCount: 0,
  warningCount: 0,
  failCount: 0,
  passRate: 0,
  avgScore: 0
})

const filteredList = computed(() => {
  let result = monitorList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (merchantFilter.value) {
    result = result.filter(item => item.merchantName?.includes(merchantFilter.value))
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
  statusFilter.value = ''
  merchantFilter.value = ''
  dateRange.value = ''
  loadMonitorRecords()
}

const handleViewDetail = async (record: QualityMonitorRecord) => {
  try {
    const res = await getQualityMonitorDetail(record.id)
    if (res.code === 200 && res.data) {
      currentRecord.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取监控详情失败')
    console.error('Error getting monitor detail:', error)
  }
}

const loadMonitorRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      merchantName: merchantFilter.value || undefined,
      dateRange: dateRange.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getQualityMonitorRecords(params)
    if (res.code === 200 && res.data) {
      monitorList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载质量监控记录失败')
    console.error('Error loading monitor records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getQualityMonitorStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pass: 'default',
    warning: 'secondary',
    fail: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pass: '合格',
    warning: '警告',
    fail: '不合格'
  }
  return texts[status] || status
}

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-500'
  if (score >= 70) return 'text-amber-500'
  return 'text-red-500'
}

const getScoreProgressColor = (score: number) => {
  if (score >= 90) return 'bg-green-500'
  if (score >= 70) return 'bg-amber-500'
  return 'bg-red-500'
}

onMounted(() => {
  loadMonitorRecords()
})
</script>

<template>
  <div class="quality-monitor p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务项目管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">服务质量监控</span>
    </nav>

    <div class="grid grid-cols-6 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <Activity :size="24" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">总检查数</div>
            <div class="text-xl font-bold">{{ statistics.totalChecks }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle :size="24" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">合格数</div>
            <div class="text-xl font-bold text-green-500">{{ statistics.passCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <AlertTriangle :size="24" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">警告数</div>
            <div class="text-xl font-bold text-amber-500">{{ statistics.warningCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
            <TrendingDown :size="24" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">不合格数</div>
            <div class="text-xl font-bold text-red-500">{{ statistics.failCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="24" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">合格率</div>
            <div class="text-xl font-bold">{{ statistics.passRate }}%</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
            <Activity :size="24" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">平均分</div>
            <div class="text-xl font-bold">{{ statistics.avgScore }}</div>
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
            <Label class="whitespace-nowrap">检查状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pass">合格</SelectItem>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="fail">不合格</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">商家名称</Label>
            <Input
              v-model="merchantFilter"
              placeholder="请输入商家名称"
              class="w-40"
            />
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
                <th class="px-4 py-3 text-left font-medium">检查 ID</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">服务名称</th>
                <th class="px-4 py-3 text-left font-medium">检查项目</th>
                <th class="px-4 py-3 text-left font-medium">检查分数</th>
                <th class="px-4 py-3 text-left font-medium">检查状态</th>
                <th class="px-4 py-3 text-left font-medium">检查时间</th>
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
                  <Badge variant="outline">{{ item.checkItem }}</Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Progress 
                      :model-value="item.score" 
                      class="w-20 h-2"
                      :class="getScoreProgressColor(item.score)"
                    />
                    <span :class="getScoreColor(item.score)" class="font-bold">{{ item.score }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.checkTime }}</td>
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
          <DialogTitle>监控详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentRecord" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查 ID</Label>
            <div>{{ currentRecord.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentRecord.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">服务名称</Label>
            <div>{{ currentRecord.serviceName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查项目</Label>
            <div>
              <Badge variant="outline">{{ currentRecord.checkItem }}</Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查分数</Label>
            <div class="flex items-center gap-2">
              <Progress 
                :model-value="currentRecord.score" 
                class="w-24 h-2"
              />
              <span :class="getScoreColor(currentRecord.score)" class="font-bold text-lg">{{ currentRecord.score }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentRecord.status)">
                {{ getStatusText(currentRecord.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查时间</Label>
            <div>{{ currentRecord.checkTime }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查人</Label>
            <div>{{ currentRecord.checkerName || '-' }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">检查结果</Label>
            <div class="whitespace-pre-wrap">{{ currentRecord.checkResult }}</div>
          </div>
          <div v-if="currentRecord.issues" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">发现问题</Label>
            <div class="whitespace-pre-wrap text-red-500">{{ currentRecord.issues }}</div>
          </div>
          <div v-if="currentRecord.suggestions" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">改进建议</Label>
            <div class="whitespace-pre-wrap text-amber-600">{{ currentRecord.suggestions }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
