<script setup lang="ts">
defineOptions({
  name: 'MerchantAudit'
})

import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { getPendingMerchants, auditMerchant, type Merchant } from '@/api/admin'
import { Check, X, Eye, Search } from 'lucide-vue-next'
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
const merchants = ref<Merchant[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedMerchant = ref<Merchant | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedIds = ref<number[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  type: 'warning' as 'warning' | 'danger' | 'info' | 'success',
  onConfirm: () => {}
})

const filteredMerchants = ref<Merchant[]>([])

const paginatedMerchants = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredMerchants.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(total.value / pageSize.value)
})

const fetchPendingMerchants = async () => {
  loading.value = true
  try {
    const url = new URL('/api/admin/merchants/pending', window.location.origin)
    url.searchParams.append('page', currentPage.value.toString())
    url.searchParams.append('pageSize', pageSize.value.toString())
    if (searchKeyword.value) {
      url.searchParams.append('keyword', searchKeyword.value)
    }
    const response = await fetch(url)
    if (!response.ok) throw new Error('获取待审核商家列表失败')
    const data = await response.json()
    merchants.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
    }))
    filteredMerchants.value = merchants.value
    total.value = merchants.value.length
  } catch (error) {
    toast.error('获取待审核商家列表失败')
    console.error('Error fetching pending merchants:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filteredMerchants.value = merchants.value.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      (m.contactPerson && m.contactPerson.toLowerCase().includes(keyword)) ||
      (m.phone && m.phone.includes(searchKeyword.value))
    )
  } else {
    filteredMerchants.value = merchants.value
  }
  total.value = filteredMerchants.value.length
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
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

const handleBatchApprove = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要操作的商家')
    return
  }
  showConfirm(
    '批量审核确认',
    `确认通过选中的 ${selectedIds.value.length} 家商家审核?`,
    'success',
    async () => {
      auditLoading.value = true
      try {
        for (const merchant of merchants.value.filter(m => selectedIds.value.includes(m.id))) {
          const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'approved' })
          })
          if (!response.ok) throw new Error('操作失败')
        }
        toast.success('批量审核已通过')
        selectedIds.value = []
        fetchPendingMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch approving merchants:', err)
      } finally {
        auditLoading.value = false
      }
    }
  )
}

const handleBatchReject = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要操作的商家')
    return
  }
  showConfirm(
    '批量审核确认',
    `确认拒绝选中的 ${selectedIds.value.length} 家商家?`,
    'warning',
    async () => {
      auditLoading.value = true
      try {
        for (const merchant of merchants.value.filter(m => selectedIds.value.includes(m.id))) {
          const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'rejected' })
          })
          if (!response.ok) throw new Error('操作失败')
        }
        toast.success('批量已拒绝')
        selectedIds.value = []
        fetchPendingMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch rejecting merchants:', err)
      } finally {
        auditLoading.value = false
      }
    }
  )
}

