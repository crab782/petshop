<script setup lang="ts">
defineOptions({
  name: 'ShopAudit'
})

import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { getShopAuditList, approveShopAudit, rejectShopAudit, type ShopAudit } from '@/api/erp/shop-audit'
import { Check, X, Eye, Search, RefreshCw } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

const loading = ref(false)
const shops = ref<ShopAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedShop = ref<ShopAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ShopAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const auditStatusFilter = ref('')
const dateRange = ref<string[]>([])

const fetchShopAuditList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (auditStatusFilter.value) {
      params.auditStatus = auditStatusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopAuditList(params)
    shops.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺审核列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchShopAuditList()
}

const handleReset = () => {
  searchKeyword.value = ''
  auditStatusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchShopAuditList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchShopAuditList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchShopAuditList()
}

const handleSelectionChange = (rows: ShopAudit[]) => {
  selectedRows.value = rows
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的店铺')
    return
  }
  try {
    if (!confirm(`确认通过选中的 ${selectedRows.value.length} 家店铺审核？`)) {
      return
    }
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await approveShopAudit(row.id)
    }
    toast.success('批量审核已通过')
    fetchShopAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      toast.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的店铺')
    return
  }
  try {
    if (!confirm(`确认拒绝选中的 ${selectedRows.value.length} 家店铺？`)) {
      return
    }
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await rejectShopAudit(row.id, '批量审核拒绝')
    }
    toast.success('批量已拒绝')
    fetchShopAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      toast.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleViewDetail = (row: ShopAudit) => {
  selectedShop.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: ShopAudit) => {
  selectedShop.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedShop.value) return
  try {
    if (!confirm('确认通过该店铺审核？')) {
      return
    }
    auditLoading.value = true
    await approveShopAudit(selectedShop.value.id)
    toast.success('店铺审核已通过')
    fetchShopAuditList()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    if (err !== 'cancel') {
      toast.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  if (!selectedShop.value) return
  try {
    auditLoading.value = true
    await rejectShopAudit(selectedShop.value.id, rejectReason.value)
    toast.success('已拒绝该店铺')
    fetchShopAuditList()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'pending':
      return 'secondary'
    case 'approved':
      return 'default'
    case 'rejected':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审核'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    default:
      return status
  }
}

onMounted(() => {
  fetchShopAuditList()
})
</script>

<template>
  <div class="audit-page p-6 space-y-6">
    <div class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin" class="hover:underline">首页</router-link>
      <span>/</span>
      <span>店铺管理</span>
      <span>/</span>
      <span class="font-medium text-foreground">店铺审核</span>
    </div>

    <Card>
      <CardHeader class="py-4">
        <div class="flex flex-wrap items-center gap-3">
          <Input
            v-model="searchKeyword"
            placeholder="搜索店铺名称"
            class="max-w-[300px]"
            @keyup.enter="handleSearch"
          />
          
          <Select v-model="auditStatusFilter">
            <SelectTrigger class="max-w-[150px]">
              <SelectValue placeholder="审核状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已通过</SelectItem>
              <SelectItem value="rejected">已拒绝</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="date"
            v-model="dateRange[0]"
            placeholder="开始日期"
            class="max-w-[120px]"
          />
          <span class="text-muted-foreground">至</span>
          <Input
            type="date"
            v-model="dateRange[1]"
            placeholder="结束日期"
            class="max-w-[120px]"
          />

          <Button @click="handleSearch">
            <Search class="h-4 w-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-2" />
            重置
          </Button>
          
          <div class="flex items-center gap-2 ml-auto">
            <Button
              variant="success"
              :disabled="selectedRows.length === 0"
              :loading="auditLoading"
              @click="handleBatchApprove"
            >
              批量通过
            </Button>
            <Button
              variant="destructive"
              :disabled="selectedRows.length === 0"
              :loading="auditLoading"
              @click="handleBatchReject"
            >
              批量拒绝
            </Button>
          </div>
        </div>
      </CardHeader>
    </Card>

    <Card>
      <CardHeader class="py-4">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">店铺审核列表</CardTitle>
          <Button @click="fetchShopAuditList" :loading="loading">
            刷新列表
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[50px]">
                  <Checkbox
                    :checked="selectedRows.length === shops.length && shops.length > 0"
                    @update:checked="(checked) => {
                      if (checked) {
                        selectedRows = [...shops]
                      } else {
                        selectedRows = []
                      }
                    }"
                  />
                </TableHead>
                <TableHead class="w-[80px]">审核 ID</TableHead>
                <TableHead>店铺名称</TableHead>
                <TableHead class="w-[120px]">申请人</TableHead>
                <TableHead class="w-[130px]">联系电话</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[180px]">申请时间</TableHead>
                <TableHead class="w-[280px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="shop in shops" :key="shop.id" class="group">
                <TableCell>
                  <Checkbox
                    :checked="selectedRows.some(row => row.id === shop.id)"
                    @update:checked="(checked) => {
                      if (checked) {
                        selectedRows.push(shop)
                      } else {
                        selectedRows = selectedRows.filter(row => row.id !== shop.id)
                      }
                    }"
                  />
                </TableCell>
                <TableCell class="font-medium">{{ shop.id }}</TableCell>
                <TableCell>{{ shop.shopName }}</TableCell>
                <TableCell>{{ shop.applicantName }}</TableCell>
                <TableCell>{{ shop.applicantPhone || '-' }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusBadgeVariant(shop.auditStatus)">
                    {{ getStatusText(shop.auditStatus) }}
                  </Badge>
                </TableCell>
                <TableCell>{{ shop.createTime }}</TableCell>
                <TableCell>
                  <div class="flex items-center gap-2">
                    <Button
                      v-if="shop.auditStatus === 'pending'"
                      variant="success"
                      size="sm"
                      @click="handleAudit(shop)"
                    >
                      <Check class="h-4 w-4 mr-1" />
                      通过
                    </Button>
                    <Button
                      v-if="shop.auditStatus === 'pending'"
                      variant="destructive"
                      size="sm"
                      @click="handleAudit(shop)"
                    >
                      <X class="h-4 w-4 mr-1" />
                      拒绝
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      @click="handleViewDetail(shop)"
                    >
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div v-if="!loading && shops.length === 0" class="flex items-center justify-center py-10">
          <p class="text-muted-foreground">暂无店铺审核记录</p>
        </div>

        <div v-if="total > 0" class="flex items-center justify-end gap-2 mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  @click.prevent="handlePageChange(currentPage - 1)"
                  :class="{ 'pointer-events-none opacity-50': currentPage === 1 }"
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#">
                  {{ currentPage }} / {{ Math.ceil(total / pageSize) }}
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  @click.prevent="handlePageChange(currentPage + 1)"
                  :class="{ 'pointer-events-none opacity-50': currentPage >= Math.ceil(total / pageSize) }"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
          <Select v-model="pageSize" @update:model-value="handleSizeChange">
            <SelectTrigger class="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10/页</SelectItem>
              <SelectItem value="20">20/页</SelectItem>
              <SelectItem value="50">50/页</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>店铺详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedShop" class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>审核 ID</Label>
              <p class="text-sm">{{ selectedShop.id }}</p>
            </div>
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <p class="text-sm">{{ selectedShop.shopName }}</p>
            </div>
            <div class="space-y-1">
              <Label>申请人</Label>
              <p class="text-sm">{{ selectedShop.applicantName }}</p>
            </div>
            <div class="space-y-1">
              <Label>联系电话</Label>
              <p class="text-sm">{{ selectedShop.applicantPhone || '-' }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <Label>店铺地址</Label>
              <p class="text-sm">{{ selectedShop.shopAddress || '-' }}</p>
            </div>
            <div class="space-y-1">
              <Label>营业执照号</Label>
              <p class="text-sm">{{ selectedShop.businessLicense || '-' }}</p>
            </div>
            <div class="space-y-1">
              <Label>状态</Label>
              <Badge :variant="getStatusBadgeVariant(selectedShop.auditStatus)">
                {{ getStatusText(selectedShop.auditStatus) }}
              </Badge>
            </div>
            <div class="space-y-1 col-span-2">
              <Label>申请时间</Label>
              <p class="text-sm">{{ selectedShop.createTime }}</p>
            </div>
            <div v-if="selectedShop.auditTime" class="space-y-1 col-span-2">
              <Label>审核时间</Label>
              <p class="text-sm">{{ selectedShop.auditTime }}</p>
            </div>
            <div v-if="selectedShop.auditorName" class="space-y-1 col-span-2">
              <Label>审核人</Label>
              <p class="text-sm">{{ selectedShop.auditorName }}</p>
            </div>
            <div v-if="selectedShop.auditReason" class="space-y-1 col-span-2">
              <Label>拒绝原因</Label>
              <p class="text-sm">{{ selectedShop.auditReason }}</p>
            </div>
          </div>

          <div v-if="selectedShop.licenseImage" class="space-y-2">
            <Label>营业执照</Label>
            <img
              :src="selectedShop.licenseImage"
              alt="营业执照"
              class="max-w-full max-h-[300px] object-contain rounded-md border"
            />
          </div>

          <div v-if="selectedShop.otherQualifications && selectedShop.otherQualifications.length > 0" class="space-y-2">
            <Label>其他资质</Label>
            <div class="flex flex-wrap gap-2">
              <img
                v-for="(img, index) in selectedShop.otherQualifications"
                :key="index"
                :src="img"
                :alt="`资质${index + 1}`"
                class="w-[150px] h-[150px] object-contain rounded-md border"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button @click="detailDialogVisible = false">关闭</Button>
          <Button
            v-if="selectedShop?.auditStatus === 'pending'"
            variant="success"
            :loading="auditLoading"
            @click="handleApprove"
          >
            审核通过
          </Button>
          <Button
            v-if="selectedShop?.auditStatus === 'pending'"
            variant="destructive"
            :loading="auditLoading"
            @click="handleAudit(selectedShop!)"
          >
            审核拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>店铺审核</DialogTitle>
        </DialogHeader>
        <div v-if="selectedShop" class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>审核 ID</Label>
              <p class="text-sm">{{ selectedShop.id }}</p>
            </div>
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <p class="text-sm">{{ selectedShop.shopName }}</p>
            </div>
            <div class="space-y-1">
              <Label>申请人</Label>
              <p class="text-sm">{{ selectedShop.applicantName }}</p>
            </div>
            <div class="space-y-1">
              <Label>联系电话</Label>
              <p class="text-sm">{{ selectedShop.applicantPhone || '-' }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <Label>店铺地址</Label>
              <p class="text-sm">{{ selectedShop.shopAddress || '-' }}</p>
            </div>
            <div class="space-y-1">
              <Label>营业执照号</Label>
              <p class="text-sm">{{ selectedShop.businessLicense || '-' }}</p>
            </div>
          </div>

          <div v-if="selectedShop.licenseImage" class="space-y-2">
            <Label>营业执照</Label>
            <img
              :src="selectedShop.licenseImage"
              alt="营业执照"
              class="max-w-full max-h-[300px] object-contain rounded-md border"
            />
          </div>

          <div class="space-y-2">
            <Label for="reject-reason">拒绝原因</Label>
            <Textarea
              id="reject-reason"
              v-model="rejectReason"
              placeholder="请输入拒绝原因（审核拒绝时必填）"
              :rows="3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button @click="auditDialogVisible = false">取消</Button>
          <Button
            variant="success"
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
  </div>
</template>

<style scoped>
.audit-page {
  background-color: hsl(var(--background));
}
</style>
