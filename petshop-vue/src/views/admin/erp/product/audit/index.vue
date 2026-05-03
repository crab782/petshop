<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>商品管理</span>
      <span>/</span>
      <span class="text-foreground">商品审核</span>
    </div>

    <Card class="mb-4">
      <div class="flex flex-wrap gap-4 p-4">
        <div class="flex items-center gap-2">
          <Input v-model="searchKeyword" placeholder="搜索商品名称" class="w-64" @keyup.enter="handleSearch" />
        </div>
        <Select v-model="auditTypeFilter">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="审核类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="listing">上架审核</SelectItem>
            <SelectItem value="delisting">下架审核</SelectItem>
            <SelectItem value="modification">修改审核</SelectItem>
            <SelectItem value="price">价格审核</SelectItem>
          </SelectContent>
        </Select>
        <Select v-model="statusFilter">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">待审核</SelectItem>
            <SelectItem value="approved">已通过</SelectItem>
            <SelectItem value="rejected">已驳回</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="handleSearch">
          <Search class="w-4 h-4 mr-2" />
          搜索
        </Button>
        <Button variant="outline" @click="handleReset">
          <RefreshCw class="w-4 h-4 mr-2" />
          重置
        </Button>
      </div>
    </Card>

    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">商品审核列表</span>
          <div class="flex gap-2">
            <Button variant="outline" @click="handleBatchApprove" :disabled="selectedRows.length === 0">
              <CheckCircle class="w-4 h-4 mr-2" />
              批量通过
            </Button>
            <Button variant="outline" @click="handleBatchReject" :disabled="selectedRows.length === 0">
              <XCircle class="w-4 h-4 mr-2" />
              批量驳回
            </Button>
            <Button @click="fetchProductAuditList" :disabled="loading">刷新列表</Button>
          </div>
        </div>
      </template>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 w-12 border-b">
                <input type="checkbox" class="rounded border-gray-300" @change="handleSelectAll" />
              </th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">ID</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商家</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">审核类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">提交时间</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">审核人</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                <div class="flex items-center justify-center">
                  <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  加载中...
                </div>
              </td>
            </tr>
            <tr v-else-if="products.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">暂无审核记录</td>
            </tr>
            <tr v-else v-for="row in products" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 border-b">
                <input type="checkbox" v-model="selectedRows" :value="row" class="rounded border-gray-300" />
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.id }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productName }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.merchantName }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge variant="outline">{{ getAuditTypeText(row.auditType) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.submitTime }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="getStatusVariant(row.status)">{{ getStatusText(row.status) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.auditor || '-' }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button size="sm" variant="outline" @click="handleViewDetail(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                  <Button v-if="row.status === 'pending'" size="sm" @click="handleApprove(row)">
                    <CheckCircle class="w-4 h-4 mr-1" />
                    通过
                  </Button>
                  <Button v-if="row.status === 'pending'" size="sm" variant="destructive" @click="handleReject(row)">
                    <XCircle class="w-4 h-4 mr-1" />
                    驳回
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">共 {{ total }} 条记录</div>
        <div class="flex items-center gap-2">
          <select v-model="pageSize" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchProductAuditList">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="currentPage--; fetchProductAuditList()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="currentPage * pageSize >= total" @click="currentPage++; fetchProductAuditList()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>审核详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedProduct" class="space-y-4">
          <div class="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品 ID</label>
              <p class="text-sm font-medium">{{ selectedProduct.productId }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品名称</label>
              <p class="text-sm font-medium">{{ selectedProduct.productName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <p class="text-sm font-medium">{{ selectedProduct.merchantName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">审核类型</label>
              <p>
                <Badge variant="outline">{{ getAuditTypeText(selectedProduct.auditType) }}</Badge>
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">提交时间</label>
              <p class="text-sm font-medium">{{ selectedProduct.submitTime }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <p>
                <Badge :variant="getStatusVariant(selectedProduct.status)">{{ getStatusText(selectedProduct.status) }}</Badge>
              </p>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">变更内容</label>
            <div class="p-4 rounded-lg border bg-muted/30">
              <div v-if="selectedProduct.auditType === 'modification'" class="space-y-3">
                <div v-for="change in selectedProduct.changes" :key="change.field" class="grid grid-cols-3 gap-2">
                  <div>
                    <span class="text-xs text-muted-foreground">{{ change.fieldName }}</span>
                    <p class="text-sm line-through text-red-500">{{ change.oldValue || '无' }}</p>
                  </div>
                  <div class="flex items-center justify-center">
                    <ArrowRight class="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <span class="text-xs text-muted-foreground">新值</span>
                    <p class="text-sm text-green-500">{{ change.newValue || '无' }}</p>
                  </div>
                </div>
              </div>
              <div v-else-if="selectedProduct.auditType === 'price'" class="space-y-3">
                <div class="grid grid-cols-3 gap-2">
                  <div>
                    <span class="text-xs text-muted-foreground">原价格</span>
                    <p class="text-sm line-through text-red-500">¥{{ selectedProduct.oldPrice?.toFixed(2) }}</p>
                  </div>
                  <div class="flex items-center justify-center">
                    <ArrowRight class="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <span class="text-xs text-muted-foreground">新价格</span>
                    <p class="text-sm text-green-500">¥{{ selectedProduct.newPrice?.toFixed(2) }}</p>
                  </div>
                </div>
              </div>
              <div v-else class="text-sm text-muted-foreground">
                {{ selectedProduct.auditType === 'listing' ? '商品上架申请' : '商品下架申请' }}
              </div>
            </div>
          </div>

          <div v-if="selectedProduct.status !== 'pending'" class="space-y-2">
            <label class="text-sm font-medium">审核信息</label>
            <div class="p-4 rounded-lg border bg-muted/30">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">审核人</label>
                  <p class="text-sm font-medium">{{ selectedProduct.auditor }}</p>
                </div>
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">审核时间</label>
                  <p class="text-sm font-medium">{{ selectedProduct.auditTime }}</p>
                </div>
                <div class="space-y-1 col-span-2">
                  <label class="text-xs text-muted-foreground">审核意见</label>
                  <p class="text-sm font-medium">{{ selectedProduct.auditComment || '无' }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="selectedProduct.description" class="space-y-2">
            <label class="text-sm font-medium">申请说明</label>
            <p class="text-sm p-4 rounded-lg border bg-muted/30">{{ selectedProduct.description }}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <template v-if="selectedProduct?.status === 'pending'">
            <Button variant="destructive" @click="handleRejectFromDetail">驳回</Button>
            <Button @click="handleApproveFromDetail">通过</Button>
          </template>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="rejectDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>驳回原因</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">驳回原因 <span class="text-red-500">*</span></label>
            <textarea v-model="rejectForm.auditComment" rows="4" placeholder="请输入驳回原因" maxlength="200" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="rejectDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="handleRejectSubmit" :disabled="formLoading">确认驳回</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="batchRejectDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>批量驳回</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <p class="text-sm text-muted-foreground">已选择 {{ selectedRows.length }} 条记录进行批量驳回</p>
          <div class="space-y-2">
            <label class="text-sm font-medium">驳回原因 <span class="text-red-500">*</span></label>
            <textarea v-model="batchRejectForm.auditComment" rows="4" placeholder="请输入驳回原因" maxlength="200" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="batchRejectDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="handleBatchRejectSubmit" :disabled="formLoading">确认驳回</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, CheckCircle, XCircle, Eye, ArrowRight } from 'lucide-vue-next'
import {
  getProductAuditList,
  approveProduct,
  rejectProduct,
  batchApproveProducts,
  batchRejectProducts,
  type ProductAudit
} from '@/api/erp/product-audit'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const loading = ref(false)
const products = ref<ProductAudit[]>([])
const detailDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const batchRejectDialogVisible = ref(false)
const selectedProduct = ref<ProductAudit | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const auditTypeFilter = ref('')
const statusFilter = ref('')

const rejectForm = ref({
  id: 0,
  auditComment: ''
})

const batchRejectForm = ref({
  auditComment: ''
})

const fetchProductAuditList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (auditTypeFilter.value) params.auditType = auditTypeFilter.value
    if (statusFilter.value) params.status = statusFilter.value
    
    const res = await getProductAuditList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取审核列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductAuditList()
}

const handleReset = () => {
  searchKeyword.value = ''
  auditTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchProductAuditList()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...products.value]
  } else {
    selectedRows.value = []
  }
}

const handleViewDetail = (row: ProductAudit) => {
  selectedProduct.value = row
  detailDialogVisible.value = true
}

const handleApprove = async (row: ProductAudit) => {
  try {
    await approveProduct(row.id, { auditComment: '' })
    toast.success('审核通过')
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  }
}

const handleReject = (row: ProductAudit) => {
  selectedProduct.value = row
  rejectForm.value = {
    id: row.id,
    auditComment: ''
  }
  rejectDialogVisible.value = true
}

const handleRejectSubmit = async () => {
  if (!rejectForm.value.auditComment.trim()) {
    toast.warning('请输入驳回原因')
    return
  }
  
  try {
    formLoading.value = true
    await rejectProduct(rejectForm.value.id, {
      auditComment: rejectForm.value.auditComment
    })
    toast.success('已驳回')
    rejectDialogVisible.value = false
    detailDialogVisible.value = false
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleApproveFromDetail = async () => {
  if (!selectedProduct.value) return
  
  try {
    await approveProduct(selectedProduct.value.id, { auditComment: '' })
    toast.success('审核通过')
    detailDialogVisible.value = false
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  }
}

const handleRejectFromDetail = () => {
  if (!selectedProduct.value) return
  
  rejectForm.value = {
    id: selectedProduct.value.id,
    auditComment: ''
  }
  rejectDialogVisible.value = true
}

const handleBatchApprove = async () => {
  if (!confirm(`确定要批量通过 ${selectedRows.value.length} 条记录吗？`)) return
  
  try {
    const ids = selectedRows.value.map(row => row.id)
    await batchApproveProducts({ ids, auditComment: '' })
    toast.success('批量审核通过')
    selectedRows.value = []
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  }
}

const handleBatchReject = () => {
  batchRejectForm.value.auditComment = ''
  batchRejectDialogVisible.value = true
}

const handleBatchRejectSubmit = async () => {
  if (!batchRejectForm.value.auditComment.trim()) {
    toast.warning('请输入驳回原因')
    return
  }
  
  try {
    formLoading.value = true
    const ids = selectedRows.value.map(row => row.id)
    await batchRejectProducts({
      ids,
      auditComment: batchRejectForm.value.auditComment
    })
    toast.success('批量驳回成功')
    batchRejectDialogVisible.value = false
    selectedRows.value = []
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'pending': return 'secondary'
    case 'approved': return 'default'
    case 'rejected': return 'destructive'
    default: return 'outline'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return '待审核'
    case 'approved': return '已通过'
    case 'rejected': return '已驳回'
    default: return status
  }
}

const getAuditTypeText = (type: string) => {
  switch (type) {
    case 'listing': return '上架审核'
    case 'delisting': return '下架审核'
    case 'modification': return '修改审核'
    case 'price': return '价格审核'
    default: return type
  }
}

onMounted(() => {
  fetchProductAuditList()
})
</script>
