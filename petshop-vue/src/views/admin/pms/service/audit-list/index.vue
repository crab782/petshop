﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getServiceAuditRecords,
  getServiceAuditRecordDetail,
  getAuditStatistics,
  type ServiceAuditRecord
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  FileText
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
const auditList = ref<ServiceAuditRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const typeFilter = ref('')
const dateRange = ref('')

const dialogVisible = ref(false)
const currentAudit = ref<ServiceAuditRecord | null>(null)

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  approvedCount: 0,
  rejectedCount: 0,
  passRate: 0
})

const filteredList = computed(() => {
  let result = auditList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.auditType === typeFilter.value)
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
  typeFilter.value = ''
  dateRange.value = ''
  loadAuditRecords()
}

const handleViewDetail = async (audit: ServiceAuditRecord) => {
  try {
    const res = await getServiceAuditRecordDetail(audit.id)
    if (res.code === 200 && res.data) {
      currentAudit.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取审核详情失败')
    console.error('Error getting audit detail:', error)
  }
}

const loadAuditRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      auditType: typeFilter.value || undefined,
      dateRange: dateRange.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getServiceAuditRecords(params)
    if (res.code === 200 && res.data) {
      auditList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载审核记录失败')
    console.error('Error loading audit records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getAuditStatistics({})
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
    approved: 'default',
    rejected: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const getAuditTypeText = (type: string) => {
  const texts: Record<string, string> = {
    new_service: '新服务上架',
    service_update: '服务信息更新',
    price_change: '价格变更',
    qualification: '资质审核'
  }
  return texts[type] || type
}

onMounted(() => {
  loadAuditRecords()
})
</script>

<template>
  <div class="audit-list p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务项目管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">服务审核列表</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <ClipboardCheck :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">审核总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <Clock :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">待审核</div>
            <div class="text-2xl font-bold text-amber-500">{{ statistics.pendingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">已通过</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.approvedCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
            <XCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">已拒绝</div>
            <div class="text-2xl font-bold text-red-500">{{ statistics.rejectedCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <FileText :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">通过率</div>
            <div class="text-2xl font-bold">{{ statistics.passRate }}%</div>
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
            <Label class="whitespace-nowrap">审核类型</Label>
            <Select v-model="typeFilter">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="new_service">新服务上架</SelectItem>
                <SelectItem value="service_update">服务信息更新</SelectItem>
                <SelectItem value="price_change">价格变更</SelectItem>
                <SelectItem value="qualification">资质审核</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">审核状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">审核 ID</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">服务名称</th>
                <th class="px-4 py-3 text-left font-medium">审核类型</th>
                <th class="px-4 py-3 text-left font-medium">审核状态</th>
                <th class="px-4 py-3 text-left font-medium">提交时间</th>
                <th class="px-4 py-3 text-left font-medium">审核时间</th>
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
                  <Badge variant="outline">{{ getAuditTypeText(item.auditType) }}</Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.submitTime }}</td>
                <td class="px-4 py-3">{{ item.auditTime || '-' }}</td>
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
          <DialogTitle>审核详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentAudit" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">审核 ID</Label>
            <div>{{ currentAudit.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentAudit.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">服务名称</Label>
            <div>{{ currentAudit.serviceName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">审核类型</Label>
            <div>
              <Badge variant="outline">{{ getAuditTypeText(currentAudit.auditType) }}</Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">审核状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentAudit.status)">
                {{ getStatusText(currentAudit.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">提交时间</Label>
            <div>{{ currentAudit.submitTime }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">审核时间</Label>
            <div>{{ currentAudit.auditTime || '-' }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">审核人</Label>
            <div>{{ currentAudit.auditorName || '-' }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">变更内容</Label>
            <div class="whitespace-pre-wrap">{{ currentAudit.changeContent }}</div>
          </div>
          <div v-if="currentAudit.auditComment" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">审核意见</Label>
            <div class="whitespace-pre-wrap">{{ currentAudit.auditComment }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
