<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Download, Search, RefreshCw, Edit, Cpu, CheckCircle, AlertTriangle } from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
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

interface ActionItem {
  id: number
  alertId: number
  alertTitle: string
  alertType: string
  alertLevel: string
  actionType: string
  target: string
  result: string
  operatorName: string
  actionTime: string
  notes?: string
}

interface FilterForm {
  actionType: string
  dateRange: [Date, Date] | null
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

interface Stats {
  manualCount: number
  autoCount: number
  resolvedCount: number
  escalatedCount: number
}

const loading = ref(false)
const actionList = ref<ActionItem[]>([])
const detailVisible = ref(false)
const selectedAction = ref<ActionItem | null>(null)
const chartRef = ref<HTMLElement>()
let chart: ECharts | null = null

const filterForm = reactive<FilterForm>({
  actionType: '',
  dateRange: null
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 20,
  total: 0
})

const stats = reactive<Stats>({
  manualCount: 0,
  autoCount: 0,
  resolvedCount: 0,
  escalatedCount: 0
})

const getActionTypeBadgeClass = (type: string) => {
  const classes: Record<string, string> = {
    manual: 'bg-blue-100 text-blue-700',
    auto: 'bg-green-100 text-green-700',
    ignore: 'bg-gray-100 text-gray-700',
    escalate: 'bg-yellow-100 text-yellow-700'
  }
  return classes[type] || 'bg-gray-100 text-gray-700'
}

const getActionTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    manual: '手动处理',
    auto: '自动处理',
    ignore: '忽略',
    escalate: '升级处理'
  }
  return textMap[type] || type
}

const getResultBadgeClass = (result: string) => {
  const classes: Record<string, string> = {
    success: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700',
    partial: 'bg-yellow-100 text-yellow-700',
    pending: 'bg-gray-100 text-gray-700'
  }
  return classes[result] || 'bg-gray-100 text-gray-700'
}

const getResultText = (result: string) => {
  const textMap: Record<string, string> = {
    success: '处理成功',
    failed: '处理失败',
    partial: '部分成功',
    pending: '待处理'
  }
  return textMap[result] || result
}

const getLevelBadgeClass = (level: string) => {
  const classes: Record<string, string> = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700'
  }
  return classes[level] || 'bg-gray-100 text-gray-700'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const generateMockData = (): ActionItem[] => {
  const actionTypes = ['manual', 'auto', 'ignore', 'escalate']
  const results = ['success', 'failed', 'partial', 'pending']
  const levels = ['low', 'medium', 'high', 'critical']
  const targets = ['订单系统', '支付系统', '库存系统', '用户系统', '商家系统']
  
  return Array.from({ length: pagination.pageSize }, (_, i) => {
    const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)]
    return {
      id: (pagination.page - 1) * pagination.pageSize + i + 1,
      alertId: Math.floor(Math.random() * 1000) + 1,
      alertTitle: `预警标题${Math.floor(Math.random() * 100) + 1}`,
      alertType: 'revenue',
      alertLevel: levels[Math.floor(Math.random() * levels.length)],
      actionType: actionType,
      target: targets[Math.floor(Math.random() * targets.length)],
      result: results[Math.floor(Math.random() * results.length)],
      operatorName: actionType === 'auto' ? '系统' : `管理员${Math.floor(Math.random() * 10) + 1}`,
      actionTime: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString(),
      notes: '处理备注信息'
    }
  })
}

const fetchActions = async () => {
  loading.value = true
  try {
    const mockData = generateMockData()
    actionList.value = mockData
    pagination.total = 100
    
    stats.manualCount = Math.floor(Math.random() * 50)
    stats.autoCount = Math.floor(Math.random() * 50)
    stats.resolvedCount = Math.floor(Math.random() * 80)
    stats.escalatedCount = Math.floor(Math.random() * 20)
  } catch (error) {
    toast.error('加载处理记录失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  pagination.page = 1
  fetchActions()
}

const resetFilter = () => {
  filterForm.actionType = ''
  filterForm.dateRange = null
  pagination.page = 1
  fetchActions()
}

const viewDetail = (row: ActionItem) => {
  selectedAction.value = { ...row }
  detailVisible.value = true
  
  setTimeout(() => {
    initChart()
  }, 100)
}

const initChart = () => {
  if (!chartRef.value) return
  
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  
  const option = {
    title: {
      text: '处理效果趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['成功数', '失败数'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '成功数',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 100))
      },
      {
        name: '失败数',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 20))
      }
    ]
  }
  
  chart.setOption(option)
}

