﻿﻿﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, EyeOff, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertTriangle, CheckCircle, XCircle } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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

interface BrushOrder {
  id: number
  orderNo: string
  userId: number
  userName: string
  riskType: string
  riskScore: number
  status: string
  createdAt: string
}

const loading = ref(false)
const statsLoading = ref(false)

const searchForm = reactive({
  orderNo: '',
  userName: '',
  riskType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<BrushOrder[]>([])

const stats = ref({
  total: 0,
  confirmed: 0,
  falsePositive: 0,
  ignored: 0
})

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  type: 'warning' as 'warning' | 'info',
  onConfirm: () => {}
})

const riskTypeOptions = [
  { value: 'frequent_order', label: '频繁下单' },
  { value: 'abnormal_time', label: '异常时间' },
  { value: 'same_address', label: '相同地址' },
  { value: 'bulk_purchase', label: '批量购买' },
  { value: 'new_user', label: '新用户异常' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'confirmed', label: '已确认' },
  { value: 'false_positive', label: '误报' },
  { value: 'ignored', label: '已忽略' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchBrushOrders = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.orderNo && { orderNo: searchForm.orderNo }),
      ...(searchForm.userName && { userName: searchForm.userName }),
      ...(searchForm.riskType && { riskType: searchForm.riskType }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/brush-orders?${params}`)
    if (!response.ok) throw new Error('获取刷单记录失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取刷单记录失败')
    console.error('Error fetching brush orders:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  statsLoading.value = true
  try {
    const response = await fetch('/api/risk-control/brush-orders/stats')
    if (!response.ok) throw new Error('获取统计数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value = data.data
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  } finally {
    statsLoading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchBrushOrders()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.userName = ''
  searchForm.riskType = ''
  searchForm.status = ''
  pagination.page = 1
  fetchBrushOrders()
}

const showConfirm = (title: string, message: string, type: 'warning' | 'info', onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    type,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleConfirmOrder = (row: BrushOrder) => {
  showConfirm(
    '确认刷单',
    '确定要确认该订单为刷单行为吗？',
    'warning',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/brush-orders/${row.id}/confirm`, {
          method: 'POST'
        })
        
        if (!response.ok) throw new Error('确认失败')
        
        toast.success('已确认为刷单')
        fetchBrushOrders()
        fetchStats()
      } catch (error) {
        toast.error('确认失败')
        console.error('Error confirming:', error)
      }
    }
  )
}

const handleFalsePositive = (row: BrushOrder) => {
  showConfirm(
    '标记误报',
    '确定要标记为误报吗？',
    'info',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/brush-orders/${row.id}/false-positive`, {
          method: 'POST'
        })
        
        if (!response.ok) throw new Error('标记失败')
        
        toast.success('已标记为误报')
        fetchBrushOrders()
        fetchStats()
      } catch (error) {
        toast.error('标记失败')
        console.error('Error marking false positive:', error)
      }
    }
  )
}

const handleIgnore = (row: BrushOrder) => {
  showConfirm(
    '忽略记录',
    '确定要忽略该记录吗？',
    'info',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/brush-orders/${row.id}/ignore`, {
          method: 'POST'
        })
        
        if (!response.ok) throw new Error('忽略失败')
        
        toast.success('已忽略')
        fetchBrushOrders()
        fetchStats()
      } catch (error) {
        toast.error('忽略失败')
        console.error('Error ignoring:', error)
      }
    }
  )
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchBrushOrders()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchBrushOrders()
}

const getRiskLevel = (score: number) => {
  if (score >= 90) return 'critical'
  if (score >= 70) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
}

const getRiskLevelColor = (score: number) => {
  const level = getRiskLevel(score)
  const colorMap: Record<string, string> = {
    'low': 'bg-gray-100 text-gray-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'high': 'bg-orange-100 text-orange-800',
    'critical': 'bg-red-100 text-red-800'
  }
  return colorMap[level] || 'bg-gray-100 text-gray-800'
}

