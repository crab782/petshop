﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  Search, RefreshCw,
  Plus,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Calendar
} from 'lucide-vue-next'
import { getServiceExceptions, reportServiceException, handleServiceException } from '@/api/pms/serviceRecord'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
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
  DialogFooter,
} from '@/components/ui/dialog'

interface ExceptionItem {
  id: number
  recordId?: number
  exceptionType: string
  description: string
  severityLevel: string
  reporterId: number
  reportTime: string
  handlerId?: number
  handlePlan?: string
  handleProcess?: string
  handleResult?: string
  status: string
}

const exceptions = ref<ExceptionItem[]>([])
const loading = ref(false)
const reportDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentException = ref<ExceptionItem | null>(null)

const reportForm = ref({
  exceptionType: '',
  description: '',
  severityLevel: 'medium',
  recordId: undefined as number | undefined
})

const handleForm = ref({
  handlePlan: '',
  handleProcess: '',
  handleResult: '',
  status: 'resolved'
})

const searchKeyword = ref('')
const filterType = ref('all')
const filterSeverity = ref('all')
const filterStatus = ref('all')
const dateStart = ref('')
const dateEnd = ref('')

const page = ref(1)
const pageSize = ref(10)

const exceptionTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'service_quality', label: '服务质量' },
  { value: 'customer_complaint', label: '客户投诉' },
  { value: 'staff_operation', label: '员工操作' },
  { value: 'equipment', label: '设备故障' },
  { value: 'other', label: '其他' }
]

const severityLevelOptions = [
  { value: 'all', label: '全部' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'critical', label: '严重' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'processing', label: '处理中' },
  { value: 'resolved', label: '已解决' },
  { value: 'closed', label: '已关闭' }
]

const filteredExceptions = computed(() => {
  let result = exceptions.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.description.toLowerCase().includes(keyword) ||
      item.exceptionType.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value !== 'all') {
    result = result.filter(item => item.exceptionType === filterType.value)
  }

  if (filterSeverity.value !== 'all') {
    result = result.filter(item => item.severityLevel === filterSeverity.value)
  }

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (dateStart.value) {
    result = result.filter(item => new Date(item.reportTime) >= new Date(dateStart.value))
  }
  if (dateEnd.value) {
    result = result.filter(item => new Date(item.reportTime) <= new Date(dateEnd.value + 'T23:59:59'))
  }

  return result
})

const paginatedExceptions = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredExceptions.value.slice(start, end)
})

const totalCount = computed(() => filteredExceptions.value.length)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

const stats = computed(() => {
  const total = exceptions.value.length
  const pending = exceptions.value.filter(e => e.status === 'pending').length
  const processing = exceptions.value.filter(e => e.status === 'processing').length
  const resolved = exceptions.value.filter(e => e.status === 'resolved').length
  const critical = exceptions.value.filter(e => e.severityLevel === 'critical').length

  return {
    total,
    pending,
    processing,
    resolved,
    critical,
    resolutionRate: total > 0 ? ((resolved / total) * 100).toFixed(1) : '0'
  }
})

const severityDistribution = computed(() => {
  const low = exceptions.value.filter(e => e.severityLevel === 'low').length
  const medium = exceptions.value.filter(e => e.severityLevel === 'medium').length
  const high = exceptions.value.filter(e => e.severityLevel === 'high').length
  const critical = exceptions.value.filter(e => e.severityLevel === 'critical').length

  return [
    { label: '低', value: low, color: 'text-gray-500' },
    { label: '中', value: medium, color: 'text-yellow-500' },
    { label: '高', value: high, color: 'text-red-500' },
    { label: '严重', value: critical, color: 'text-purple-500' }
  ]
})

const getSeverityClass = (severity: string) => {
  const map: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
    critical: 'bg-purple-100 text-purple-800'
  }
  return map[severity] || ''
}

const getSeverityLabel = (severity: string) => {
  const map: Record<string, string> = { low: '低', medium: '中', high: '高', critical: '严重' }
  return map[severity] || '未知'
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800'
  }
  return map[status] || ''
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = { pending: '待处理', processing: '处理中', resolved: '已解决', closed: '已关闭' }
  return map[status] || '未知'
}

const getExceptionTypeName = (type: string) => {
  const map: Record<string, string> = {
    service_quality: '服务质量',
    customer_complaint: '客户投诉',
    staff_operation: '员工操作',
    equipment: '设备故障',
    other: '其他'
  }
  return map[type] || type
}

const fetchExceptions = async () => {
  loading.value = true
  try {
    const res = await getServiceExceptions({
      page: 0,
      size: 1000,
      sortBy: 'reportTime',
      sortDir: 'desc'
    })

    if (res && res.list) {
      exceptions.value = res.list.map((item: any) => ({
        id: item.id,
        recordId: item.recordId,
        exceptionType: item.exceptionType || 'other',
        description: item.description || '',
        severityLevel: item.severityLevel || 'medium',
        reporterId: item.reporterId || 0,
        reportTime: item.reportTime,
        handlerId: item.handlerId,
        handlePlan: item.handlePlan,
        handleProcess: item.handleProcess,
        handleResult: item.handleResult,
        status: item.status || 'pending'
      }))
    } else {
      exceptions.value = []
    }
  } catch (error) {
    console.error('获取服务异常数据失败:', error)
    toast.error('获取服务异常数据失败，请稍后重试')
    exceptions.value = []
  } finally {
    loading.value = false
  }
}

