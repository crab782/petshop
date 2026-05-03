<template>
  <div class="exception-container p-6">
    <!-- 统计概览 -->
    <div class="stats-cards grid grid-cols-4 gap-5 mb-5">
      <div class="stat-card bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-5">
        <div class="stat-content flex items-center justify-between">
          <div class="stat-icon w-15 h-15 rounded-full flex items-center justify-center text-2xl text-white bg-gradient-to-br from-indigo-500 to-purple-600">
            <FileText class="w-7 h-7" />
          </div>
          <div class="stat-info text-right">
            <div class="stat-value text-2xl font-bold text-gray-800 leading-none">{{ stats.totalExceptions }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">异常总数</div>
          </div>
        </div>
      </div>
      <div class="stat-card bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-5">
        <div class="stat-content flex items-center justify-between">
          <div class="stat-icon w-15 h-15 rounded-full flex items-center justify-center text-2xl text-white bg-gradient-to-br from-pink-400 to-red-500">
            <Bell class="w-7 h-7" />
          </div>
          <div class="stat-info text-right">
            <div class="stat-value text-2xl font-bold text-gray-800 leading-none">{{ stats.pendingExceptions }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">待处理</div>
          </div>
        </div>
      </div>
      <div class="stat-card bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-5">
        <div class="stat-content flex items-center justify-between">
          <div class="stat-icon w-15 h-15 rounded-full flex items-center justify-center text-2xl text-white bg-gradient-to-br from-cyan-400 to-cyan-500">
            <Clock class="w-7 h-7" />
          </div>
          <div class="stat-info text-right">
            <div class="stat-value text-2xl font-bold text-gray-800 leading-none">{{ stats.processingExceptions }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">处理中</div>
          </div>
        </div>
      </div>
      <div class="stat-card bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-5">
        <div class="stat-content flex items-center justify-between">
          <div class="stat-icon w-15 h-15 rounded-full flex items-center justify-center text-2xl text-white bg-gradient-to-br from-green-400 to-emerald-500">
            <CircleCheck class="w-7 h-7" />
          </div>
          <div class="stat-info text-right">
            <div class="stat-value text-2xl font-bold text-gray-800 leading-none">{{ stats.resolvedExceptions }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">已解决</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 异常统计图表 -->
    <div class="charts-section grid grid-cols-2 gap-5 mb-5">
      <div class="bg-white rounded-lg shadow-md p-5">
        <div class="card-header flex justify-between items-center font-bold mb-4">
          <span>异常类型分布</span>
        </div>
        <div ref="typeChart" class="chart-container h-75 w-full"></div>
      </div>
      <div class="bg-white rounded-lg shadow-md p-5">
        <div class="card-header flex justify-between items-center font-bold mb-4">
          <span>异常状态统计</span>
        </div>
        <div ref="statusChart" class="chart-container h-75 w-full"></div>
      </div>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-section bg-white rounded-lg shadow-md p-5 mb-5">
      <div class="filter-form flex flex-wrap items-center gap-4">
        <div class="form-item flex items-center gap-2">
          <label class="text-sm text-gray-600">异常类型</label>
          <Select v-model="filterForm.exceptionType" placeholder="全部类型" clearable class="w-38">
            <SelectOption value="service_quality">服务质量</SelectOption>
            <SelectOption value="complaint">客户投诉</SelectOption>
            <SelectOption value="safety">安全问题</SelectOption>
            <SelectOption value="hygiene">卫生问题</SelectOption>
            <SelectOption value="price">价格纠纷</SelectOption>
            <SelectOption value="other">其他</SelectOption>
          </Select>
        </div>
        <div class="form-item flex items-center gap-2">
          <label class="text-sm text-gray-600">商家</label>
          <Select v-model="filterForm.merchantId" placeholder="选择商家" clearable filterable class="w-50">
            <SelectOption
              v-for="merchant in merchants"
              :key="merchant.id"
              :label="merchant.name"
              :value="merchant.id"
            />
          </Select>
        </div>
        <div class="form-item flex items-center gap-2">
          <label class="text-sm text-gray-600">状态</label>
          <Select v-model="filterForm.status" placeholder="全部状态" clearable class="w-30">
            <SelectOption value="pending">待处理</SelectOption>
            <SelectOption value="processing">处理中</SelectOption>
            <SelectOption value="resolved">已解决</SelectOption>
          </Select>
        </div>
        <div class="form-item flex items-center gap-2">
          <label class="text-sm text-gray-600">时间范围</label>
          <DatePicker v-model="filterForm.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" class="w-60" />
        </div>
        <div class="form-item flex gap-2">
          <Button variant="primary" @click="handleSearch">
            <Search class="w-4 h-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-1" />
            重置
          </Button>
        </div>
      </div>
    </div>

    <!-- 异常列表 -->
    <div class="table-section bg-white rounded-lg shadow-md p-5 mb-5">
      <div class="card-header flex justify-between items-center font-bold mb-4">
        <span>质量异常列表</span>
        <Button variant="warning" @click="handleBatchNotify">
          <Bell class="w-4 h-4 mr-1" />
          批量预警
        </Button>
      </div>
      <div class="table-wrapper" v-if="!loading">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b">
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-14">
                <input type="checkbox" @change="handleSelectAll" :checked="isAllSelected" class="rounded" />
              </th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-24 cursor-pointer" @click="handleSort('id')">
                异常 ID <ArrowUpDown class="w-3 h-3 inline" />
              </th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-32">异常类型</th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-48">商家</th>
              <th class="p-3 text-left text-sm font-medium text-gray-600">异常描述</th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-28">严重程度</th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-24">状态</th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-32">处理人</th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-40 cursor-pointer" @click="handleSort('createdAt')">
                发生时间 <ArrowUpDown class="w-3 h-3 inline" />
              </th>
              <th class="p-3 text-left text-sm font-medium text-gray-600 w-52">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in exceptionList" :key="item.id" class="border-b hover:bg-gray-50">
              <td class="p-3">
                <input type="checkbox" :value="item.id" v-model="selectedExceptions" class="rounded" />
              </td>
              <td class="p-3 text-sm">{{ item.id }}</td>
              <td class="p-3">
                <Badge :variant="getExceptionTypeBadgeVariant(item.exceptionType)">
                  {{ getExceptionTypeLabel(item.exceptionType) }}
                </Badge>
              </td>
              <td class="p-3 text-sm">{{ item.merchantName }}</td>
              <td class="p-3 text-sm truncate max-w-xs" :title="item.description">{{ item.description }}</td>
              <td class="p-3">
                <Badge :variant="getLevelBadgeVariant(item.level)" size="sm">
                  {{ getLevelLabel(item.level) }}
                </Badge>
              </td>
              <td class="p-3">
                <Badge :variant="getStatusBadgeVariant(item.status)">
                  {{ getStatusLabel(item.status) }}
                </Badge>
              </td>
              <td class="p-3 text-sm">{{ item.handler || '-' }}</td>
              <td class="p-3 text-sm">{{ formatDate(item.createdAt) }}</td>
              <td class="p-3">
                <div class="flex gap-2">
                  <Button variant="link" size="sm" @click="handleViewDetail(item)">详情</Button>
                  <Button
                    v-if="item.status === 'pending' || item.status === 'processing'"
                    variant="link"
                    size="sm"
                    class="text-green-600 hover:text-green-700"
                    @click="handleProcess(item)"
                  >
                    处理
                  </Button>
                  <Button
                    variant="link"
                    size="sm"
                    class="text-yellow-600 hover:text-yellow-700"
                    @click="handleNotify(item)"
                  >
                    预警
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="flex justify-center items-center py-10">
        <Loader2 class="w-8 h-8 animate-spin text-blue-500" />
      </div>

      <!-- 分页 -->
      <div class="pagination-container flex justify-end items-center gap-2 mt-5">
        <Button
          variant="outline"
          size="sm"
          :disabled="pagination.currentPage === 1"
          @click="handleCurrentChange(pagination.currentPage - 1)"
        >
          上一页
        </Button>
        <span class="text-sm text-gray-600">
          第 {{ pagination.currentPage }} 页 / 共 {{ Math.ceil(pagination.total / pagination.pageSize) }} 页
        </span>
        <Button
          variant="outline"
          size="sm"
          :disabled="pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize)"
          @click="handleCurrentChange(pagination.currentPage + 1)"
        >
          下一页
        </Button>
        <Select v-model="pagination.pageSize" @change="handleSizeChange" class="w-20">
          <SelectOption :value="10">10 条</SelectOption>
          <SelectOption :value="20">20 条</SelectOption>
          <SelectOption :value="50">50 条</SelectOption>
          <SelectOption :value="100">100 条</SelectOption>
        </Select>
      </div>
    </div>

    <!-- 异常详情弹窗 -->
    <Dialog v-model:open="detailDialogVisible" title="异常详情" class="max-w-3xl">
      <Tabs v-if="currentException" :default-value="'basic'">
        <TabsList>
          <TabsTrigger value="basic">基本信息</TabsTrigger>
          <TabsTrigger value="records">处理记录</TabsTrigger>
        </TabsList>
        <TabsContent value="basic" class="p-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">异常 ID</span>
              <span class="font-medium">{{ currentException.id }}</span>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">异常类型</span>
              <Badge :variant="getExceptionTypeBadgeVariant(currentException.exceptionType)">
                {{ getExceptionTypeLabel(currentException.exceptionType) }}
              </Badge>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">商家</span>
              <span class="font-medium">{{ currentException.merchantName }}</span>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">严重程度</span>
              <Badge :variant="getLevelBadgeVariant(currentException.level)">
                {{ getLevelLabel(currentException.level) }}
              </Badge>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">状态</span>
              <Badge :variant="getStatusBadgeVariant(currentException.status)">
                {{ getStatusLabel(currentException.status) }}
              </Badge>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">发生时间</span>
              <span class="font-medium">{{ formatDate(currentException.createdAt) }}</span>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">处理人</span>
              <span class="font-medium">{{ currentException.handler || '未分配' }}</span>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded">
              <span class="text-sm text-gray-500">影响范围</span>
              <span class="font-medium">{{ currentException.impactScope }}</span>
            </div>
            <div class="flex flex-col gap-1 p-3 border rounded col-span-2">
              <span class="text-sm text-gray-500">异常描述</span>
              <span class="font-medium">{{ currentException.description }}</span>
            </div>
            <div v-if="currentException.evidence && currentException.evidence.length > 0" class="flex flex-col gap-1 p-3 border rounded col-span-2">
              <span class="text-sm text-gray-500">证据材料</span>
              <div class="flex gap-2 mt-2">
                <img
                  v-for="(image, index) in currentException.evidence"
                  :key="index"
                  :src="image"
                  class="w-25 h-25 object-cover rounded cursor-pointer hover:opacity-80"
                  @click="viewImage(image)"
                />
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="records" class="p-4">
          <div class="space-y-3">
            <div
              v-for="(record, index) in currentException.processRecords"
              :key="index"
              class="border-l-4 border-blue-500 pl-4 py-2"
            >
              <div class="font-medium">{{ record.action }}</div>
              <div class="text-sm text-gray-600 mt-1">处理人：{{ record.handler }}</div>
              <div class="text-sm text-gray-600">处理说明：{{ record.description }}</div>
              <div class="text-xs text-gray-400 mt-1">{{ formatDate(record.createdAt) }}</div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <DialogFooter>
        <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
      </DialogFooter>
    </Dialog>

    <!-- 处理弹窗 -->
    <Dialog v-model:open="processDialogVisible" title="处理异常" class="max-w-xl">
      <div class="space-y-4 p-4">
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium">处理状态</label>
          <Select v-model="processForm.status" class="w-full">
            <SelectOption value="processing">处理中</SelectOption>
            <SelectOption value="resolved">已解决</SelectOption>
          </Select>
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium">处理说明</label>
          <Textarea
            v-model="processForm.description"
            placeholder="请输入处理说明"
            :rows="4"
            class="w-full"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium">处理结果</label>
          <Textarea
            v-model="processForm.result"
            placeholder="请输入处理结果"
            :rows="3"
            class="w-full"
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" @click="processDialogVisible = false">取消</Button>
        <Button variant="primary" @click="handleSubmitProcess" :disabled="submitting">
          {{ submitting ? '提交中...' : '提交' }}
        </Button>
      </DialogFooter>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  FileText,
  Bell,
  Clock,
  CircleCheck,
  Search,
  RefreshCw,
  ArrowUpDown,
  Loader2
} from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getExceptionStats,
  getExceptionList,
  getMerchants,
  processException,
  notifyException
} from '@/api/pms/quality-control'
import Button from '@/components/ui/button'
import Badge from '@/components/ui/badge'
import Dialog from '@/components/ui/dialog'
import Tabs from '@/components/ui/tabs'
import Select from '@/components/ui/select'
import Textarea from '@/components/ui/textarea'
import DatePicker from '@/components/ui/date-picker'

// 类型定义
interface ExceptionStats {
  totalExceptions: number
  pendingExceptions: number
  processingExceptions: number
  resolvedExceptions: number
}

interface ExceptionItem {
  id: number
  exceptionType: string
  merchantName: string
  description: string
  level: 'low' | 'medium' | 'high' | 'critical'
  status: 'pending' | 'processing' | 'resolved'
  handler: string
  createdAt: string
  impactScope: string
  evidence?: string[]
  processRecords: any[]
}

interface Merchant {
  id: number
  name: string
}

interface FilterForm {
  exceptionType: string | null
  merchantId: number | null
  status: string | null
  dateRange: [Date, Date] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface ProcessForm {
  status: string
  description: string
  result: string
}

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const stats = reactive<ExceptionStats>({
  totalExceptions: 0,
  pendingExceptions: 0,
  processingExceptions: 0,
  resolvedExceptions: 0
})
const exceptionList = ref<ExceptionItem[]>([])
const merchants = ref<Merchant[]>([])
const detailDialogVisible = ref(false)
const processDialogVisible = ref(false)
const currentException = ref<ExceptionItem | null>(null)
const selectedExceptions = ref<number[]>([])

const filterForm = reactive<FilterForm>({
  exceptionType: null,
  merchantId: null,
  status: null,
  dateRange: null
})

const processForm = reactive<ProcessForm>({
  status: 'processing',
  description: '',
  result: ''
})

const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 图表实例
let typeChartRef: ECharts | null = null
let statusChartRef: ECharts | null = null

// 图表 DOM 引用
const typeChart = ref<HTMLElement | null>(null)
const statusChart = ref<HTMLElement | null>(null)

// 计算是否全选
const isAllSelected = computed(() => {
  return exceptionList.value.length > 0 && exceptionList.value.every(item => selectedExceptions.value.includes(item.id))
})

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取异常类型标签
const getExceptionTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    service_quality: '服务质量',
    complaint: '客户投诉',
    safety: '安全问题',
    hygiene: '卫生问题',
    price: '价格纠纷',
    other: '其他'
  }
  return labelMap[type] || type
}

// 获取异常类型标签颜色
const getExceptionTypeBadgeVariant = (type: string) => {
  const variantMap: Record<string, any> = {
    service_quality: 'warning',
    complaint: 'destructive',
    safety: 'destructive',
    hygiene: 'warning',
    price: 'secondary',
    other: 'secondary'
  }
  return variantMap[type] || 'secondary'
}

// 获取严重程度标签
const getLevelLabel = (level: string) => {
  const labelMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return labelMap[level] || level
}

// 获取严重程度标签颜色
const getLevelBadgeVariant = (level: string) => {
  const variantMap: Record<string, any> = {
    low: 'secondary',
    medium: 'warning',
    high: 'destructive',
    critical: 'destructive'
  }
  return variantMap[level] || 'secondary'
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决'
  }
  return labelMap[status] || status
}