const handleViewDetail = (row: Merchant) => {
  selectedMerchant.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: Merchant) => {
  selectedMerchant.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedMerchant.value) return
  showConfirm(
    '审核确认',
    '确认通过该商家审核?',
    'success',
    async () => {
      auditLoading.value = true
      try {
        const response = await fetch(`/api/admin/merchants/${selectedMerchant.value.id}/audit`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: 'approved' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('商家审核已通过')
        fetchPendingMerchants()
        auditDialogVisible.value = false
        detailDialogVisible.value = false
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error approving merchant:', err)
      } finally {
        auditLoading.value = false
      }
    }
  )
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  if (!selectedMerchant.value) return
  try {
    auditLoading.value = true
    const response = await fetch(`/api/admin/merchants/${selectedMerchant.value.id}/audit`, {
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
    fetchPendingMerchants()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error rejecting merchant:', error)
  } finally {
    auditLoading.value = false
  }
}

onMounted(() => {
  fetchPendingMerchants()
})
</script>

<template>
  <div class="audit-page space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin" class="flex items-center hover:text-foreground transition-colors">
        首页
      </router-link>
      <span>/</span>
      <span class="text-foreground font-medium">
        商家审核
      </span>
    </nav>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex-1 min-w-[250px]">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchKeyword"
                placeholder="搜索商家名称"
                class="pl-10"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          <Button @click="handleSearch">
            <Search class="h-4 w-4 mr-2" />
            搜索
          </Button>
          <div class="flex gap-2 ml-auto">
            <Button
              variant="default"
              class="bg-green-600 hover:bg-green-700"
              :disabled="selectedIds.length === 0"
              :loading="auditLoading"
              @click="handleBatchApprove"
            >
              <Check class="h-4 w-4 mr-2" />
              批量通过
            </Button>
            <Button
              variant="destructive"
              :disabled="selectedIds.length === 0"
              :loading="auditLoading"
              @click="handleBatchReject"
            >
              <X class="h-4 w-4 mr-2" />
              批量拒绝
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-4">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">待审核商家列表</CardTitle>
          <Button @click="fetchPendingMerchants" :loading="loading">
            <Search class="h-4 w-4 mr-2" />
            刷新列表
          </Button>
        </div>
      </CardHeader>
      <CardContent>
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
                  <th class="h-12 px-4 text-left align-middle font-medium w-[130px]">电话</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[180px]">申请时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[300px]">操作</th>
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
                  <td class="p-4 text-muted-foreground">{{ merchant.createTime }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2 flex-wrap">
                      <Button
                        variant="default"
                        size="sm"
                        class="bg-green-600 hover:bg-green-700"
                        @click="handleAudit(merchant)"
                      >
                        <Check class="h-4 w-4 mr-1" />
                        审核通过
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        @click="handleAudit(merchant)"
                      >
                        <X class="h-4 w-4 mr-1" />
                        审核拒绝
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        @click="handleViewDetail(merchant)"
                      >
                        <Eye class="h-4 w-4 mr-1" />
                        查看详情
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="paginatedMerchants.length === 0 && !loading">
                  <td colspan="7" class="p-8 text-center text-muted-foreground">
                    暂无待审核商家
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <select
              v-model="pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handleSizeChange(pageSize)"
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
              :disabled="currentPage === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage === 1"
              @click="handlePageChange(currentPage - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ currentPage }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages || 1 }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage >= totalPages"
              @click="handlePageChange(currentPage + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="sm:max-w-[600px]">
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
              <label class="text-sm font-medium text-muted-foreground">电话</label>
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
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">申请时间</label>
              <p class="text-sm">{{ selectedMerchant.createTime }}</p>
            </div>
          </div>
          <div v-if="(selectedMerchant as any).licenseImage" class="space-y-2">
            <h4 class="text-sm font-medium text-muted-foreground">营业执照</h4>
            <img
              :src="(selectedMerchant as any).licenseImage"
              alt="License"
              class="max-w-full max-h-[300px] rounded-md border"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button
            variant="default"
            class="bg-green-600 hover:bg-green-700"
            :loading="auditLoading"
            @click="handleApprove"
          >
            审核通过
          </Button>
          <Button
            variant="destructive"
            :loading="auditLoading"
            @click="handleAudit(selectedMerchant!)"
          >
            审核拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>商家审核</DialogTitle>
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
              <label class="text-sm font-medium text-muted-foreground">电话</label>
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
          </div>
          <div v-if="(selectedMerchant as any).licenseImage" class="space-y-2">
            <h4 class="text-sm font-medium text-muted-foreground">营业执照</h4>
            <img
              :src="(selectedMerchant as any).licenseImage"
              alt="License"
              class="max-w-full max-h-[300px] rounded-md border"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">拒绝原因</label>
            <textarea
              v-model="rejectReason"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入拒绝原因（审核拒绝时必填）"
              :rows="3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button
            variant="default"
            class="bg-green-600 hover:bg-green-700"
            :loading="auditLoading"
            @click="handleApprove"
          >
            通过
          </Button>
          <Button
            variant="destructive"
            :loading="auditLoading"
            @click="handleReject"
          >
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
