<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { RefreshCw, Plus, Search, Download, Eye, Edit, Delete, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Label from '@/components/ui/label/Label.vue'

interface SalesOrder {
  id: number
  orderNo: string
  customerName: string
  totalAmount: number
  status: string
  createTime: string
  paymentMethod?: string
  remark?: string
}

const loading = ref(false)
const salesOrders = ref<SalesOrder[]>([])
const dialogVisible = ref(false)
const currentOrder = ref<SalesOrder | null>(null)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  orderNo: '',
  customerName: '',
  status: ''
})

const total = ref(0)
const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const statusOptions = [
  { value: 'pending', label: '待付款', class: 'bg-yellow-100 text-yellow-800' },
  { value: 'paid', label: '已付款', class: 'bg-blue-100 text-blue-800' },
  { value: 'shipped', label: '已发货', class: 'bg-cyan-100 text-cyan-800' },
  { value: 'completed', label: '已完成', class: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: '已取消', class: 'bg-red-100 text-red-800' }
]

const fetchSalesOrders = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    salesOrders.value = [
      { id: 1, orderNo: 'SO202401150001', customerName: '张三', totalAmount: 2580, status: 'pending', createTime: '2024-01-15 10:30:00' },
      { id: 2, orderNo: 'SO202401150002', customerName: '李四', totalAmount: 1350, status: 'paid', createTime: '2024-01-15 11:20:00' },
      { id: 3, orderNo: 'SO202401140001', customerName: '王五', totalAmount: 4200, status: 'shipped', createTime: '2024-01-14 09:15:00' },
      { id: 4, orderNo: 'SO202401130001', customerName: '赵六', totalAmount: 890, status: 'completed', createTime: '2024-01-13 14:30:00' },
      { id: 5, orderNo: 'SO202401120001', customerName: '钱七', totalAmount: 1650, status: 'cancelled', createTime: '2024-01-12 16:45:00' }
    ]
    total.value = salesOrders.value.length
  } catch (error) {
    toast.error('获取销售订单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchSalesOrders()
}

const handleReset = () => {
  queryParams.orderNo = ''
  queryParams.customerName = ''
  queryParams.status = ''
  queryParams.page = 1
  fetchSalesOrders()
}

const handleAdd = () => {
  toast.info('新增销售订单功能开发中')
}

const handleView = (row: SalesOrder) => {
  currentOrder.value = row
  dialogVisible.value = true
}

const handleEdit = (row: SalesOrder) => {
  toast.info(`编辑订单: ${row.orderNo}`)
}

const handleDelete = (row: SalesOrder) => {
  if (!confirm(`确定要删除订单 ${row.orderNo} 吗？`)) return
  toast.success('删除成功')
  fetchSalesOrders()
}

const handleExport = () => {
  toast.info('导出功能开发中')
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  fetchSalesOrders()
}

const handleSizeChange = (size: number) => {
  queryParams.pageSize = size
  queryParams.page = 1
  fetchSalesOrders()
}

const getStatusClass = (status: string) => {
  return statusOptions.find(opt => opt.value === status)?.class || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  return statusOptions.find(opt => opt.value === status)?.label || status
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

onMounted(() => {
  fetchSalesOrders()
})
</script>

<template>
  <div class="sales-orders">
    <Card>
      <CardHeader class="pb-4">
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg font-semibold">销售订单管理</CardTitle>
          <div class="flex gap-2">
            <Button variant="outline" @click="handleExport">
              <Download class="h-4 w-4 mr-1" />
              导出
            </Button>
            <Button class="bg-primary" @click="handleAdd">
              <Plus class="h-4 w-4 mr-1" />
              新增销售订单
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">订单编号</label>
            <Input
              v-model="queryParams.orderNo"
              placeholder="请输入订单编号"
              class="w-[200px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">客户名称</label>
            <Input
              v-model="queryParams.customerName"
              placeholder="请输入客户名称"
              class="w-[200px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">订单状态</label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="handleSearch">
              <Search class="h-4 w-4 mr-1" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="salesOrders.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无销售订单数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">订单编号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">客户名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">总金额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in salesOrders" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.orderNo }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.customerName }}</td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatAmount(row.totalAmount) }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.createTime }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleView(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      查看
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(row)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-red-600" @click="handleDelete(row)">
                      <Delete class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <Select :model-value="queryParams.pageSize.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === 1"
              @click="handlePageChange(queryParams.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ queryParams.page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === totalPages"
              @click="handlePageChange(queryParams.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === totalPages"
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
          <DialogTitle>销售订单详情</DialogTitle>
        </DialogHeader>

        <div v-if="currentOrder" class="space-y-3">
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">订单编号</Label>
            <span class="text-sm">{{ currentOrder.orderNo }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">客户</Label>
            <span class="text-sm">{{ currentOrder.customerName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">总金额</Label>
            <span class="text-sm font-medium text-red-600">{{ formatAmount(currentOrder.totalAmount) }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">状态</Label>
            <Badge :class="getStatusClass(currentOrder.status)">
              {{ getStatusLabel(currentOrder.status) }}
            </Badge>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">创建时间</Label>
            <span class="text-sm">{{ currentOrder.createTime }}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.sales-orders {
  padding: 0;
}
</style>