// 获取状态标签颜色
const getStatusBadgeVariant = (status: string) => {
  const variantMap: Record<string, any> = {
    pending: 'warning',
    processing: 'default',
    resolved: 'success'
  }
  return variantMap[status] || 'secondary'
}

// 处理全选
const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedExceptions.value = exceptionList.value.map(item => item.id)
  } else {
    selectedExceptions.value = []
  }
}

// 处理排序
const handleSort = (field: string) => {
  console.log('Sort by:', field)
  // TODO: 实现排序逻辑
}

// 查看图片
const viewImage = (url: string) => {
  window.open(url, '_blank')
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getExceptionStats({
      exceptionType: filterForm.exceptionType || undefined,
      merchantId: filterForm.merchantId || undefined,
      startDate: filterForm.dateRange?.[0]?.toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1]?.toISOString().split('T')[0]
    })
    stats.totalExceptions = data.totalExceptions
    stats.pendingExceptions = data.pendingExceptions
    stats.processingExceptions = data.processingExceptions
    stats.resolvedExceptions = data.resolvedExceptions
  } catch (error) {
    toast.error('加载统计数据失败')
  }
}

// 加载异常列表
const loadExceptionList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      exceptionType: filterForm.exceptionType || undefined,
      merchantId: filterForm.merchantId || undefined,
      status: filterForm.status || undefined,
      startDate: filterForm.dateRange?.[0]?.toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1]?.toISOString().split('T')[0]
    }
    const data = await getExceptionList(params)
    exceptionList.value = data.list
    pagination.total = data.total
  } catch (error) {
    toast.error('加载异常列表失败')
  } finally {
    loading.value = false
  }
}