const handleReport = () => {
  reportForm.value = {
    exceptionType: '',
    description: '',
    severityLevel: 'medium',
    recordId: undefined
  }
  reportDialogVisible.value = true
}

const submitReport = async () => {
  if (!reportForm.value.exceptionType) {
    toast.warning('请选择异常类型')
    return
  }
  if (!reportForm.value.description) {
    toast.warning('请填写异常描述')
    return
  }

  try {
    await reportServiceException(reportForm.value)
    toast.success('异常上报成功')
    reportDialogVisible.value = false
    fetchExceptions()
  } catch (error) {
    console.error('上报异常失败:', error)
    toast.error('上报异常失败，请稍后重试')
  }
}

const handleProcess = (row: ExceptionItem) => {
  currentException.value = row
  handleForm.value = {
    handlePlan: row.handlePlan || '',
    handleProcess: row.handleProcess || '',
    handleResult: row.handleResult || '',
    status: row.status || 'processing'
  }
  handleDialogVisible.value = true
}

const submitHandle = async () => {
  if (!currentException.value) return
  if (!handleForm.value.handlePlan) {
    toast.warning('请填写处理方案')
    return
  }

  try {
    await handleServiceException(currentException.value.id, handleForm.value)
    toast.success('异常处理成功')
    handleDialogVisible.value = false
    fetchExceptions()
  } catch (error) {
    console.error('处理异常失败:', error)
    toast.error('处理异常失败，请稍后重试')
  }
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
  filterType.value = 'all'
  filterSeverity.value = 'all'
  filterStatus.value = 'all'
  dateStart.value = ''
  dateEnd.value = ''
  page.value = 1
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchExceptions()
})
</script>