const exportData = () => {
  toast.success('开始导出数据，请稍候...')
  setTimeout(() => {
    toast.success('导出成功')
  }, 1500)
}

onMounted(() => {
  fetchActions()
})
</script>

<template>
  <div class="p-6">
    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="flex justify-between items-center">
          <h2 class="text-2xl font-bold text-gray-900">预警处理记录</h2>
          <Button @click="exportData">
            <Download class="w-4 h-4 mr-2" />
            导出数据
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-1">
            <label class="text-sm text-gray-500">处理类型</label>
            <Select v-model="filterForm.actionType">
              <SelectTrigger class="w-40">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">手动处理</SelectItem>
                <SelectItem value="auto">自动处理</SelectItem>
                <SelectItem value="ignore">忽略</SelectItem>
                <SelectItem value="escalate">升级处理</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2 items-end">
            <div class="space-y-1">
              <label class="text-sm text-gray-500">开始日期</label>
              <Input type="date" class="w-40" />
            </div>
            <span class="text-gray-500 pb-2">至</span>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">结束日期</label>
              <Input type="date" class="w-40" />
            </div>
          </div>
          <Button @click="handleFilter">
            <Search class="w-4 h-4 mr-2" />
            查询
          </Button>
          <Button variant="outline" @click="resetFilter">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
              <Edit class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">手动处理</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.manualCount }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-400 to-teal-500">
              <Cpu class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">自动处理</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.autoCount }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-400 to-cyan-500">
              <CheckCircle class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">已解决</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.resolvedCount }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-pink-400 to-red-500">
              <AlertTriangle class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">升级处理</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.escalatedCount }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">预警标题</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-28">处理类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">处理对象</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-28">处理结果</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-28">操作人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">处理时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-24">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in actionList" :key="index" class="border-b last:border-0 hover:bg-gray-50">
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.alertTitle }}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getActionTypeBadgeClass(row.actionType)">
                    {{ getActionTypeText(row.actionType) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.target }}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getResultBadgeClass(row.result)">
                    {{ getResultText(row.result) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.operatorName }}</td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ formatTime(row.actionTime) }}</td>
                <td class="py-3 px-4">
                  <Button variant="ghost" size="sm" @click="viewDetail(row)">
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
            <Select v-model="pagination.pageSize" @update:model-value="fetchActions">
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
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchActions()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page * pagination.pageSize >= pagination.total" @click="pagination.page++; fetchActions()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>处理详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedAction" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-gray-500">预警 ID</label>
              <div class="text-sm font-medium">{{ selectedAction.alertId }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">处理 ID</label>
              <div class="text-sm font-medium">{{ selectedAction.id }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-gray-500">预警标题</label>
              <div class="text-sm font-medium">{{ selectedAction.alertTitle }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">预警类型</label>
              <div class="text-sm font-medium">{{ selectedAction.alertType }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">预警级别</label>
              <div>
                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getLevelBadgeClass(selectedAction.alertLevel)">
                  {{ getLevelText(selectedAction.alertLevel) }}
                </span>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">处理类型</label>
              <div>
                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getActionTypeBadgeClass(selectedAction.actionType)">
                  {{ getActionTypeText(selectedAction.actionType) }}
                </span>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">处理对象</label>
              <div class="text-sm font-medium">{{ selectedAction.target }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">处理结果</label>
              <div>
                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getResultBadgeClass(selectedAction.result)">
                  {{ getResultText(selectedAction.result) }}
                </span>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">操作人</label>
              <div class="text-sm font-medium">{{ selectedAction.operatorName }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">处理时间</label>
              <div class="text-sm font-medium">{{ formatTime(selectedAction.actionTime) }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-gray-500">备注</label>
              <div class="text-sm font-medium">{{ selectedAction.notes || '-' }}</div>
            </div>
          </div>
          <div ref="chartRef" class="w-full h-[300px]"></div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
