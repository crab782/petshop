<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { toast } from 'sonner'
import { Download, RefreshCw, FileText } from 'lucide-vue-next'
import type { AlertHistory } from '@/api/bi/alerts'
import { getAlertStatistics, exportAlerts } from '@/api/bi/alerts'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const loading = ref(false)
const historyList = ref<AlertHistory[]>([])
const detailVisible = ref(false)
const currentAlert = ref<Partial<AlertHistory>>({})

const searchForm = reactive({
  alertId: '',
  level: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const statistics = ref({
  totalAlerts: 0,
  activeAlerts: 0,
  acknowledgedAlerts: 0,
  resolvedAlerts: 0,
  avgAcknowledgementTime: 0,
  avgResolutionTime: 0,
  byLevel: [] as any[],
  byType: [] as any[],
  byCategory: [] as any[],
  byStatus: [] as any[],
  byDay: [] as any[],
  topAlerts: [] as any[]
})

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const loadHistory = async () => {
  loading.value = true
  try {
    const res = await getAlertStatistics({
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    })
    statistics.value = res
    historyList.value = []
    pagination.total = 0
    renderChart()
  } catch (error) {
    toast.error('加载告警历史失败')
  } finally {
    loading.value = false
  }
}

const renderChart = () => {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '告警趋势统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['触发', '确认', '解决'],
      top: '30px'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: statistics.value.byDay?.map(item => item.date) || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '触发',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.triggered) || [],
        itemStyle: {
          color: '#ef4444'
        }
      },
      {
        name: '确认',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.acknowledged) || [],
        itemStyle: {
          color: '#f59e0b'
        }
      },
      {
        name: '解决',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.resolved) || [],
        itemStyle: {
          color: '#22c55e'
        }
      }
    ]
  }

  chartInstance.setOption(option)
}

