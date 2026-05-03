<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">采购订单管理</span>
          <Button @click="handleCreate">
            <Plus class="w-4 h-4 mr-2" />
            创建订单
          </Button>
        </div>
      </template>

      <div class="grid grid-cols-4 gap-5 mb-4">
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <ShoppingCart class="w-4 h-4" />
            <span class="text-sm">总采购订单数</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.total }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Clock class="w-4 h-4" />
            <span class="text-sm">待审核订单数</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.pending }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Banknote class="w-4 h-4" />
            <span class="text-sm">本月采购金额</span>
          </div>
          <div class="text-2xl font-bold">¥{{ statistics.monthAmount.toFixed(2) }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle class="w-4 h-4" />
            <span class="text-sm">准时交付率</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.onTimeRate }}%</div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">订单编号</label>
          <Input v-model="searchForm.orderNo" placeholder="请输入订单编号" class="w-48" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">供应商</label>
          <Input v-model="searchForm.supplierName" placeholder="请输入供应商名称" class="w-48" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">状态</label>
          <Select v-model="searchForm.status">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">审核通过</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 w-12 border-b">
                <input type="checkbox" class="rounded border-gray-300" @change="handleSelectAll" />
              </th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">订单编号</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">供应商名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">采购商品</th>
              <th class="px-4 py-3 text-right text-sm font-medium border-b">订单金额</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">下单时间</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">预计交付日期</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">状态</th>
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
            <tr v-else-if="tableData.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
            </tr>
            <tr v-else v-for="row in tableData" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 border-b">
                <input type="checkbox" v-model="selectedRows" :value="row" class="rounded border-gray-300" />
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.orderNo }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.supplierName }}</td>
              <td class="px-4 py-3 text-sm border-b truncate max-w-xs">{{ row.productInfo }}</td>
              <td class="px-4 py-3 text-sm text-right border-b text-red-500 font-medium">¥{{ row.totalAmount.toFixed(2) }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.orderDate }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.expectedDeliveryDate }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.status === 'pending'" variant="secondary">待审核</Badge>
                <Badge v-else-if="row.status === 'approved'" variant="default" class="bg-green-500">审核通过</Badge>
                <Badge v-else-if="row.status === 'rejected'" variant="destructive">已驳回</Badge>
                <Badge v-else-if="row.status === 'completed'" variant="outline">已完成</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2 flex-wrap">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button v-if="row.status === 'pending'" variant="ghost" size="sm" class="text-green-600 hover:text-green-700" @click="handleApprove(row)">审核</Button>
                  <Button v-if="row.status === 'approved'" variant="ghost" size="sm" class="text-yellow-600 hover:text-yellow-700" @click="handleStockIn(row)">入库</Button>
                  <Button variant="ghost" size="sm" class="text-red-600 hover:text-red-700" @click="handleDelete(row)">删除</Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">
          共 {{ pagination.total }} 条记录
        </div>
        <div class="flex items-center gap-2">
          <select v-model="pagination.size" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchData">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchData()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="pagination.page++; fetchData()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>采购订单详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">订单编号</label>
            <p class="text-sm font-medium">{{ currentOrder.orderNo }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">供应商</label>
            <p class="text-sm font-medium">{{ currentOrder.supplierName }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">订单金额</label>
            <p class="text-sm font-medium text-red-500">¥{{ currentOrder.totalAmount.toFixed(2) }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">状态</label>
            <p>
              <Badge v-if="currentOrder.status === 'pending'" variant="secondary">待审核</Badge>
              <Badge v-else-if="currentOrder.status === 'approved'" variant="default" class="bg-green-500">审核通过</Badge>
              <Badge v-else-if="currentOrder.status === 'rejected'" variant="destructive">已驳回</Badge>
              <Badge v-else-if="currentOrder.status === 'completed'" variant="outline">已完成</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">下单时间</label>
            <p class="text-sm font-medium">{{ currentOrder.orderDate }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">预计交付日期</label>
            <p class="text-sm font-medium">{{ currentOrder.expectedDeliveryDate }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">实际交付日期</label>
            <p class="text-sm font-medium">{{ currentOrder.actualDeliveryDate || '-' }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">备注</label>
            <p class="text-sm font-medium">{{ currentOrder.remark || '-' }}</p>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t">
          <h4 class="text-sm font-medium mb-3">采购商品列表</h4>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-muted/50">
                  <th class="px-3 py-2 text-left text-sm font-medium border-b">商品名称</th>
                  <th class="px-3 py-2 text-left text-sm font-medium border-b">规格</th>
                  <th class="px-3 py-2 text-center text-sm font-medium border-b">数量</th>
                  <th class="px-3 py-2 text-right text-sm font-medium border-b">单价</th>
                  <th class="px-3 py-2 text-right text-sm font-medium border-b">小计</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in currentOrder.items" :key="item.id" class="hover:bg-muted/30">
                  <td class="px-3 py-2 text-sm border-b">{{ item.productName }}</td>
                  <td class="px-3 py-2 text-sm border-b">{{ item.specification }}</td>
                  <td class="px-3 py-2 text-sm text-center border-b">{{ item.quantity }}</td>
                  <td class="px-3 py-2 text-sm text-right border-b">¥{{ item.unitPrice.toFixed(2) }}</td>
                  <td class="px-3 py-2 text-sm text-right border-b">¥{{ item.subtotal.toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>采购订单审核</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">审核结果</label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2">
                <input type="radio" v-model="auditForm.approved" :value="true" class="rounded border-gray-300" />
                <span class="text-sm">通过</span>
              </label>
              <label class="flex items-center gap-2">
                <input type="radio" v-model="auditForm.approved" :value="false" class="rounded border-gray-300" />
                <span class="text-sm">驳回</span>
              </label>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">审核备注</label>
            <textarea v-model="auditForm.remark" rows="3" placeholder="请输入审核意见" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button @click="submitAudit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { ShoppingCart, Clock, Banknote, CheckCircle, Search, RefreshCw, Plus } from 'lucide-vue-next'
import { getPurchaseOrderList, approveOrder, stockInOrder, deleteOrder } from '@/api/erp/purchase'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const statistics = ref({
  total: 0,
  pending: 0,
  monthAmount: 0,
  onTimeRate: 95.5
})

const searchForm = reactive({
  orderNo: '',
  supplierName: '',
  status: '',
  dateRange: []
})

const tableData = ref([])
const loading = ref(false)
const selectedRows = ref([])

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const auditDialogVisible = ref(false)
const currentOrder = ref({
  orderNo: '',
  supplierName: '',
  totalAmount: 0,
  status: '',
  orderDate: '',
  expectedDeliveryDate: '',
  actualDeliveryDate: '',
  remark: '',
  items: []
})

const auditForm = reactive({
  orderId: null,
  approved: true,
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getPurchaseOrderList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.total = res.data.total
      statistics.value.pending = res.data.records.filter((item: any) => item.status === 'pending').length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.supplierName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...tableData.value]
  } else {
    selectedRows.value = []
  }
}

const handleViewDetail = async (row: any) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

const handleApprove = (row: any) => {
  auditForm.orderId = row.id
  auditForm.approved = true
  auditForm.remark = ''
  auditDialogVisible.value = true
}

const submitAudit = async () => {
  try {
    const res = await approveOrder({
      id: auditForm.orderId,
      approved: auditForm.approved,
      remark: auditForm.remark
    })
    if (res.code === 0) {
      toast.success('审核成功')
      auditDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    toast.error('审核失败')
  }
}

const handleStockIn = async (row: any) => {
  try {
    if (!confirm('确认对该订单进行入库操作吗？')) return
    const res = await stockInOrder({ id: row.id })
    if (res.code === 0) {
      toast.success('入库成功')
      fetchData()
    }
  } catch (error: any) {
    toast.error('入库失败')
  }
}

const handleDelete = async (row: any) => {
  try {
    if (!confirm('确认删除该订单吗？')) return
    const res = await deleteOrder({ id: row.id })
    if (res.code === 0) {
      toast.success('删除成功')
      fetchData()
    }
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const handleCreate = () => {
  toast.info('创建订单功能待实现')
}

onMounted(() => {
  fetchData()
})
</script>