const getRiskLevelLabel = (score: number) => {
  const level = getRiskLevel(score)
  const labelMap: Record<string, string> = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'critical': '危急'
  }
  return labelMap[level] || '未知'
}

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'confirmed': 'bg-red-100 text-red-800',
    'false_positive': 'bg-green-100 text-green-800',
    'ignored': 'bg-gray-100 text-gray-800'
  }
  return colorMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getRiskTypeLabel = (type: string) => {
  const option = riskTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

onMounted(() => {
  fetchBrushOrders()
  fetchStats()
})
</script>

<template>
  <div class="brush-orders-page space-y-6">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle class="h-7 w-7 text-orange-600" />
            </div>
            <div>
              <div class="text-2xl font-bold">{{ stats.total }}</div>
              <div class="text-sm text-muted-foreground">总记录数</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle class="h-7 w-7 text-red-600" />
            </div>
            <div>
              <div class="text-2xl font-bold">{{ stats.confirmed }}</div>
              <div class="text-sm text-muted-foreground">已确认刷单</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <XCircle class="h-7 w-7 text-green-600" />
            </div>
            <div>
              <div class="text-2xl font-bold">{{ stats.falsePositive }}</div>
              <div class="text-sm text-muted-foreground">误报</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
              <EyeOff class="h-7 w-7 text-gray-600" />
            </div>
            <div>
              <div class="text-2xl font-bold">{{ stats.ignored }}</div>
              <div class="text-sm text-muted-foreground">已忽略</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-xl">刷单监控</CardTitle>
      </CardHeader>

      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-6">
          <div class="flex-1 min-w-[180px]">
            <Label class="text-sm font-medium mb-2 block">订单号</Label>
            <Input v-model="searchForm.orderNo" placeholder="请输入订单号" />
          </div>
          <div class="w-[180px]">
            <Label class="text-sm font-medium mb-2 block">用户名</Label>
            <Input v-model="searchForm.userName" placeholder="请输入用户名" />
          </div>
          <div class="w-[180px]">
            <Label class="text-sm font-medium mb-2 block">风险类型</Label>
            <Select v-model="searchForm.riskType">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in riskTypeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="w-[150px]">
            <Label class="text-sm font-medium mb-2 block">状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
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

        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[150px]">订单号</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">用户</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">风险类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">风险评分</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">风险等级</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[160px]">发现时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[280px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in tableData"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4 font-medium">{{ row.orderNo }}</td>
                  <td class="p-4">{{ row.userName }}</td>
                  <td class="p-4">{{ getRiskTypeLabel(row.riskType) }}</td>
                  <td class="p-4">
                    <Badge :class="getRiskLevelColor(row.riskScore)">
                      {{ row.riskScore }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <Badge :class="getRiskLevelColor(row.riskScore)">
                      {{ getRiskLevelLabel(row.riskScore) }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <Badge :class="getStatusColor(row.status)">
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                  </td>
                  <td class="p-4 text-muted-foreground">{{ row.createdAt }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button
                        v-if="row.status === 'pending'"
                        class="bg-green-600 hover:bg-green-700"
                        size="sm"
                        @click="handleConfirmOrder(row)"
                      >
                        <Check class="h-4 w-4 mr-1" />
                        确认
                      </Button>
                      <Button
                        v-if="row.status === 'pending'"
                        variant="outline"
                        size="sm"
                        @click="handleFalsePositive(row)"
                      >
                        <X class="h-4 w-4 mr-1" />
                        误报
                      </Button>
                      <Button
                        v-if="row.status === 'pending'"
                        variant="secondary"
                        size="sm"
                        @click="handleIgnore(row)"
                      >
                        <EyeOff class="h-4 w-4 mr-1" />
                        忽略
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye class="h-4 w-4 mr-1" />
                        详情
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="tableData.length === 0 && !loading">
                  <td colspan="9" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ pagination.total }} 条</span>
            <span>每页</span>
            <select
              v-model="pagination.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(pagination.pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === 1"
              @click="handlePageChange(pagination.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ pagination.page }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page >= totalPages"
              @click="handlePageChange(pagination.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialog.visible">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialog.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialog.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog.visible = false">
            取消
          </Button>
          <Button 
            :variant="confirmDialog.type === 'warning' ? 'destructive' : 'default'"
            @click="handleConfirm"
          >
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
