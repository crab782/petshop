<script setup lang="ts">
defineOptions({
  name: 'AdminMerchants'
})

import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { getAllMerchants, updateMerchantStatus, deleteMerchant, auditMerchant, type Merchant } from '@/api/admin'
import { Search, RefreshCw, Check, X, Eye, Trash2, Home, Store, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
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

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const merchants = ref<Merchant[]>([])
const dialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const selectedMerchant = ref<Merchant | null>(null)
const rejectReason = ref('')
const selectedIds = ref<number[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredMerchants = ref<Merchant[]>([])

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  type: 'warning' as 'warning' | 'danger' | 'info' | 'success',
  onConfirm: () => {}
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待审核', variant: 'secondary' },
  approved: { label: '已通过', variant: 'default' },
  rejected: { label: '已拒绝', variant: 'destructive' }
}

const paginatedMerchants = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredMerchants.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const fetchMerchants = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/merchants')
    if (!response.ok) throw new Error('获取商家列表失败')
    const data = await response.json()
    merchants.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      status: merchant.status,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    toast.error('获取商家列表失败')
    console.error('Error fetching merchants:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = merchants.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      (m.phone && m.phone.includes(searchKeyword.value)) ||
      (m.contactPerson && m.contactPerson.toLowerCase().includes(keyword))
    )
  }
  if (statusFilter.value) {
    result = result.filter(m => m.status === statusFilter.value)
  }
  filteredMerchants.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const isMerchantSelected = (merchant: Merchant) => {
  return selectedIds.value.includes(merchant.id)
}

const toggleMerchantSelection = (merchant: Merchant) => {
  if (isMerchantSelected(merchant)) {
    selectedIds.value = selectedIds.value.filter(id => id !== merchant.id)
  } else {
    selectedIds.value.push(merchant.id)
  }
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === paginatedMerchants.value.length) {
    selectedIds.value = []
  } else {
    selectedIds.value = paginatedMerchants.value.map(m => m.id)
  }
}

const showConfirm = (title: string, message: string, type: 'warning' | 'danger' | 'info' | 'success', onConfirm: () => void) => {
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

const handleViewDetail = (row: Merchant) => {
  selectedMerchant.value = row
  dialogVisible.value = true
}

const handleApprove = async (row: Merchant) => {
  showConfirm(
    '审核确认',
    '确认通过该商家审核?',
    'success',
    async () => {
      try {
        const response = await fetch(`/api/admin/merchants/${row.id}/audit`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: 'approved' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('商家审核已通过')
        fetchMerchants()
        dialogVisible.value = false
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error approving merchant:', err)
      }
    }
  )
}

const handleReject = (row: Merchant) => {
  selectedMerchant.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  try {
    const response = await fetch(`/api/admin/merchants/${selectedMerchant.value!.id}/audit`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        status: 'rejected',
        reason: rejectReason.value 
      })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('已拒绝该商家')
    fetchMerchants()
    rejectDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error rejecting merchant:', error)
  }
}

const handleDelete = async (row: Merchant) => {
  showConfirm(
    '删除确认',
    `确定要删除商家 "${row.name}" 吗？`,
    'danger',
    async () => {
      try {
        const response = await fetch(`/api/admin/merchants/${row.id}`, {
          method: 'DELETE'
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('删除成功')
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error deleting merchant:', err)
      }
    }
  )
}

const handleBatchAudit = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要审核的商家')
    return
  }
  const pendingSelected = merchants.value.filter(m => selectedIds.value.includes(m.id) && m.status === 'pending')
  if (pendingSelected.length === 0) {
    toast.warning('选中的商家中没有待审核的')
    return
  }
  showConfirm(
    '批量审核',
    `确认通过选中的 ${pendingSelected.length} 个商家审核?`,
    'success',
    async () => {
      try {
        for (const merchant of pendingSelected) {
          const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'approved' })
          })
          if (!response.ok) throw new Error('操作失败')
        }
        toast.success('批量审核成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch auditing merchants:', err)
      }
    }
  )
}