// 加载商家列表
const loadMerchants = async () => {
  try {
    merchants.value = await getMerchants()
  } catch (error) {
    toast.error('加载商家列表失败')
  }
}

// 初始化类型分布图表
const initTypeChart = () => {
  if (!typeChart.value) return
  
  typeChartRef = echarts.init(typeChart.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '异常类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 30, name: '服务质量', itemStyle: { color: '#eab308' } },
          { value: 25, name: '客户投诉', itemStyle: { color: '#ef4444' } },
          { value: 15, name: '安全问题', itemStyle: { color: '#dc2626' } },
          { value: 20, name: '卫生问题', itemStyle: { color: '#ca8a04' } },
          { value: 10, name: '价格纠纷', itemStyle: { color: '#6b7280' } },
          { value: 5, name: '其他', itemStyle: { color: '#3b82f6' } }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  typeChartRef.setOption(option)
}

// 初始化状态统计图表
const initStatusChart = () => {
  if (!statusChart.value) return
  
  statusChartRef = echarts.init(statusChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['待处理', '处理中', '已解决']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['本周', '上周', '前周']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '待处理',
        type: 'bar',
        stack: 'total',
        data: [12, 15, 10],
        itemStyle: { color: '#eab308' }
      },
      {
        name: '处理中',
        type: 'bar',
        stack: 'total',
        data: [8, 10, 12],
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '已解决',
        type: 'bar',
        stack: 'total',
        data: [25, 30, 28],
        itemStyle: { color: '#22c55e' }
      }
    ]
  }
  
  statusChartRef.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadExceptionList()
  loadStats()
}

