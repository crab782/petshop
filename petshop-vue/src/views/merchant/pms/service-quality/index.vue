<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Eye } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { getServiceRecords } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

interface QualityCheckItem {
  id: number
  recordId: number
  recordNo: string
  serviceName: string
  technicianName: string
  checkDate: string
  checkType: string
  totalScore: number
  passStatus: number
  inspectorId: number
  issuesFound?: string
}

const qualityChecks = ref<QualityCheckItem[]>([])
const loading = ref(false)
const addDialogVisible = ref(false)
const currentRecordId = ref<number | null>(null)
const searchKeyword = ref('')
const checkType = ref('all')
const passStatus = ref('all')
const dateRange = ref<[string, string] | null>(null)
const page = ref(1)
const pageSize = ref(10)

const checkTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'routine', label: '常规检查' },
  { value: 'spot', label: '抽查' },
  { value: 'complaint', label: '投诉检查' }
]

const passStatusOptions = [
  { value: 'all', label: '全部' },
  { value: '1', label: '通过' },
  { value: '2', label: '不通过' },
  { value: '3', label: '待复查' }
]

const filteredChecks = computed(() => {
  let result = qualityChecks.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.recordNo?.toLowerCase().includes(keyword) ||
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.technicianName?.toLowerCase().includes(keyword)
    )
  }

  if (checkType.value !== 'all') {
    result = result.filter(item => item.checkType === checkType.value)
  }

  if (passStatus.value !== 'all') {
    result = result.filter(item => item.passStatus.toString() === passStatus.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => {
      const checkDate = dayjs(item.checkDate)
      return checkDate.isAfter(dayjs(start).subtract(1, 'day')) && checkDate.isBefore(dayjs(end).add(1, 'day'))
    })
  }

  return result
})

const paginatedChecks = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredChecks.value.slice(start, end)
})

const totalCount = computed(() => filteredChecks.value.length)

const stats = computed(() => {
  const total = qualityChecks.value.length
  const passed = qualityChecks.value.filter(c => c.passStatus === 1).length
  const failed = qualityChecks.value.filter(c => c.passStatus === 2).length
  const pending = qualityChecks.value.filter(c => c.passStatus === 3).length
  const avgScore = total > 0
    ? qualityChecks.value.reduce((sum, c) => sum + c.totalScore, 0) / total
    : 0

  return {
    total,
    passed,
    failed,
    pending,
    avgScore: avgScore.toFixed(1),
    passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : '0'
  }
})

const scoreDistribution = computed(() => {
  const excellent = qualityChecks.value.filter(c => c.totalScore >= 90).length
  const good = qualityChecks.value.filter(c => c.totalScore >= 80 && c.totalScore < 90).length
  const average = qualityChecks.value.filter(c => c.totalScore >= 70 && c.totalScore < 80).length
  const poor = qualityChecks.value.filter(c => c.totalScore >= 60 && c.totalScore < 70).length
  const fail = qualityChecks.value.filter(c => c.totalScore < 60).length

  return [
    { label: '优秀 (90+)', value: excellent, color: 'bg-green-500' },
    { label: '良好 (80-89)', value: good, color: 'bg-blue-500' },
    { label: '中等 (70-79)', value: average, color: 'bg-yellow-500' },
    { label: '及格 (60-69)', value: poor, color: 'bg-orange-500' },
    { label: '不及格 (<60)', value: fail, color: 'bg-gray-500' }
  ]
})

const getStatusVariant = (passStatus: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<number, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    1: 'default',
    2: 'destructive',
    3: 'outline'
  }
  return map[passStatus] || 'secondary'
}

const getStatusText = (passStatus: number) => {
  const map: Record<number, string> = {
    1: '通过',
    2: '不通过',
    3: '待复查'
  }
  return map[passStatus] || '未知'
}

const getCheckTypeText = (type: string) => {
  const map: Record<string, string> = {
    routine: '常规检查',
    spot: '抽查',
    complaint: '投诉检查'
  }
  return map[type] || type
}

