<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getProjectMonitors,
  getProjectMonitorDetail,
  getProjectMonitorSummary,
  type ProjectMonitor
} from '@/api/pms/project-control'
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
  Server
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
const monitorList = ref<ProjectMonitor[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const healthFilter = ref('')

const dialogVisible = ref(false)
const currentMonitor = ref<ProjectMonitor | null>(null)

const summary = ref({
  totalProjects: 0,
  healthyCount: 0,
  warningCount: 0,
  criticalCount: 0,
  avgUptime: 0
})

const filteredList = computed(() => {
  let result = monitorList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (healthFilter.value) {
    result = result.filter(item => item.health === healthFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.projectName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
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
  healthFilter.value = ''
  loadMonitors()
}

const handleViewDetail = async (monitor: ProjectMonitor) => {
  try {
    const res = await getProjectMonitorDetail(monitor.id)
    if (res.code === 200 && res.data) {
      currentMonitor.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取监控详情失败')
    console.error('Error getting monitor detail:', error)
  }
}

const loadMonitors = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      health: healthFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getProjectMonitors(params)
    if (res.code === 200 && res.data) {
      monitorList.value = res.data
      setTotal(res.data.length)
    }

    loadSummary()
  } catch (error) {
    toast.error('加载项目监控失败')
    console.error('Error loading monitors:', error)
  } finally {
    loading.value = false
  }
}

const loadSummary = async () => {
  try {
    const res = await getProjectMonitorSummary({})
    if (res.code === 200 && res.data) {
      summary.value = res.data
    }
  } catch (error) {
    console.error('Error loading summary:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    inactive: 'secondary',
    maintenance: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '运行中',
    inactive: '已停止',
    maintenance: '维护中'
  }
  return texts[status] || status
}

const getHealthBadgeVariant = (health: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    healthy: 'default',
    warning: 'secondary',
    critical: 'destructive'
  }
  return variants[health] || 'outline'
}

const getHealthText = (health: string) => {
  const texts: Record<string, string> = {
    healthy: '健康',
    warning: '警告',
    critical: '严重'
  }
  return texts[health] || health
}

const getUptimeColor = (uptime: number) => {
  if (uptime >= 99) return 'text-green-500'
  if (uptime >= 95) return 'text-amber-500'
  return 'text-red-500'
}

onMounted(() => {
  loadMonitors()
})
</script>

<template>
  <div class="project-monitor p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>项目管理</span>
      <span>/</span>
      <span class="text-foreground font-medium">项目监控</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <Server :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">监控项目</div>
            <div class="text-2xl font-bold">{{ summary.totalProjects }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">健康</div>
            <div class="text-2xl font-bold text-green-500">{{ summary.healthyCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <AlertTriangle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">警告</div>
            <div class="text-2xl font-bold text-amber-500">{{ summary.warningCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
            <Activity :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">严重</div>
            <div class="text-2xl font-bold text-red-500">{{ summary.criticalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">平均可用率</div>
            <div class="text-2xl font-bold">{{ summary.avgUptime }}%</div>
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
                placeholder="请输入项目或商家名称"
                class="w-64 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">运行状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="active">运行中</SelectItem>
                <SelectItem value="inactive">已停止</SelectItem>
                <SelectItem value="maintenance">维护中</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">健康状态</Label>
            <Select v-model="healthFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="healthy">健康</SelectItem>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="critical">严重</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">监控 ID</th>
                <th class="px-4 py-3 text-left font-medium">项目名称</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">运行状态</th>
                <th class="px-4 py-3 text-left font-medium">健康状态</th>
                <th class="px-4 py-3 text-left font-medium">可用率</th>
                <th class="px-4 py-3 text-left font-medium">响应时间</th>
                <th class="px-4 py-3 text-left font-medium">最后检查</th>
                <th class="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="paginatedList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-else v-for="item in paginatedList" :key="item.id" class="border-b hover:bg-muted/30 transition-colors">
                <td class="px-4 py-3">{{ item.id }}</td>
                <td class="px-4 py-3 font-medium">{{ item.projectName }}</td>
                <td class="px-4 py-3">{{ item.merchantName }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getHealthBadgeVariant(item.health)">
                    {{ getHealthText(item.health) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Progress :model-value="item.uptime" class="w-16 h-2" />
                    <span :class="getUptimeColor(item.uptime)" class="text-sm font-bold">{{ item.uptime }}%</span>
                  </div>
                </td>
                <td class="px-4 py-3">{{ item.responseTime }}ms</td>
                <td class="px-4 py-3">{{ item.lastCheckTime }}</td>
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
        <div v-if="currentMonitor" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">监控 ID</Label>
            <div>{{ currentMonitor.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">项目名称</Label>
            <div>{{ currentMonitor.projectName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentMonitor.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">运行状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentMonitor.status)">
                {{ getStatusText(currentMonitor.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">健康状态</Label>
            <div>
              <Badge :variant="getHealthBadgeVariant(currentMonitor.health)">
                {{ getHealthText(currentMonitor.health) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">可用率</Label>
            <div class="flex items-center gap-2">
              <Progress :model-value="currentMonitor.uptime" class="w-24 h-2" />
              <span :class="getUptimeColor(currentMonitor.uptime)" class="font-bold">{{ currentMonitor.uptime }}%</span>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">响应时间</Label>
            <div>{{ currentMonitor.responseTime }}ms</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">最后检查</Label>
            <div>{{ currentMonitor.lastCheckTime }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">监控地址</Label>
            <div>{{ currentMonitor.monitorUrl }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">检查间隔</Label>
            <div>{{ currentMonitor.checkInterval }}秒</div>
          </div>
          <div v-if="currentMonitor.metrics" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">性能指标</Label>
            <div class="grid grid-cols-2 gap-2">
              <div v-for="(value, key) in currentMonitor.metrics" :key="key" class="flex justify-between">
                <span>{{ key }}:</span>
                <span class="font-medium">{{ value }}</span>
              </div>
            </div>
          </div>
          <div v-if="currentMonitor.alerts && currentMonitor.alerts.length > 0" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">告警记录</Label>
            <div class="space-y-2">
              <div v-for="alert in currentMonitor.alerts" :key="alert.id" class="p-2 bg-muted/50 rounded text-sm">
                <div class="flex justify-between">
                  <span>{{ alert.message }}</span>
                  <span class="text-muted-foreground">{{ alert.time }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
