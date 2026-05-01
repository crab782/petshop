<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Eye, AlertTriangle, Package, DollarSign, Clock, CheckCircle, XCircle } from 'lucide-vue-next'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Alert from '@/components/ui/alert/Alert.vue'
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
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'

interface SalesException {
  id: number
  orderNo: string
  type: 'refund' | 'return' | 'exchange' | 'complaint' | 'price_error'
  status: 'pending' | 'processing' | 'resolved' | 'rejected'
  customerName: string
  customerPhone: string
  productName: string
  amount: number
  reason: string
  description: string
  createdAt: string
  resolvedAt?: string
  resolvedBy?: string
  resolution?: string
}

const exceptions = ref<SalesException[]>([])
const detailVisible = ref(false)
const currentException = ref<SalesException | null>(null)
const searchKeyword = ref('')
const searchType = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const loadExceptions = async () => {
  exceptions.value = [
    {
      id: 1,
      orderNo: 'SO202401001',
      type: 'refund',
      status: 'pending',
      customerName: '张三',
      customerPhone: '13800138001',
      productName: '猫粮 - 皇家成猫粮 2kg',
      amount: 150,
      reason: '商品质量问题',
      description: '收到的猫粮包装破损，有异味',
      createdAt: '2024-01-26 10:30'
    },
    {
      id: 2,
      orderNo: 'SO202401002',
      type: 'return',
      status: 'processing',
      customerName: '李四',
      customerPhone: '13900139002',
      productName: '宠物牵引绳 - 中型犬',
      amount: 45,
      reason: '尺码不合适',
      description: '牵引绳太短，不适合大型犬使用',
      createdAt: '2024-01-25 14:20',
      resolvedAt: '2024-01-26 09:00',
      resolvedBy: '客服小王'
    },
    {
      id: 3,
      orderNo: 'SO202401003',
      type: 'exchange',
      status: 'resolved',
      customerName: '王五',
      customerPhone: '13700137003',
      productName: '宠物 T 恤 - 中号',
      amount: 50,
      reason: '颜色不符',
      description: '订购的是蓝色，收到的是红色',
      createdAt: '2024-01-24 16:45',
      resolvedAt: '2024-01-25 11:30',
      resolvedBy: '客服小李',
      resolution: '已安排换货，新商品已发出'
    },
    {
      id: 4,
      orderNo: 'SO202401004',
      type: 'complaint',
      status: 'resolved',
      customerName: '赵六',
      customerPhone: '13600136004',
      productName: '宠物沐浴露 - 除臭杀菌',
      amount: 85,
      reason: '配送延迟',
      description: '下单后5天才收到货，严重影响使用',
      createdAt: '2024-01-23 09:15',
      resolvedAt: '2024-01-24 15:00',
      resolvedBy: '客服小张',
      resolution: '已补偿10元优惠券，客户满意'
    },
    {
      id: 5,
      orderNo: 'SO202401005',
      type: 'price_error',
      status: 'rejected',
      customerName: '孙七',
      customerPhone: '13500135005',
      productName: '猫砂 - 豆腐猫砂 6L',
      amount: 35,
      reason: '价格争议',
      description: '客户认为标价与结算价格不符',
      createdAt: '2024-01-22 11:00',
      resolvedAt: '2024-01-22 14:30',
      resolvedBy: '客服小王',
      resolution: '核实后价格无误，已向客户解释'
    }
  ]
  setTotal(exceptions.value.length)
}

const filteredExceptions = ref<SalesException[]>([])