const fetchQualityChecks = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      qualityChecks.value = res.list
        .filter((r: any) => r.qualityScore)
        .map((r: any) => ({
          id: r.id,
          recordId: r.id,
          recordNo: r.recordNo || '-',
          serviceName: r.serviceItemName || '-',
          technicianName: r.technicianName || '-',
          checkDate: r.createdAt,
          checkType: 'routine',
          totalScore: r.qualityScore || 0,
          passStatus: r.qualityScore >= 80 ? 1 : r.qualityScore >= 60 ? 3 : 2,
          inspectorId: 1
        }))
    } else {
      qualityChecks.value = []
    }
  } catch (error) {
    toast.error('获取质量检查数据失败')
    qualityChecks.value = []
  } finally {
    loading.value = false
  }
}

const handleAddCheck = () => {
  currentRecordId.value = null
  addDialogVisible.value = true
}

const handleViewDetail = (row: QualityCheckItem) => {
  toast.info('详情功能开发中...')
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
}

const resetFilters = () => {
  searchKeyword.value = ''
  checkType.value = 'all'
  passStatus.value = 'all'
  dateRange.value = null
  page.value = 1
}

onMounted(() => {
  fetchQualityChecks()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold">{{ stats.total }}</div>
            <div class="text-sm text-gray-500 mt-1">总检查数</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">{{ stats.passed }}</div>
            <div class="text-sm text-gray-500 mt-1">通过数</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-red-600">{{ stats.failed }}</div>
            <div class="text-sm text-gray-500 mt-1">不通过数</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-yellow-600">{{ stats.pending }}</div>
            <div class="text-sm text-gray-500 mt-1">待复查</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">{{ stats.passRate }}%</div>
            <div class="text-sm text-gray-500 mt-1">通过率</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-orange-600">{{ stats.avgScore }}</div>
            <div class="text-sm text-gray-500 mt-1">平均分</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>质量评分分布</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div v-for="(item, index) in scoreDistribution" :key="index">
              <div class="flex justify-between text-sm mb-1">
                <span>{{ item.label }}</span>
                <span>{{ item.value }}个</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div :class="['h-2 rounded-full transition-all', item.color]" :style="{ width: `${qualityChecks.length > 0 ? (item.value / qualityChecks.length * 100) : 0}%` }"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>质量趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div class="flex justify-between items-center py-4 border-b">
              <div class="text-sm text-gray-500">本周检查数</div>
              <div>
                <div class="text-2xl font-bold">{{ stats.total }}</div>
                <div class="text-sm text-green-600">↑ 12%</div>
              </div>
            </div>
            <div class="flex justify-between items-center py-4 border-b">
              <div class="text-sm text-gray-500">平均评分</div>
              <div>
                <div class="text-2xl font-bold">{{ stats.avgScore }}</div>
                <div class="text-sm text-green-600">↑ 0.5</div>
              </div>
            </div>
            <div class="flex justify-between items-center py-4">
              <div class="text-sm text-gray-500">通过率</div>
              <div>
                <div class="text-2xl font-bold">{{ stats.passRate }}%</div>
                <div class="text-sm text-green-600">↑ 3.2%</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle>质量检查列表</CardTitle>
          <div class="flex items-center gap-2">
            <Button @click="handleAddCheck">
              <Plus class="w-4 h-4 mr-2" />
              添加检查
            </Button>
            <Button variant="outline" @click="fetchQualityChecks">
              <RefreshCw class="w-4 h-4 mr-2" />
              刷新
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-3 mb-6">
          <Input v-model="searchKeyword" placeholder="搜索记录编号/服务名称/技师" class="w-48" @keyup.enter="page = 1" />
          <Select v-model="checkType" @update:model-value="page = 1">
            <SelectTrigger class="w-32">
              <SelectValue placeholder="检查类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in checkTypeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="passStatus" @update:model-value="page = 1">
            <SelectTrigger class="w-32">
              <SelectValue placeholder="检查结果" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in passStatusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <div class="flex items-center gap-2">
            <Input v-model="dateRange && dateRange[0]" type="date" class="w-32" placeholder="开始日期" />
            <span class="text-gray-500">至</span>
            <Input v-model="dateRange && dateRange[1]" type="date" class="w-32" placeholder="结束日期" />
          </div>
          <Button variant="outline" @click="resetFilters">重置</Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-28">记录编号</TableHead>
                <TableHead class="w-36">服务名称</TableHead>
                <TableHead class="w-24">技师</TableHead>
                <TableHead class="w-24">检查