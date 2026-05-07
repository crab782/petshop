﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getViolationRecords,
  getViolationRecordDetail,
  handleViolationRecord,
  getViolationStatistics,
  type ViolationRecord,
  type ViolationHandleRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  FileCheck,
  PieChart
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
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const loading = ref(false)
const violationList = ref<ViolationRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const violationTypeFilter = ref('')
const severityFilter = ref('')

const dialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentViolation = ref<ViolationRecord | null>(null)
const submitting = ref(false)

const handleForm = ref<ViolationHandleRequest>({
  status: 'investigating',
  penaltyType: '',
  penaltyAmount: undefined,
  handleResult: ''
})

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  investigatingCount: 0,
  penalizedCount: 0,
  closedCount: 0,
  totalPenaltyAmount: 0
})

const filteredList = computed(() => {
  let result = violationList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (violationTypeFilter.value) {
    result = result.filter(item => item.violationType === violationTypeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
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
  violationTypeFilter.value = ''
  severityFilter.value = ''
  loadViolations()
}

const handleViewDetail = async (violation: ViolationRecord) => {
  try {
    const res = await getViolationRecordDetail(violation.id)
    if (res.code === 200 && res.data) {
      currentViolation.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取违规详情失败')
    console.error('Error getting violation detail:', error)
  }
}

const handleProcess = (violation: ViolationRecord) => {
  currentViolation.value = violation
  handleForm.value = {
    status: 'investigating',
    penaltyType: '',
    penaltyAmount: undefined,
    handleResult: ''
  }
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!currentViolation.value) return

  if (!handleForm.value.handleResult) {
    toast.warning('请输入处理结果说明')
    return
  }

  submitting.value = true
  try {
    const res = await handleViolationRecord(currentViolation.value.id, handleForm.value)
    
    if (res.code === 200) {
      toast.success('处理成功')
      handleDialogVisible.value = false
      loadViolations()
    }
  } catch (error: any) {
    toast.error('处理失败')
    console.error('Error handling violation:', error)
  } finally {
    submitting.value = false
  }
}

const loadViolations = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      violationType: violationTypeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getViolationRecords(params)
    if (res.code === 200 && res.data) {
      violationList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载违规记录失败')
    console.error('Error loading violations:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getViolationStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    investigating: 'default',
    penalized: 'destructive',
    closed: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    investigating: '调查中',
    penalized: '已处罚',
    closed: '已关闭'
  }
  return texts[status] || status
}

const getSeverityBadgeVariant = (severity: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'outline',
    medium: 'secondary',
    high: 'destructive'
  }
  return variants[severity] || 'outline'
}

const getSeverityText = (severity: string) => {
  const texts: Record<string, string> = {
    low: '轻微',
    medium: '中等',
    high: '严重'
  }
  return texts[severity] || severity
}

const getViolationTypeText = (type: string) => {
  const texts: Record<string, string> = {
    'price_fraud': '价格欺诈',
    'service_quality': '服务质量问题',
    'false_propaganda': '虚假宣传',
    'contract_breach': '违约行为',
    'other': '其他'
  }
  return texts[type] || type
}

onMounted(() => {
  loadViolations()
})
</script>

<template>
  <div class="violation-management p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务项目管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">违规处理管理</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <AlertTriangle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">违规总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white shrink-0">
            <XCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">待处理</div>
            <div class="text-2xl font-bold text-red-500">{{ statistics.pendingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Search :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">调查中</div>
            <div class="text-2xl font-bold">{{ statistics.investigatingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shrink-0">
            <FileCheck :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">已处罚</div>
            <div class="text-2xl font-bold text-red-500">{{ statistics.penalizedCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <PieChart :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">罚款总额</div>
            <div class="text-2xl font-bold">¥{{ statistics.totalPenaltyAmount }}</div>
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
                placeholder="请输入商家名称、服务名称或违规描述"
                class="w-72 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">违规类型</Label>
            <Select v-model="violationTypeFilter">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="price_fraud">价格欺诈</SelectItem>
                <SelectItem value="service_quality">服务质量问题</SelectItem>
                <SelectItem value="false_propaganda">虚假宣传</SelectItem>
                <SelectItem value="contract_breach">违约行为</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">处理状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="investigating">调查中</SelectItem>
                <SelectItem value="penalized">已处罚</SelectItem>
                <SelectItem value="closed">已关闭</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">违规 ID</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">服务名称</th>
                <th class="px-4 py-3 text-left font-medium">违规类型</th>
                <th class="px-4 py-3 text-left font-medium">违规描述</th>
                <th class="px-4 py-3 text-left font-medium">状态</th>
                <th class="px-4 py-3 text-left font-medium">罚款金额</th>
                <th class="px-4 py-3 text-left font-medium">发现时间</th>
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
                <td class="px-4 py-3">{{ item.merchantName }}</td>
                <td class="px-4 py-3">{{ item.serviceName }}</td>
                <td class="px-4 py-3">
                  <Badge variant="outline">{{ getViolationTypeText(item.violationType) }}</Badge>
                </td>
                <td class="px-4 py-3 max-w-xs truncate">{{ item.description }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <span v-if="item.penaltyAmount" class="text-red-500 font-bold">
                    ¥{{ item.penaltyAmount }}
                  </span>
                  <span v-else class="text-muted-foreground">-</span>
                </td>
                <td class="px-4 py-3">{{ item.createdAt }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <Button size="sm" variant="outline" @click="handleViewDetail(item)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                    <Button 
                      v-if="item.status !== 'closed'" 
                      size="sm" 
                      @click="handleProcess(item)"
                    >
                      处理
                    </Button>
                  </div>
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
          <DialogTitle>违规详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentViolation" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">违规 ID</Label>
            <div>{{ currentViolation.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentViolation.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">服务名称</Label>
            <div>{{ currentViolation.serviceName || '-' }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">违规类型</Label>
            <div>
              <Badge variant="outline">{{ getViolationTypeText(currentViolation.violationType) }}</Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">处理状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentViolation.status)">
                {{ getStatusText(currentViolation.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">举报人</Label>
            <div>{{ currentViolation.reporterName || '匿名' }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">发现时间</Label>
            <div>{{ currentViolation.createdAt }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">处理人</Label>
            <div>{{ currentViolation.handlerName || '-' }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">违规描述</Label>
            <div>{{ currentViolation.description }}</div>
          </div>
          <div v-if="currentViolation.penaltyType" class="space-y-1">
            <Label class="text-muted-foreground">处罚类型</Label>
            <div>{{ currentViolation.penaltyType }}</div>
          </div>
          <div v-if="currentViolation.penaltyAmount" class="space-y-1">
            <Label class="text-muted-foreground">罚款金额</Label>
            <div class="text-red-500 font-bold">¥{{ currentViolation.penaltyAmount }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>处理违规</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="flex items-center gap-2">
            <Label>当前状态</Label>
            <Badge :variant="getStatusBadgeVariant(currentViolation?.status || 'pending')">
              {{ getStatusText(currentViolation?.status || 'pending') }}
            </Badge>
          </div>

          <div class="space-y-2">
            <Label>处理阶段 <span class="text-red-500">*</span></Label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="handleForm.status" value="investigating" class="h-4 w-4" />
                <span>调查中</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="handleForm.status" value="penalized" class="h-4 w-4" />
                <span>已处罚</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="handleForm.status" value="closed" class="h-4 w-4" />
                <span>已关闭</span>
              </label>
            </div>
          </div>

          <div v-if="handleForm.status === 'penalized'" class="space-y-2">
            <Label>处罚类型</Label>
            <Select v-model="handleForm.penaltyType">
              <SelectTrigger>
                <SelectValue placeholder="请选择处罚类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="fine">罚款</SelectItem>
                <SelectItem value="suspension">停业整顿</SelectItem>
                <SelectItem value="ban">永久封禁</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div v-if="handleForm.penaltyType === 'fine'" class="space-y-2">
            <Label>罚款金额</Label>
            <div class="flex items-center gap-2">
              <Input
                v-model.number="handleForm.penaltyAmount"
                type="number"
                :min="0"
                step="100"
                class="w-40"
              />
              <span class="text-muted-foreground">元</span>
            </div>
          </div>

          <div class="space-y-2">
            <Label>处理结果说明 <span class="text-red-500">*</span></Label>
            <Textarea
              v-model="handleForm.handleResult"
              :rows="4"
              placeholder="请输入处理结果说明"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button :loading="submitting" @click="handleSubmitHandle">
            提交处理
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
