<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>商品管理</span>
      <span>/</span>
      <span class="text-foreground">价格管理</span>
    </div>

    <Card class="mb-4">
      <div class="flex flex-wrap gap-4 p-4">
        <div class="flex items-center gap-2">
          <Input v-model="searchKeyword" placeholder="搜索商品名称" class="w-64" @keyup.enter="handleSearch" />
        </div>
        <Select v-model="priceTypeFilter">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="价格类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cost">成本价</SelectItem>
            <SelectItem value="wholesale">批发价</SelectItem>
            <SelectItem value="retail">零售价</SelectItem>
            <SelectItem value="promotion">促销价</SelectItem>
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
          <span class="text-lg font-semibold">价格管理列表</span>
          <div class="flex gap-2">
            <Button variant="outline" @click="handleBatchApprove" :disabled="selectedRows.length === 0">
              <CheckCircle class="w-4 h-4 mr-2" />
              批量审核
            </Button>
            <Button @click="fetchProductPriceList" :disabled="loading">刷新列表</Button>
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
              <th class="px-4 py-3 text-left text-sm font-medium border-b">价格类型</th>
              <th class="px-4 py-3 text-right text-sm font-medium border-b">原价格</th>
              <th class="px-4 py-3 text-right text-sm font-medium border-b">新价格</th>
              <th class="px-4 py-3 text-right text-sm font-medium border-b">价格变动</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">生效日期</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="11" class="px-4 py-8 text-center text-muted-foreground">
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
              <td colspan="11" class="px-4 py-8 text-center text-muted-foreground">暂无价格管理记录</td>
            </tr>
            <tr v-else v-for="row in products" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 border-b">
                <input type="checkbox" v-model="selectedRows" :value="row" class="rounded border-gray-300" />
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.id }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productName }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.merchantName }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge variant="outline">{{ getPriceTypeText(row.priceType) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm text-right border-b">¥{{ row.oldPrice.toFixed(2) }}</td>
              <td class="px-4 py-3 text-sm text-right border-b font-medium">¥{{ row.newPrice.toFixed(2) }}</td>
              <td class="px-4 py-3 text-sm text-right border-b">
                <span :class="row.priceChange >= 0 ? 'text-red-500' : 'text-green-500'">
                  {{ row.priceChange >= 0 ? '+' : '' }}{{ row.priceChange.toFixed(2) }}%
                </span>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.effectiveDate }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="getStatusVariant(row.status)">{{ getStatusText(row.status) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button v-if="row.status === 'pending'" size="sm" @click="handleApprove(row)">
                    <CheckCircle class="w-4 h-4 mr-1" />
                    审核
                  </Button>
                  <Button size="sm" variant="outline" @click="handleViewHistory(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    历史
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
          <select v-model="pageSize" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchProductPriceList">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="currentPage--; fetchProductPriceList()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="currentPage * pageSize >= total" @click="currentPage++; fetchProductPriceList()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="approveDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>价格审核</DialogTitle>
        </DialogHeader>
        <div v-if="selectedProduct" class="space-y-4">
          <div class="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品名称</label>
              <p class="text-sm font-medium">{{ selectedProduct.productName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <p class="text-sm font-medium">{{ selectedProduct.merchantName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">原价格</label>
              <p class="text-sm font-medium">¥{{ selectedProduct.oldPrice.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">新价格</label>
              <p class="text-sm font-medium">¥{{ selectedProduct.newPrice.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">价格变动</label>
              <p class="text-sm font-medium" :class="selectedProduct.priceChange >= 0 ? 'text-red-500' : 'text-green-500'">
                {{ selectedProduct.priceChange >= 0 ? '+' : '' }}{{ selectedProduct.priceChange.toFixed(2) }}%
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">生效日期</label>
              <p class="text-sm font-medium">{{ selectedProduct.effectiveDate }}</p>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">审核意见</label>
            <textarea v-model="approveForm.reviewComment" rows="3" placeholder="请输入审核意见（选填）" maxlength="200" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="approveDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="handleReject" :disabled="formLoading">驳回</Button>
          <Button @click="handleApproveSubmit" :disabled="formLoading">通过</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="historyDialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>价格变更历史</DialogTitle>
        </DialogHeader>
        <div v-if="selectedProduct" class="space-y-4">
          <div class="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品名称</label>
              <p class="text-sm font-medium">{{ selectedProduct.productName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <p class="text-sm font-medium">{{ selectedProduct.merchantName }}</p>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-muted/50">
                  <th class="px-4 py-3 text-left text-sm font-medium border-b">变更日期</th>
                  <th class="px-4 py-3 text-left text-sm font-medium border-b">价格类型</th>
                  <th class="px-4 py-3 text-right text-sm font-medium border-b">原价格</th>
                  <th class="px-4 py-3 text-right text-sm font-medium border-b">新价格</th>
                  <th class="px-4 py-3 text-left text-sm font-medium border-b">操作人</th>
                  <th class="px-4 py-3 text-left text-sm font-medium border-b">状态</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="history in priceHistory" :key="history.id" class="hover:bg-muted/30">
                  <td class="px-4 py-3 text-sm border-b">{{ history.changeDate }}</td>
                  <td class="px-4 py-3 text-sm border-b">
                    <Badge variant="outline">{{ getPriceTypeText(history.priceType) }}</Badge>
                  </td>
                  <td class="px-4 py-3 text-sm text-right border-b">¥{{ history.oldPrice.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-sm text-right border-b">¥{{ history.newPrice.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-sm border-b">{{ history.operator }}</td>
                  <td class="px-4 py-3 text-sm border-b">
                    <Badge :variant="getStatusVariant(history.status)">{{ getStatusText(history.status) }}</Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="historyDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="batchApproveDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>批量审核</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <p class="text-sm text-muted-foreground">已选择 {{ selectedRows.length }} 条记录进行批量审核</p>
          <div class="space-y-2">
            <label class="text-sm font-medium">审核意见</label>
            <textarea v-model="batchApproveForm.reviewComment" rows="3" placeholder="请输入审核意见（选填）" maxlength="200" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="batchApproveDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="handleBatchReject" :disabled="formLoading">批量驳回</Button>
          <Button @click="handleBatchApproveSubmit" :disabled="formLoading">批量通过</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, CheckCircle, Eye } from 'lucide-vue-next'
import {
  getProductPriceList,
  approvePriceChange,
  rejectPriceChange,
  batchApprovePriceChanges,
  batchRejectPriceChanges,
  getPriceChangeHistory,
  type ProductPrice
} from '@/api/erp/product-price'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const loading = ref(false)
const products = ref<ProductPrice[]>([])
const approveDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const batchApproveDialogVisible = ref(false)
const selectedProduct = ref<ProductPrice | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductPrice[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const priceTypeFilter = ref('')
const statusFilter = ref('')

const priceHistory = ref<any[]>([])

const approveForm = ref({
  id: 0,
  reviewComment: ''
})

const batchApproveForm = ref({
  reviewComment: ''
})

const fetchProductPriceList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (priceTypeFilter.value) params.priceType = priceTypeFilter.value
    if (statusFilter.value) params.status = statusFilter.value
    
    const res = await getProductPriceList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取价格管理列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductPriceList()
}

const handleReset = () => {
  searchKeyword.value = ''
  priceTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchProductPriceList()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...products.value]
  } else {
    selectedRows.value = []
  }
}

const handleApprove = (row: ProductPrice) => {
  selectedProduct.value = row
  approveForm.value = {
    id: row.id,
    reviewComment: ''
  }
  approveDialogVisible.value = true
}

const handleViewHistory = async (row: ProductPrice) => {
  selectedProduct.value = row
  try {
    const res = await getPriceChangeHistory(row.productId)
    priceHistory.value = res.data || []
  } catch {
    toast.error('获取价格历史失败')
  }
  historyDialogVisible.value = true
}

const handleApproveSubmit = async () => {
  try {
    formLoading.value = true
    await approvePriceChange(approveForm.value.id, {
      reviewComment: approveForm.value.reviewComment
    })
    toast.success('审核通过')
    approveDialogVisible.value = false
    fetchProductPriceList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleReject = async () => {
  try {
    formLoading.value = true
    await rejectPriceChange(approveForm.value.id, {
      reviewComment: approveForm.value.reviewComment
    })
    toast.success('已驳回')
    approveDialogVisible.value = false
    fetchProductPriceList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleBatchApprove = () => {
  batchApproveForm.value.reviewComment = ''
  batchApproveDialogVisible.value = true
}

const handleBatchApproveSubmit = async () => {
  try {
    formLoading.value = true
    const ids = selectedRows.value.map(row => row.id)
    await batchApprovePriceChanges({
      ids,
      reviewComment: batchApproveForm.value.reviewComment
    })
    toast.success('批量审核通过')
    batchApproveDialogVisible.value = false
    selectedRows.value = []
    fetchProductPriceList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleBatchReject = async () => {
  try {
    formLoading.value = true
    const ids = selectedRows.value.map(row => row.id)
    await batchRejectPriceChanges({
      ids,
      reviewComment: batchApproveForm.value.reviewComment
    })
    toast.success('批量驳回成功')
    batchApproveDialogVisible.value = false
    selectedRows.value = []
    fetchProductPriceList()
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

const getPriceTypeText = (type: string) => {
  switch (type) {
    case 'cost': return '成本价'
    case 'wholesale': return '批发价'
    case 'retail': return '零售价'
    case 'promotion': return '促销价'
    default: return type
  }
}

onMounted(() => {
  fetchProductPriceList()
})
</script>