const handleBatchEnable = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要启用的商家')
    return
  }
  showConfirm(
    '批量启用',
    `确认启用选中的 ${selectedIds.value.length} 个商家?`,
    'success',
    async () => {
      try {
        const response = await fetch('/api/admin/merchants/batch/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids: selectedIds.value, status: 'approved' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('批量启用成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch enabling merchants:', err)
      }
    }
  )
}

const handleBatchDisable = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要禁用的商家')
    return
  }
  showConfirm(
    '批量禁用',
    `确认禁用选中的 ${selectedIds.value.length} 个商家?`,
    'warning',
    async () => {
      try {
        const response = await fetch('/api/admin/merchants/batch/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids: selectedIds.value, status: 'disabled' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('批量禁用成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch disabling merchants:', err)
      }
    }
  )
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要删除的商家')
    return
  }
  showConfirm(
    '批量删除',
    `确定要删除选中的 ${selectedIds.value.length} 个商家吗?此操作不可恢复。`,
    'danger',
    async () => {
      try {
        const response = await fetch('/api/admin/merchants/batch', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids: selectedIds.value })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('批量删除成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch deleting merchants:', err)
      }
    }
  )
}

onMounted(() => {
  fetchMerchants()
})
</script>

<template>
  <div class="merchants-page space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground transition-colors">
        <Home class="h-4 w-4" />
      </router-link>
      <span>/</span>
      <span class="flex items-center text-foreground font-medium">
        <Store class="h-4 w-4 mr-1" />
        商家管理
      </span>
    </nav>

    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex-1 min-w-[250px]">
            <label class="text-sm font-medium mb-2 block">关键词搜索</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchKeyword"
                placeholder="请输入商家名称/联系人/手机号"
                class="pl-10"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          <div class="w-[180px]">
            <label class="text-sm font-medium mb-2 block">状态筛选</label>
            <Select v-model="statusFilter">
              <SelectTrigger>
                <SelectValue placeholder="全部状态" />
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

    <Card>
      <CardContent class="pt-6">
        <div class="flex items-center gap-4 mb-4 pb-4 border-b">
          <Button
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
            :disabled="selectedIds.length === 0"
            @click="handleBatchAudit"
          >
            <Check class="h-4 w-4 mr-2" />
            批量审核
          </Button>
          <Button
            variant="default"
            size="sm"
            :disabled="selectedIds.length === 0"
            @click="handleBatchEnable"
          >
            <Check class="h-4 w-4 mr-2" />
            批量启用
          </Button>
          <Button
            variant="default"
            size="sm"
            class="bg-yellow-600 hover:bg-yellow-700"
            :disabled="selectedIds.length === 0"
            @click="handleBatchDisable"
          >
            <X class="h-4 w-4 mr-2" />
            批量禁用
          </Button>
          <Button
            variant="destructive"
            size="sm"
            :disabled="selectedIds.length === 0"
            @click="handleBatchDelete"
          >
            <Trash2 class="h-4 w-4 mr-2" />
            批量删除
          </Button>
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
                  <th class="h-12 px-4 text-left align-middle font-medium w-[55px]">
                    <Checkbox
                      :model-value="selectedIds.length === paginatedMerchants.length && paginatedMerchants.length > 0"
                      @update:model-value="toggleSelectAll"
                    />
                  </th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">商家ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">商家名称</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">联系人</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[130px]">手机号</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[180px]">地址</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[180px]">创建时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[280px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="merchant in paginatedMerchants"
                  :key="merchant.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">
                    <Checkbox
                      :model-value="isMerchantSelected(merchant)"
                      @update:model-value="toggleMerchantSelection(merchant)"
                    />
                  </td>
                  <td class="p-4">{{ merchant.id }}</td>
                  <td class="p-4 font-medium">{{ merchant.name }}</td>
                  <td class="p-4 text-muted-foreground">{{ merchant.contactPerson || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ merchant.phone || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ merchant.address || '-' }}</td>
                  <td class="p-4">
                    <Badge
                      :variant="statusMap[merchant.status]?.variant || 'outline'"
                      :class="{
                        'bg-yellow-100 text-yellow-800 hover:bg-yellow-100': merchant.status === 'pending',
                        'bg-green-100 text-green-800 hover:bg-green-100': merchant.status === 'approved',
                        'bg-red-100 text-red-800 hover:bg-red-100': merchant.status === 'rejected'
                      }"
                    >
                      {{ statusMap[merchant.status]?.label || merchant.status }}
                    </Badge>
                  </td>
                  <td class="p-4 text-muted-foreground">{{ merchant.createTime }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2 flex-wrap">
                      <Button
                        v-if="merchant.status === 'pending'"
                        variant="default"
                        size="sm"
                        class="bg-green-600 hover:bg-green-700"
                        @click="handleApprove(merchant)"
                      >
                        <Check class="h-4 w-4 mr-1" />
                        通过
                      </Button>
                      <Button
                        v-if="merchant.status === 'pending'"
                        variant="destructive"
                        size="sm"
                        @click="handleReject(merchant)"
                      >
                        <X class="h-4 w-4 mr-1" />
                        拒绝
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        @click="handleViewDetail(merchant)"
                      >
                        <Eye class="h-4 w-4 mr-1" />
                        详情
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        @click="handleDelete(merchant)"
                      >
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="paginatedMerchants.length === 0 && !loading">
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
              :disabled="pagination.current === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current === 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ pagination.current }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages || 1 }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(pagination.current + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>商家详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedMerchant" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">商家ID</label>
              <p class="text-sm">{{ selectedMerchant.id }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">商家名称</label>
              <p class="text-sm">{{ selectedMerchant.name }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">联系人</label>
              <p class="text-sm">{{ selectedMerchant.contactPerson || '-' }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">手机号</label>
              <p class="text-sm">{{ selectedMerchant.phone || '-' }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">地址</label>
              <p class="text-sm">{{ selectedMerchant.address || '-' }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">描述</label>
              <p class="text-sm">{{ (selectedMerchant as any).description || '-' }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">状态</label>
              <div>
                <Badge
                  :variant="statusMap[selectedMerchant.status]?.variant || 'outline'"
                  :class="{
                    'bg-yellow-100 text-yellow-800 hover:bg-yellow-100': selectedMerchant.status === 'pending',
                    'bg-green-100 text-green-800 hover:bg-green-100': selectedMerchant.status === 'approved',
                    'bg-red-100 text-red-800 hover:bg-red-100': selectedMerchant.status === 'rejected'
                  }"
                >
                  {{ statusMap[selectedMerchant.status]?.label || selectedMerchant.status }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">评分</label>
              <p class="text-sm">{{ (selectedMerchant as any).rating || '-' }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">创建时间</label>
              <p class="text-sm">{{ selectedMerchant.createTime }}</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
          <Button
            v-if="selectedMerchant?.status === 'pending'"
            variant="default"
            class="bg-green-600 hover:bg-green-700"
            @click="handleApprove(selectedMerchant!)"
          >
            审核通过
          </Button>
          <Button
            v-if="selectedMerchant?.status === 'pending'"
            variant="destructive"
            @click="handleReject(selectedMerchant!)"
          >
            审核拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="rejectDialogVisible">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>拒绝原因</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">请填写拒绝原因</label>
            <textarea
              v-model="rejectReason"
              class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入拒绝原因"
              :rows="4"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="rejectDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="confirmReject">确认拒绝</Button>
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
          <Button
            :variant="confirmDialog.type === 'danger' ? 'destructive' : 'default'"
            :class="{ 'bg-green-600 hover:bg-green-700': confirmDialog.type === 'success' }"
            @click="handleConfirm"
          >
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