const handleSearch = () => {
  filteredExceptions.value = exceptions.value.filter(exception => {
    const matchKeyword = !searchKeyword.value || 
      exception.orderNo.includes(searchKeyword.value) ||
      exception.customerName.includes(searchKeyword.value) ||
      exception.productName.includes(searchKeyword.value)
    
    const matchType = !searchType.value || exception.type === searchType.value
    const matchStatus = !searchStatus.value || exception.status === searchStatus.value
    
    return matchKeyword && matchType && matchStatus
  })
  setTotal(filteredExceptions.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchType.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleView = (row: SalesException) => {
  currentException.value = row
  detailVisible.value = true
}

const handleProcess = (row: SalesException) => {
  row.status = 'processing'
}

const handleResolve = (row: SalesException) => {
  row.status = 'resolved'
  row.resolvedAt = new Date().toLocaleString('zh-CN')
  row.resolvedBy = '当前用户'
  row.resolution = '已处理完成'
}

const handleReject = (row: SalesException) => {
  row.status = 'rejected'
  row.resolvedAt = new Date().toLocaleString('zh-CN')
  row.resolvedBy = '当前用户'
  row.resolution = '申请被拒绝'
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    refund: '退款',
    return: '退货',
    exchange: '换货',
    complaint: '投诉',
    price_error: '价格争议'
  }
  return labels[type] || type
}

const getTypeClass = (type: string) => {
  const classes: Record<string, string> = {
    refund: 'bg-red-100 text-red-800',
    return: 'bg-orange-100 text-orange-800',
    exchange: 'bg-blue-100 text-blue-800',
    complaint: 'bg-yellow-100 text-yellow-800',
    price_error: 'bg-purple-100 text-purple-800'
  }
  return classes[type] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决',
    rejected: '已拒绝'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    pending: 'bg-red-100 text-red-800',
    processing: 'bg-yellow-100 text-yellow-800',
    resolved: 'bg-green-100 text-green-800',
    rejected: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

const paginatedData = ref<SalesException[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadExceptions()
  handleSearch()
})

watch([page, pageSize, filteredExceptions], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredExceptions.value.slice(start, end)
  totalPages.value = Math.ceil(filteredExceptions.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="sales-exception">
    <div class="grid grid-cols-4 gap-4 mb-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle class="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">待处理</div>
              <div class="text-2xl font-semibold text-gray-900">{{ exceptions.filter(e => e.status === 'pending').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
              <Clock class="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">处理中</div>
              <div class="text-2xl font-semibold text-gray-900">{{ exceptions.filter(e => e.status === 'processing').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <CheckCircle class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">已解决</div>
              <div class="text-2xl font-semibold text-gray-900">{{ exceptions.filter(e => e.status === 'resolved').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
              <XCircle class="w-6 h-6 text-gray-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">已拒绝</div>
              <div class="text-2xl font-semibold text-gray-900">{{ exceptions.filter(e => e.status === 'rejected').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>销售异常管理</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="订单号/客户/商品"
              class="w-56"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">异常类型</label>
            <Select v-model="searchType" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="refund">退款</SelectItem>
                <SelectItem value="return">退货</SelectItem>
                <SelectItem value="exchange">换货</SelectItem>
                <SelectItem value="complaint">投诉</SelectItem>
                <SelectItem value="price_error">价格争议</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="searchStatus" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="processing">处理中</SelectItem>
                <SelectItem value="resolved">已解决</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-36">订单号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">异常类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">客户信息</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">金额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">原因</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.orderNo }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getTypeClass(row.type)">
                    {{ getTypeLabel(row.type) }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="text-sm text-gray-900">{{ row.customerName }}</div>
                  <div class="text-xs text-gray-500">{{ row.customerPhone }}</div>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.productName }}</td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatCurrency(row.amount) }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.reason }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.createdAt }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleView(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button v-if="row.status === 'pending'" variant="outline" size="sm" @click="handleProcess(row)">
                      处理
                    </Button>
                    <Button v-if="row.status === 'processing'" variant="outline" size="sm" @click="handleResolve(row)">
                      解决
                    </Button>
                    <Button v-if="['pending', 'processing'].includes(row.status)" variant="destructive" size="sm" @click="handleReject(row)">
                      拒绝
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
            <Select :model-value="pageSize.toString()" @update:model-value="(v) => { pageSize = Number(v); setPage(1) }">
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
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="setPage(1)">
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="setPage(page - 1)">
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">{{ page }} / {{ totalPages }}</span>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="setPage(page + 1)">
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="setPage(totalPages)">
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>异常详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentException" class="space-y-4">
          <Alert class="bg-red-50 border-red-200">
            <div class="flex items-center gap-2">
              <AlertTriangle class="w-5 h-5 text-red-600" />
              <span class="font-medium text-red-800">{{ getTypeLabel(currentException.type) }}申请</span>
              <Badge :class="getStatusClass(currentException.status)">{{ getStatusLabel(currentException.status) }}</Badge>
            </div>
          </Alert>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">订单号</div>
              <div class="font-medium">{{ currentException.orderNo }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">涉及金额</div>
              <div class="font-medium text-red-600">{{ formatCurrency(currentException.amount) }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">客户姓名</div>
              <div class="font-medium">{{ currentException.customerName }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">联系电话</div>
              <div class="font-medium">{{ currentException.customerPhone }}</div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500">商品名称</div>
            <div class="font-medium">{{ currentException.productName }}</div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500">申请原因</div>
            <div class="font-medium">{{ currentException.reason }}</div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500">详细描述</div>
            <div class="text-sm text-gray-700 p-3 bg-gray-50 rounded-md">{{ currentException.description }}</div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">创建时间</div>
              <div class="font-medium">{{ currentException.createdAt }}</div>
            </div>
            <div v-if="currentException.resolvedAt" class="space-y-2">
              <div class="text-sm text-gray-500">处理时间</div>
              <div class="font-medium">{{ currentException.resolvedAt }}</div>
            </div>
          </div>

          <div v-if="currentException.resolvedBy" class="space-y-2">
            <div class="text-sm text-gray-500">处理人</div>
            <div class="font-medium">{{ currentException.resolvedBy }}</div>
          </div>

          <div v-if="currentException.resolution" class="space-y-2">
            <div class="text-sm text-gray-500">处理结果</div>
            <div class="text-sm text-gray-700 p-3 bg-green-50 rounded-md">{{ currentException.resolution }}</div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailVisible = false">关闭</Button>
          <Button v-if="currentException?.status === 'pending'" @click="handleProcess(currentException!); detailVisible = false">开始处理</Button>
          <Button v-if="currentException?.status === 'processing'" @click="handleResolve(currentException!); detailVisible = false">标记解决</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.sales-exception {
  padding: 0;
}
</style>