const handleExport = async () => {
  try {
    const res = await exportAlerts({
      level: searchForm.level || undefined,
      status: searchForm.status || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      format: 'excel'
    })
    
    if (res.downloadUrl) {
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      link.click()
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const handleViewDetail = (row: AlertHistory) => {
  currentAlert.value = row
  detailVisible.value = true
}

const getLevelBadgeClass = (level: string) => {
  const classes: Record<string, string> = {
    critical: 'bg-red-500 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-gray-500 text-white'
  }
  return classes[level] || 'bg-gray-500 text-white'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    critical: '严重',
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[level] || level
}

const getActionBadgeClass = (action: string) => {
  const classes: Record<string, string> = {
    triggered: 'bg-red-100 text-red-700',
    acknowledged: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    suppressed: 'bg-gray-100 text-gray-700',
    escalated: 'bg-red-100 text-red-700'
  }
  return classes[action] || 'bg-gray-100 text-gray-700'
}

const getActionText = (action: string) => {
  const texts: Record<string, string> = {
    triggered: '触发',
    acknowledged: '确认',
    resolved: '解决',
    suppressed: '抑制',
    escalated: '升级'
  }
  return texts[action] || action
}

const handleReset = () => {
  Object.assign(searchForm, {
    alertId: '',
    level: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  loadHistory()
}

const handleResize = () => {
  chartInstance?.resize()
}

onMounted(() => {
  loadHistory()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div class="p-6">
    <h2 class="text-2xl font-bold text-gray-900 mb-6">告警日志</h2>

    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-1">总告警数</div>
            <div class="text-2xl font-bold text-gray-900">{{ statistics.totalAlerts }}</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-1">活跃告警</div>
            <div class="text-2xl font-bold text-red-600">{{ statistics.activeAlerts }}</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-1">已确认</div>
            <div class="text-2xl font-bold text-yellow-600">{{ statistics.acknowledgedAlerts }}</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-1">已解决</div>
            <div class="text-2xl font-bold text-green-600">{{ statistics.resolvedAlerts }}</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-1">平均确认时间 (分钟)</div>
            <div class="text-2xl font-bold text-gray-900">{{ statistics.avgAcknowledgementTime.toFixed(2) }}</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-1">平均解决时间 (分钟)</div>
            <div class="text-2xl font-bold text-gray-900">{{ statistics.avgResolutionTime.toFixed(2) }}</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="mb-6">
      <CardContent class="pt-6">
        <div ref="chartRef" class="w-full h-[400px]"></div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-start mb-4 flex-wrap gap-4">
          <div class="flex flex-wrap gap-3 items-end">
            <div class="space-y-1">
              <label class="text-sm text-gray-500">告警 ID</label>
              <Input v-model="searchForm.alertId" placeholder="请输入告警 ID" class="w-40" />
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">级别</label>
              <Select v-model="searchForm.level">
                <SelectTrigger class="w-32">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">严重</SelectItem>
                  <SelectItem value="high">高</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="low">低</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">处理状态</label>
              <Select v-model="searchForm.status">
                <SelectTrigger class="w-32">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unhandled">未处理</SelectItem>
                  <SelectItem value="handled">已处理</SelectItem>
                  <SelectItem value="ignored">已忽略</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="flex gap-2 items-end">
              <div class="space-y-1">
                <label class="text-sm text-gray-500">开始日期</label>
                <Input type="date" v-model="searchForm.startDate" class="w-40" />
              </div>
              <span class="text-gray-500 pb-2">至</span>
              <div class="space-y-1">
                <label class="text-sm text-gray-500">结束日期</label>
                <Input type="date" v-model="searchForm.endDate" class="w-40" />
              </div>
            </div>
            <Button @click="loadHistory">查询</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
          <div class="flex gap-2">
            <Button variant="outline" @click="handleExport">
              <Download class="w-4 h-4 mr-2" />
              导出
            </Button>
            <Button variant="outline" @click="loadHistory">
              <RefreshCw class="w-4 h-4 mr-2" />
              刷新
            </Button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">日志 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">告警标题</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">级别</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-24">操作</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">操作人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">备注</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">操作时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-24">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in historyList" :key="index" class="border-b last:border-0 hover:bg-gray-50">
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.alertTitle }}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getLevelBadgeClass(row.level)">
                    {{ getLevelText(row.level) }}
                  </span>
                </td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getActionBadgeClass(row.action)">
                    {{ getActionText(row.action) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.performedByName }}</td>
                <td class="py-3 px-4 text-sm text-gray-500 truncate max-w-xs">{{ row.notes }}</td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ row.createdAt }}</td>
                <td class="py-3 px-4">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                    <FileText class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-gray-500">共 {{ pagination.total }} 条</span>
          <div class="flex gap-2 items-center">
            <Select v-model="pagination.pageSize" @update:model-value="loadHistory">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-gray-500">条/页</span>
            <div class="flex gap-1">
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; loadHistory()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page * pagination.pageSize >= pagination.total" @click="pagination.page++; loadHistory()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>告警日志详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-gray-500">日志 ID</label>
            <div class="text-sm font-medium">{{ currentAlert.id }}</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">告警 ID</label>
            <div class="text-sm font-medium">{{ currentAlert.alertId }}</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">告警标题</label>
            <div class="text-sm font-medium">{{ currentAlert.alertTitle }}</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">告警类型</label>
            <div class="text-sm font-medium">{{ currentAlert.alertType }}</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">级别</label>
            <div>
              <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getLevelBadgeClass(currentAlert.level || '')">
                {{ getLevelText(currentAlert.level || '') }}
              </span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">操作</label>
            <div>
              <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getActionBadgeClass(currentAlert.action || '')">
                {{ getActionText(currentAlert.action || '') }}
              </span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">操作人</label>
            <div class="text-sm font-medium">{{ currentAlert.performedByName }}</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">操作时间</label>
            <div class="text-sm font-medium">{{ currentAlert.createdAt }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-gray-500">备注</label>
            <div class="text-sm font-medium">{{ currentAlert.notes || '-' }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
