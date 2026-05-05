﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import {
  getComplaints,
  processComplaint,
  getComplaintDetail
} from '@/api/admin/crm'
import type { Complaint, ComplaintListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

const loading = ref(false)
const complaintList = ref<Complaint[]>([])
const selectedComplaints = ref<Complaint[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const processDialogVisible = ref(false)
const currentComplaint = ref<Complaint | null>(null)
const processForm = reactive({
  result: '',
  compensation: 0,
  compensationType: 'none' as 'none' | 'points' | 'coupon' | 'refund'
})

const typeOptions = [
  { label: '服务投诉', value: 'service' },
  { label: '商品投诉', value: 'product' },
  { label: '物流投诉', value: 'logistics' },
  { label: '价格投诉', value: 'price' },
  { label: '其他', value: 'other' }
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已完成', value: 'completed' },
  { label: '已关闭', value: 'closed' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadComplaints()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadComplaints()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadComplaints()
}

const loadComplaints = async () => {
  loading.value = true
  try {
    const params: ComplaintListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getComplaints(params)
    complaintList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载投诉列表失败')
    console.error('Error loading complaints:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = async (complaint: Complaint) => {
  try {
    currentComplaint.value = await getComplaintDetail(complaint.id)
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('加载投诉详情失败')
    console.error('Error loading complaint detail:', error)
  }
}

const handleOpenProcess = (complaint: Complaint) => {
  currentComplaint.value = complaint
  processForm.result = ''
  processForm.compensation = 0
  processForm.compensationType = 'none'
  processDialogVisible.value = true
}

const handleProcess = async () => {
  if (!currentComplaint.value) return
  if (!processForm.result.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  try {
    await processComplaint(currentComplaint.value.id, {
      result: processForm.result,
      compensation: processForm.compensation,
      compensationType: processForm.compensationType
    })
    toast.success('处理成功')
    processDialogVisible.value = false
    await loadComplaints()
  } catch (error) {
    toast.error('处理失败')
    console.error('Error processing complaint:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    service: { variant: 'default', label: '服务' },
    product: { variant: 'destructive', label: '商品' },
    logistics: { variant: 'secondary', label: '物流' },
    price: { variant: 'outline', label: '价格' },
    other: { variant: 'secondary', label: '其他' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待处理' },
    processing: { variant: 'secondary', label: '处理中' },
    completed: { variant: 'default', label: '已完成' },
    closed: { variant: 'outline', label: '已关闭' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadComplaints()
})
</script>

<template>
  <div class="complaint-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">投诉管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="space-y-2">
            <Label>关键词</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="用户名/订单号"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>投诉类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-end gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" /> 重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">投诉 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium">内容</th>
                <th class="px-4 py-3 text-left text-sm font-medium">关联订单</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="complaintList.length === 0">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="complaint in complaintList" :key="complaint.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ complaint.id }}</td>
                <td class="px-4 py-3 text-sm">{{ complaint.username }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getTypeBadge(complaint.type).variant">
                    {{ getTypeBadge(complaint.type).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ complaint.content }}</td>
                <td class="px-4 py-3 text-sm">{{ complaint.orderId || '-' }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(complaint.status).variant">
                    {{ getStatusBadge(complaint.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ complaint.createTime }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleViewDetail(complaint)">
                      <Eye class="h-4 w-4 mr-1" /> 详情
                    </Button>
                    <Button
                      v-if="complaint.status === 'pending' || complaint.status === 'processing'"
                      size="sm"
                      @click="handleOpenProcess(complaint)"
                    >
                      处理
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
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
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(1)"
              >
                <ChevronsLeft class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </Button>
              <span class="px-4 text-sm">
                {{ pagination.current }} / {{ totalPages() }}
              </span>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(pagination.current + 1)"
              >
                <ChevronRight class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(totalPages())"
              >
                <ChevronsRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>投诉详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentComplaint" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">投诉 ID</span>
              <p class="font-medium">{{ currentComplaint.id }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">用户</span>
              <p class="font-medium">{{ currentComplaint.username }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">类型</span>
              <Badge :variant="getTypeBadge(currentComplaint.type).variant">
                {{ getTypeBadge(currentComplaint.type).label }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">状态</span>
              <Badge :variant="getStatusBadge(currentComplaint.status).variant">
                {{ getStatusBadge(currentComplaint.status).label }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">关联订单</span>
              <p class="font-medium">{{ currentComplaint.orderId || '-' }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">创建时间</span>
              <p class="font-medium">{{ currentComplaint.createTime }}</p>
            </div>
          </div>
          <div class="space-y-1">
            <span class="text-sm text-muted-foreground">投诉内容</span>
            <p class="p-3 bg-muted/50 rounded-md">{{ currentComplaint.content }}</p>
          </div>
          <div v-if="currentComplaint.images && currentComplaint.images.length > 0" class="space-y-1">
            <span class="text-sm text-muted-foreground">附件图片</span>
            <div class="flex flex-wrap gap-2">
              <img
                v-for="(img, index) in currentComplaint.images"
                :key="index"
                :src="img"
                class="w-20 h-20 object-cover rounded-md"
              />
            </div>
          </div>
          <div v-if="currentComplaint.result" class="space-y-1">
            <span class="text-sm text-muted-foreground">处理结果</span>
            <p class="p-3 bg-muted/50 rounded-md">{{ currentComplaint.result }}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="processDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>处理投诉</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>处理结果</Label>
            <textarea
              v-model="processForm.result"
              class="w-full min-h-[100px] p-2 border rounded-md"
              placeholder="请输入处理结果"
            ></textarea>
          </div>
          <div class="space-y-2">
            <Label>补偿方式</Label>
            <Select v-model="processForm.compensationType">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">无补偿</SelectItem>
                <SelectItem value="points">积分补偿</SelectItem>
                <SelectItem value="coupon">优惠券补偿</SelectItem>
                <SelectItem value="refund">退款补偿</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div v-if="processForm.compensationType !== 'none'" class="space-y-2">
            <Label>补偿数量/金额</Label>
            <Input v-model.number="processForm.compensation" type="number" placeholder="请输入补偿数量或金额" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="processDialogVisible = false">取消</Button>
          <Button @click="handleProcess">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
