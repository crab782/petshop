﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, Ban, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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

interface ImageAudit {
  id: number
  imageUrl: string
  type: string
  result: string
  confidence: number
  status: string
  reason?: string
  createdAt: string
}

const loading = ref(false)
const previewVisible = ref(false)
const currentImage = ref('')
const auditDialogVisible = ref(false)
const currentAuditId = ref<number | null>(null)
const auditReason = ref('')

const searchForm = reactive({
  type: '',
  result: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<ImageAudit[]>([])
const pendingCount = ref(0)

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const typeOptions = [
  { value: 'avatar', label: '头像' },
  { value: 'product', label: '商品' },
  { value: 'service', label: '服务' },
  { value: 'review', label: '评价' },
  { value: 'other', label: '其他' }
]

const resultOptions = [
  { value: 'passed', label: '通过' },
  { value: 'rejected', label: '违规' },
  { value: 'pending', label: '待审核' }
]

const statusOptions = [
  { value: 'auto', label: '自动审核' },
  { value: 'manual', label: '人工审核' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchImageAudits = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.result && { result: searchForm.result }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/image-audits?${params}`)
    if (!response.ok) throw new Error('获取图片审核列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取图片审核列表失败')
    console.error('Error fetching image audits:', error)
  } finally {
    loading.value = false
  }
}

const fetchPendingCount = async () => {
  try {
    const response = await fetch('/api/risk-control/image-audits/pending-count')
    if (!response.ok) throw new Error('获取待审核数量失败')
    const data = await response.json()
    if (data.code === 200 && data.data !== undefined) {
      pendingCount.value = data.data
    }
  } catch (error) {
    console.error('Error fetching pending count:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchImageAudits()
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.result = ''
  searchForm.status = ''
  pagination.page = 1
  fetchImageAudits()
}

const handlePreview = (row: ImageAudit) => {
  currentImage.value = row.imageUrl
  previewVisible.value = true
}

const handleAudit = (row: ImageAudit) => {
  currentAuditId.value = row.id
  auditReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!currentAuditId.value) return
  
  try {
    const response = await fetch(`/api/risk-control/image-audits/${currentAuditId.value}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: auditReason.value })
    })
    
    if (!response.ok) throw new Error('审核失败')
    
    toast.success('审核通过')
    auditDialogVisible.value = false
    fetchImageAudits()
    fetchPendingCount()
  } catch (error) {
    toast.error('审核通过失败')
    console.error('Error approving:', error)
  }
}

const handleReject = async () => {
  if (!currentAuditId.value) return
  
  if (!auditReason.value.trim()) {
    toast.warning('请输入拒绝原因')
    return
  }
  
  try {
    const response = await fetch(`/api/risk-control/image-audits/${currentAuditId.value}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: auditReason.value })
    })
    
    if (!response.ok) throw new Error('审核失败')
    
    toast.success('已拒绝')
    auditDialogVisible.value = false
    fetchImageAudits()
    fetchPendingCount()
  } catch (error) {
    toast.error('审核拒绝失败')
    console.error('Error rejecting:', error)
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleAddToBlacklist = async (row: ImageAudit) => {
  showConfirm(
    '加入黑名单',
    '确定要将该图片加入黑名单吗？',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/image-audits/${row.id}/blacklist`, {
          method: 'POST'
        })
        
        if (!response.ok) throw new Error('加入黑名单失败')
        
        toast.success('已加入黑名单')
        fetchImageAudits()
      } catch (error) {
        toast.error('加入黑名单失败')
        console.error('Error adding to blacklist:', error)
      }
    }
  )
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchImageAudits()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchImageAudits()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getResultColor = (result: string) => {
  const colorMap: Record<string, string> = {
    'passed': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-800',
    'pending': 'bg-yellow-100 text-yellow-800'
  }
  return colorMap[result] || 'bg-gray-100 text-gray-800'
}

const getResultLabel = (result: string) => {
  const option = resultOptions.find(opt => opt.value === result)
  return option?.label || result
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getConfidenceColor = (confidence: number) => {
  if (confidence >= 90) return 'text-green-600'
  if (confidence >= 70) return 'text-yellow-600'
  return 'text-red-600'
}

onMounted(() => {
  fetchImageAudits()
  fetchPendingCount()
})
</script>

<template>
  <div class="image-audits-page space-y-6">
    <Card>
      <CardHeader class="pb-4">
        <div class="flex justify-between items-center">
          <CardTitle class="text-xl">图片审核管理</CardTitle>
          <Badge v-if="pendingCount > 0" class="bg-red-100 text-red-800 px-3 py-1">
            待审核：{{ pendingCount }}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-6">
          <div class="w-[180px]">
            <Label class="text-sm font-medium mb-2 block">图片类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in typeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="w-[150px]">
            <Label class="text-sm font-medium mb-2 block">审核结果</Label>
            <Select v-model="searchForm.result">
              <SelectTrigger>
                <SelectValue placeholder="请选择结果" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in resultOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="w-[150px]">
            <Label class="text-sm font-medium mb-2 block">审核方式</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择方式" />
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
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">图片</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">结果</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">置信度</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">审核方式</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">原因</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[160px]">时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[220px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in tableData"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4">
                    <img
                      :src="row.imageUrl"
                      class="w-14 h-14 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                      alt=""
                      @click="handlePreview(row)"
                    />
                  </td>
                  <td class="p-4">{{ getTypeLabel(row.type) }}</td>
                  <td class="p-4">
                    <Badge :class="getResultColor(row.result)">
                      {{ getResultLabel(row.result) }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <span :class="['font-medium', getConfidenceColor(row.confidence)]">
                      {{ row.confidence }}%
                    </span>
                  </td>
                  <td class="p-4">
                    <Badge :class="row.status === 'auto' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'">
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                  </td>
                  <td class="p-4 text-muted-foreground truncate max-w-[150px]" :title="row.reason">
                    {{ row.reason || '-' }}
                  </td>
                  <td class="p-4 text-muted-foreground">{{ row.createdAt }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button variant="outline" size="sm" @click="handlePreview(row)">
                        <Eye class="h-4 w-4 mr-1" />
                        预览
                      </Button>
                      <Button
                        v-if="row.result === 'pending'"
                        class="bg-green-600 hover:bg-green-700"
                        size="sm"
                        @click="handleAudit(row)"
                      >
                        <Check class="h-4 w-4 mr-1" />
                        审核
                      </Button>
                      <Button variant="destructive" size="sm" @click="handleAddToBlacklist(row)">
                        <Ban class="h-4 w-4 mr-1" />
                        黑名单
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

    <Dialog v-model:open="previewVisible">
      <DialogContent class="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>图片预览</DialogTitle>
        </DialogHeader>
        <div class="flex justify-center py-4">
          <img
            :src="currentImage"
            class="max-w-full max-h-[600px] object-contain"
            alt=""
          />
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>人工审核</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label for="auditReason">审核意见</Label>
            <textarea
              id="auditReason"
              v-model="auditReason"
              rows="4"
              class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入审核意见（选填）"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button class="bg-green-600 hover:bg-green-700" @click="handleApprove">
            <Check class="h-4 w-4 mr-2" />
            通过
          </Button>
          <Button variant="destructive" @click="handleReject">
            <X class="h-4 w-4 mr-2" />
            拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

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
          <Button variant="destructive" @click="handleConfirm">
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