<template>
  <div class="service-exceptions p-6">
    <!-- Stats -->
    <Card class="mb-5">
      <CardContent class="pt-6">
        <div class="grid grid-cols-6 gap-4">
          <div class="text-center p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-gray-500 mb-1">
              <AlertTriangle class="h-4 w-4" />
              <span class="text-sm">异常总数</span>
            </div>
            <div class="text-2xl font-semibold text-gray-900">{{ stats.total }}</div>
          </div>
          <div class="text-center p-3 bg-yellow-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-yellow-600 mb-1">
              <AlertTriangle class="h-4 w-4" />
              <span class="text-sm">待处理</span>
            </div>
            <div class="text-2xl font-semibold text-yellow-600">{{ stats.pending }}</div>
          </div>
          <div class="text-center p-3 bg-blue-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-blue-600 mb-1">
              <TrendingUp class="h-4 w-4" />
              <span class="text-sm">处理中</span>
            </div>
            <div class="text-2xl font-semibold text-blue-600">{{ stats.processing }}</div>
          </div>
          <div class="text-center p-3 bg-green-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-green-600 mb-1">
              <CheckCircle2 class="h-4 w-4" />
              <span class="text-sm">已解决</span>
            </div>
            <div class="text-2xl font-semibold text-green-600">{{ stats.resolved }}</div>
          </div>
          <div class="text-center p-3 bg-red-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-red-600 mb-1">
              <XCircle class="h-4 w-4" />
              <span class="text-sm">严重异常</span>
            </div>
            <div class="text-2xl font-semibold text-red-600">{{ stats.critical }}</div>
          </div>
          <div class="text-center p-3 bg-purple-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-purple-600 mb-1">
              <TrendingUp class="h-4 w-4" />
              <span class="text-sm">解决率</span>
            </div>
            <div class="text-2xl font-semibold text-purple-600">{{ stats.resolutionRate }}%</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Severity Distribution -->
    <Card class="mb-5">
      <CardContent class="pt-6">
        <h3 class="text-sm font-medium text-gray-700 mb-4">异常严重程度分布</h3>
        <div class="flex justify-around">
          <div v-for="(item, index) in severityDistribution" :key="index" class="text-center">
            <div :class="['text-base font-semibold mb-2', item.color]">{{ item.label }}</div>
            <div class="text-3xl font-bold text-gray-900">{{ item.value }}</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Exceptions Table -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-5">
          <h2 class="text-xl font-semibold text-gray-900">服务异常管理</h2>
          <div class="flex gap-2">
            <Button variant="outline" class="bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200" @click="handleReport">
              <Plus class="h-4 w-4 mr-1" />
              上报异常
            </Button>
            <Button variant="outline" @click="fetchExceptions">
              <RefreshCw class="h-4 w-4 mr-1" />
              刷新
            </Button>
          </div>
        </div>

        <!-- Filters -->
        <div class="flex flex-wrap gap-3 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">搜索</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="searchKeyword"
                placeholder="搜索异常描述/类型"
                class="pl-9 w-[200px]"
                @keyup.enter="page = 1"
              />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">异常类型</label>
            <Select v-model="filterType">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="异常类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionTypeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">严重程度</label>
            <Select v-model="filterSeverity">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="严重程度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in severityLevelOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">处理状态</label>
            <Select v-model="filterStatus">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="处理状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">日期范围</label>
            <div class="flex items-center gap-2">
              <input type="date" v-model="dateStart" class="px-2 py-1.5 border border-gray-300 rounded-md text-sm" />
              <span class="text-gray-400">-</span>
              <input type="date" v-model="dateEnd" class="px-2 py-1.5 border border-gray-300 rounded-md text-sm" />
            </div>
          </div>
          <Button variant="outline" @click="resetFilters">重置</Button>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <!-- Empty -->
        <div v-else-if="exceptions.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertTriangle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无服务异常数据</p>
        </div>

        <!-- Table -->
        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[80px]">异常ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]">异常类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">异常描述</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]">严重程度</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[160px]">上报时间</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]">处理状态</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]">处理人ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[150px]">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedExceptions" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.id }}</td>
                <td class="py-3 px-4">
                  <Badge variant="secondary">{{ getExceptionTypeName(row.exceptionType) }}</Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700 max-w-[250px] truncate">{{ row.description }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge :class="getSeverityClass(row.severityLevel)">
                    {{ getSeverityLabel(row.severityLevel) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.reportTime) }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-center text-gray-700">{{ row.handlerId || '-' }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button v-if="row.status === 'pending' || row.status === 'processing'" variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleProcess(row)">
                      处理
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-gray-500" @click="toast.info('详情功能开发中...')">
                      详情
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalCount > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ totalCount }} 条</span>
            <span>每页</span>
            <Select :model-value="pageSize.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="handlePageChange(1)">
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="handlePageChange(page - 1)">
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">{{ page }} / {{ totalPages }}</span>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="handlePageChange(page + 1)">
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="handlePageChange(totalPages)">
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Report Dialog -->
    <Dialog v-model:open="reportDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>上报服务异常</DialogTitle>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">异常类型 <span class="text-red-500">*</span></label>
            <Select v-model="reportForm.exceptionType">
              <SelectTrigger>
                <SelectValue placeholder="请选择异常类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionTypeOptions.filter(o => o.value !== 'all')" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">关联记录</label>
            <Input v-model="reportForm.recordId" type="number" placeholder="请输入关联服务记录 ID（选填）" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">严重程度 <span class="text-red-500">*</span></label>
            <div class="flex gap-4">
              <label v-for="opt in [{v:'low',l:'低'},{v:'medium',l:'中'},{v:'high',l:'高'},{v:'critical',l:'严重'}]" :key="opt.v" class="flex items-center gap-2 cursor-pointer">
                <input type="radio" :value="opt.v" v-model="reportForm.severityLevel" />
                <span class="text-sm">{{ opt.l }}</span>
              </label>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">异常描述 <span class="text-red-500">*</span></label>
            <textarea v-model="reportForm.description" rows="4" placeholder="请详细描述异常情况" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="reportDialogVisible = false">取消</Button>
          <Button class="bg-amber-500 hover:bg-amber-600" @click="submitReport">提交上报</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Handle Dialog -->
    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>处理服务异常</DialogTitle>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="grid grid-cols-3 gap-4 text-sm bg-gray-50 p-4 rounded-lg">
            <div><strong class="text-gray-500">异常类型</strong><p>{{ currentException ? getExceptionTypeName(currentException.exceptionType) : '-' }}</p></div>
            <div><strong class="text-gray-500">异常描述</strong><p>{{ currentException?.description || '-' }}</p></div>
            <div><strong class="text-gray-500">严重程度</strong><p v-if="currentException"><Badge :class="getSeverityClass(currentException.severityLevel)">{{ getSeverityLabel(currentException.severityLevel) }}</Badge></p></div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">处理方案 <span class="text-red-500">*</span></label>
            <textarea v-model="handleForm.handlePlan" rows="3" placeholder="请输入处理方案" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">处理过程</label>
            <textarea v-model="handleForm.handleProcess" rows="3" placeholder="请输入处理过程" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">处理结果</label>
            <textarea v-model="handleForm.handleResult" rows="3" placeholder="请输入处理结果" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">处理状态 <span class="text-red-500">*</span></label>
            <div class="flex gap-4">
              <label v-for="opt in [{v:'processing',l:'处理中'},{v:'resolved',l:'已解决'},{v:'closed',l:'已关闭'}]" :key="opt.v" class="flex items-center gap-2 cursor-pointer">
                <input type="radio" :value="opt.v" v-model="handleForm.status" />
                <span class="text-sm">{{ opt.l }}</span>
              </label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button class="bg-primary" @click="submitHandle">提交处理</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