// 处理重置
const handleReset = () => {
  filterForm.exceptionType = null
  filterForm.merchantId = null
  filterForm.status = null
  filterForm.dateRange = null
  pagination.currentPage = 1
  loadExceptionList()
  loadStats()
}

// 处理查看详情
const handleViewDetail = (exception: ExceptionItem) => {
  currentException.value = exception
  detailDialogVisible.value = true
}

// 处理处理异常
const handleProcess = (exception: ExceptionItem) => {
  currentException.value = exception
  processForm.status = 'processing'
  processForm.description = ''
  processForm.result = ''
  processDialogVisible.value = true
}

// 提交处理
const handleSubmitProcess = async () => {
  if (!processForm.description) {
    toast.warning('请输入处理说明')
    return
  }
  
  submitting.value = true
  try {
    await processException({
      exceptionId: currentException.value?.id,
      status: processForm.status,
      description: processForm.description,
      result: processForm.result
    })
    
    toast.success('处理成功')
    processDialogVisible.value = false
    loadExceptionList()
    loadStats()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    submitting.value = false
  }
}

// 处理预警
const handleNotify = async (exception: ExceptionItem) => {
  if (!confirm(`确定要向商家 "${exception.merchantName}" 发送预警通知吗？`)) {
    return
  }
  
  try {
    await notifyException({
      exceptionId: exception.id
    })
    
    toast.success('预警通知已发送')
  } catch (error) {
    toast.error('发送预警失败')
  }
}

// 处理批量预警
const handleBatchNotify = async () => {
  if (selectedExceptions.value.length === 0) {
    toast.warning('请先选择要预警的异常')
    return
  }
  
  if (!confirm(`确定要向 ${selectedExceptions.value.length} 个异常涉及的商家发送预警通知吗？`)) {
    return
  }
  
  try {
    await notifyException({
      exceptionIds: selectedExceptions.value
    })
    
    toast.success('批量预警通知已发送')
  } catch (error) {
    toast.error('发送预警失败')
  }
}

// 处理每页条数变化
const handleSizeChange = () => {
  pagination.currentPage = 1
  loadExceptionList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadExceptionList()
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  typeChartRef?.resize()
  statusChartRef?.resize()
}

// 生命周期钩子
onMounted(() => {
  loadStats()
  loadExceptionList()
  loadMerchants()
  
  // 延迟初始化图表
  setTimeout(() => {
    initTypeChart()
    initStatusChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.exception-container {
  min-height: 100vh;
  background-color: #f9fafb;
}
</style>
