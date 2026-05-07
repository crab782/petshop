﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  getServiceRequests, type ServiceRequest, type ServiceRequestListParams
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'

const router = useRouter()

const requests = ref<ServiceRequest[]>([])

const queryParams = ref<ServiceRequestListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: undefined,
  priority: undefined
})

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待处理', variant: 'destructive' },
  processing: { text: '处理中', variant: 'secondary' },
  resolved: { text: '已解决', variant: 'default' },
  closed: { text: '已关闭', variant: 'outline' }
}

const typeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  consultation: { text: '咨询', variant: 'default' },
  complaint: { text: '投诉', variant: 'destructive' },
  suggestion: { text: '建议', variant: 'secondary' },
  other: { text: '其他', variant: 'outline' }
}

const priorityMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { text: '低', variant: 'outline' },
  medium: { text: '中', variant: 'default' },
  high: { text: '高', variant: 'destructive' },
  urgent: { text: '紧急', variant: 'destructive' }
}

const { loading, error, execute } = useAsync(getServiceRequests)

const fetchRequests = async () => {
  const params: ServiceRequestListParams = {
    page: pagination.value.page - 1,
    pageSize: pagination.value.pageSize,
    keyword: queryParams.value.keyword || undefined,
    type: queryParams.value.type,
    status: queryParams.value.status,
    priority: queryParams.value.priority
  }

  const result = await execute(params)
  if (result) {
    requests.value = result.data || []
    pagination.value.total = result.total || 0
  }

  if (error.value) {
    toast.error('获取服务请求列表失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchRequests()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: undefined,
    status: undefined,
    priority: undefined
  }
  pagination.value = { page: 1, pageSize: 10, total: 0 }
  fetchRequests()
}

const handleView = (row: ServiceRequest) => {
  router.push(`/merchant/crm/service/requests/${row.id}`)
}

onMounted(() => {
  fetchRequests()
})
</script>

<template>
  <div class="service-requests-page max-w-7xl mx-auto space-y-4">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-semibold">服务请求管理</h2>
        </div>
      </CardHeader>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-4">
          <div class="space-y-1">
            <label class="text-sm font-medium">关键字</label>
            <input
              v-model="queryParams.keyword"
              class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-48"
              placeholder="服务请求标题"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">类型</label>
            <select
              v-model="queryParams.type"
              class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-24"
            >
              <option value="">全部</option>
              <option value="consultation">咨询</option>
              <option value="complaint">投诉</option>
              <option value="suggestion">建议</option>
              <option value="other">其他</option>
            </select>
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">状态</label>
            <select
              v-model="queryParams.status"
              class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-24"
            >
              <option value="">全部</option>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="resolved">已解决</option>
              <option value="closed">已关闭</option>
            </select>
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">优先级</label>
            <select
              v-model="queryParams.priority"
              class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-24"
            >
              <option value="">全部</option>
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
              <option value="urgent">紧急</option>
            </select>
          </div>
          <div class="flex gap-2 self-end">
            <Button @click="handleSearch" class="flex items-center gap-2">
              <Search class="w-4 h-4" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset" class="flex items-center gap-2">
              <RefreshCw class="w-4 h-4" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <div v-else-if="requests.length === 0" class="text-center text-muted-foreground py-8">暂无数据</div>
        <div v-else>
          <div class="rounded-md border overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="p-3 text-left font-medium w-20">请求 ID</th>
                  <th class="p-3 text-left font-medium">标题</th>
                  <th class="p-3 text-left font-medium w-24">类型</th>
                  <th class="p-3 text-left font-medium w-20">状态</th>
                  <th class="p-3 text-left font-medium w-20">优先级</th>
                  <th class="p-3 text-left font-medium w-24">客户</th>
                  <th class="p-3 text-left font-medium w-32">处理人</th>
                  <th class="p-3 text-left font-medium w-40">创建时间</th>
                  <th class="p-3 text-right font-medium w-20">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in requests" :key="row.id" class="border-b hover:bg-muted/30">
                  <td class="p-3">{{ row.id }}</td>
                  <td class="p-3 font-medium truncate max-w-[200px]" :title="row.title">{{ row.title }}</td>
                  <td class="p-3"><Badge :variant="typeMap[row.type]?.variant" class="text-xs">{{ typeMap[row.type]?.text }}</Badge></td>
                  <td class="p-3"><Badge :variant="statusMap[row.status]?.variant" class="text-xs">{{ statusMap[row.status]?.text }}</Badge></td>
                  <td class="p-3"><Badge :variant="priorityMap[row.priority]?.variant" class="text-xs">{{ priorityMap[row.priority]?.text }}</Badge></td>
                  <td class="p-3">{{ row.customerName }}</td>
                  <td class="p-3">{{ row.assignedToName || '未分配' }}</td>
                  <td class="p-3 text-muted-foreground">{{ new Date(row.createdAt).toLocaleString('zh-CN') }}</td>
                  <td class="p-3 text-right">
                    <Button size="sm" variant="outline" @click="handleView(row)">详情</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div class="flex justify-between items-center mt-4">
            <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
            <div class="flex gap-2">
              <select v-model="pagination.pageSize" @change="fetchRequests" class="rounded-md border px-2 py-1 text-sm">
                <option :value="10">10条/页</option>
                <option :value="20">20条/页</option>
                <option :value="50">50条/页</option>
              </select>
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchRequests()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)" @click="pagination.page++; fetchRequests()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
