<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Search, Eye, Camera, FileText, Check, X, Upload } from 'lucide-vue-next'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Alert from '@/components/ui/alert/Alert.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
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

interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  totalAmount: number
  status: 'ordered' | 'partial_arrival' | 'completed'
  items: OrderItem[]
  arrivalDate?: string
  remark?: string
  createdAt: string
}

interface OrderItem {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unit: string
}

interface CheckForm {
  qualityCheck: string[]
  quantityCheck: boolean
  photos: any[]
  remark: string
  items: CheckItem[]
}

interface CheckItem {
  itemId: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unqualifiedReason?: string
}

const orders = ref<PurchaseOrder[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentOrder = ref<PurchaseOrder | null>(null)
const searchKeyword = ref('')
const searchSupplier = ref<string>('')
const searchStatus = ref<string>('')
const searchDateRange = ref<[Date, Date] | null>(null)

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const checkForm = ref<CheckForm>({
  qualityCheck: [],
  quantityCheck: false,
  photos: [],
  remark: '',
  items: []
})

const qualityCheckOptions = [
  { label: '包装完好', value: 'packaging_good' },
  { label: '标签清晰', value: 'label_clear' },
  { label: '生产日期清晰', value: 'production_date_clear' },
  { label: '保质期正常', value: 'expiry_date_normal' },
  { label: '无破损', value: 'no_damage' },
  { label: '无变质', value: 'no_spoilage' },
  { label: '规格符合', value: 'spec_match' },
  { label: '颜色正常', value: 'color_normal' }
]

const loadOrders = async () => {
  orders.value = [
    {
      id: 2,
      orderNo: 'PO202401002',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 8600,
      status: 'ordered',
      createdAt: '2024-01-25 14:20',
      arrivalDate: '2024-01-28',
      items: [
        { id: 3, productId: 3, productName: '猫砂 - 豆腐猫砂 6L', quantity: 100, price: 35, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '袋' },
        { id: 4, productId: 4, productName: '宠物沐浴露 - 除臭杀菌', quantity: 60, price: 85, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '瓶' }
      ]
    },
    {
      id: 4,
      orderNo: 'PO202401004',
      supplierId: 4,
      supplierName: '宠物医疗器材公司',
      totalAmount: 18900,
      status: 'partial_arrival',
      createdAt: '2024-01-26 11:45',
      arrivalDate: '2024-01-28',
      remark: '第一批已验收',
      items: [
        { id: 8, productId: 8, productName: '体温计 - 电子', quantity: 50, price: 80, receivedQuantity: 50, qualifiedQuantity: 48, unqualifiedQuantity: 2, unit: '个' },
        { id: 9, productId: 9, productName: '听诊器 - 宠物专用', quantity: 20, price: 350, receivedQuantity: 10, qualifiedQuantity: 10, unqualifiedQuantity: 0, unit: '个' },
        { id: 10, productId: 10, productName: '注射器 - 一次性', quantity: 500, price: 2, receivedQuantity: 500, qualifiedQuantity: 500, unqualifiedQuantity: 0, unit: '支' },
        { id: 11, productId: 11, productName: '纱布 - 医用', quantity: 200, price: 5, receivedQuantity: 200, qualifiedQuantity: 200, unqualifiedQuantity: 0, unit: '包' },
        { id: 12, productId: 12, productName: '消毒水 - 500ml', quantity: 100, price: 59, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '瓶' }
      ]
    },
    {
      id: 5,
      orderNo: 'PO202401005',
      supplierId: 5,
      supplierName: '宠物服装供应商',
      totalAmount: 6700,
      status: 'ordered',
      createdAt: '2024-01-26 15:30',
      arrivalDate: '2024-01-29',
      items: [
        { id: 13, productId: 13, productName: '宠物 T 恤 - 小号', quantity: 50, price: 45, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '件' },
        { id: 14, productId: 14, productName: '宠物 T 恤 - 中号', quantity: 50, price: 50, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '件' },
        { id: 15, productId: 15, productName: '宠物 T 恤 - 大号', quantity: 39, price: 50, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '件' }
      ]
    }
  ]
  
  const pendingCheckOrders = orders.value.filter(o => ['ordered', 'partial_arrival'].includes(o.status))
  setTotal(pendingCheckOrders.length)
}

const filteredOrders = ref<PurchaseOrder[]>([])

const handleSearch = () => {
  const pendingCheckOrders = orders.value.filter(o => ['ordered', 'partial_arrival'].includes(o.status))
  
  filteredOrders.value = pendingCheckOrders.filter(order => {
    const matchKeyword = !searchKeyword.value || 
      order.orderNo.includes(searchKeyword.value) ||
      order.supplierName.includes(searchKeyword.value)
    
    const matchSupplier = !searchSupplier.value || order.supplierId.toString() === searchSupplier.value
    const matchStatus = !searchStatus.value || order.status === searchStatus.value
    
    let matchDate = true
    if (searchDateRange.value) {
      const arrivalDate = new Date(order.arrivalDate || '')
      matchDate = arrivalDate >= searchDateRange.value[0] && arrivalDate <= searchDateRange.value[1]
    }
    
    return matchKeyword && matchSupplier && matchStatus && matchDate
  })
  setTotal(filteredOrders.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchSupplier.value = ''
  searchStatus.value = ''
  searchDateRange.value = null
  handleSearch()
}

const handleCheck = (row: PurchaseOrder) => {
  currentOrder.value = row
  checkForm.value = {
    qualityCheck: [],
    quantityCheck: false,
    photos: [],
    remark: '',
    items: row.items.map(item => ({
      itemId: item.id,
      receivedQuantity: item.quantity - item.receivedQuantity,
      qualifiedQuantity: 0,
      unqualifiedQuantity: 0,
      unqualifiedReason: ''
    }))
  }
  dialogVisible.value = true
}

const handleView = (row: PurchaseOrder) => {
  currentOrder.value = row
  detailVisible.value = true
}

const handleSubmitCheck = async () => {
  if (checkForm.value.qualityCheck.length === 0) {
    return
  }

  if (!checkForm.value.quantityCheck) {
    return
  }

  if (currentOrder.value) {
    currentOrder.value.remark = checkForm.value.remark
    currentOrder.value.arrivalDate = new Date().toLocaleDateString('zh-CN')
    
    const allReceived = checkForm.value.items.every((item, index) => {
      const originalItem = currentOrder.value!.items[index]
      return item.receivedQuantity >= (originalItem.quantity - originalItem.receivedQuantity)
    })
    
    if (allReceived) {
      currentOrder.value.status = 'completed'
    } else {
      currentOrder.value.status = 'partial_arrival'
    }
    
    checkForm.value.items.forEach((checkItem, index) => {
      const originalItem = currentOrder.value!.items[index]
      originalItem.receivedQuantity += checkItem.receivedQuantity
      originalItem.qualifiedQuantity += checkItem.qualifiedQuantity
      originalItem.unqualifiedQuantity += checkItem.unqualifiedQuantity
    })
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    ordered: '待验收',
    partial_arrival: '部分验收',
    completed: '已验收'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    ordered: 'bg-yellow-100 text-yellow-800',
    partial_arrival: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const getReceptionRate = (order: PurchaseOrder) => {
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const receivedQuantity = order.items.reduce((sum, item) => sum + item.receivedQuantity, 0)
  if (totalQuantity === 0) return 0
  return Math.round((receivedQuantity / totalQuantity) * 100)
}

const updateItemQuantities = (index: number) => {
  const item = checkForm.value.items[index]
  if (item.qualifiedQuantity + item.unqualifiedQuantity > item.receivedQuantity) {
    item.unqualifiedQuantity = item.receivedQuantity - item.qualifiedQuantity
  }
}

const paginatedData = ref<PurchaseOrder[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadOrders()
  handleSearch()
})

watch([page, pageSize, filteredOrders], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredOrders.value.slice(start, end)
  totalPages.value = Math.ceil(filteredOrders.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="purchase-check">
    <Card>
      <CardHeader>
        <CardTitle>采购验收管理</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="订单号/供应商名称"
              class="w-56"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">供应商</label>
            <Select v-model="searchSupplier" @update:model-value="handleSearch">
              <SelectTrigger class="w-44">
                <SelectValue placeholder="全部供应商" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">宠物用品有限公司</SelectItem>
                <SelectItem value="2">宠物用品批发商</SelectItem>
                <SelectItem value="3">宠物玩具供应商</SelectItem>
                <SelectItem value="4">宠物医疗器材公司</SelectItem>
                <SelectItem value="5">宠物服装供应商</SelectItem>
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
                <SelectItem value="ordered">待验收</SelectItem>
                <SelectItem value="partial_arrival">部分验收</SelectItem>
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">供应商</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">到货日期</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">验收进度</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.orderNo }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.supplierName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.arrivalDate || '未定' }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all" 
                        :class="row.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'"
                        :style="{ width: `${getReceptionRate(row)}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500 w-10">{{ getReceptionRate(row) }}%</span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.createdAt }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-2">
                    <Button v-if="row.status !== 'completed'" size="sm" @click="handleCheck(row)">
                      <Check class="w-4 h-4 mr-1" />
                      验收
                    </Button>
                    <Button variant="outline" size="sm" @click="handleView(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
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

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>采购验收</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <Alert v-if="currentOrder" class="bg-blue-50 border-blue-200">
            <div class="text-sm">
              <p><strong>订单号：</strong>{{ currentOrder.orderNo }}</p>
              <p><strong>供应商：</strong>{{ currentOrder.supplierName }}</p>
              <p>请对照订单商品进行质量检验和数量核对</p>
            </div>
          </Alert>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">质量检验</h4>
            <div class="grid grid-cols-4 gap-2">
              <label v-for="option in qualityCheckOptions" :key="option.value" class="flex items-center gap-2 cursor-pointer">
                <Checkbox 
                  :checked="checkForm.qualityCheck.includes(option.value)"
                  @update:checked="(checked) => {
                    if (checked) {
                      checkForm.qualityCheck.push(option.value)
                    } else {
                      checkForm.qualityCheck = checkForm.qualityCheck.filter(v => v !== option.value)
                    }
                  }"
                />
                <span class="text-sm">{{ option.label }}</span>
              </label>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">数量核对</h4>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-20">单位</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">订购数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">已收数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-28">本次收货</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-28">合格数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-28">不合格数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600">不合格原因</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in checkForm.items" :key="index" class="border-b border-gray-100">
                    <td class="py-2 px-3 text-sm text-gray-700">{{ currentOrder?.items[index]?.productName }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ currentOrder?.items[index]?.unit }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ currentOrder?.items[index]?.quantity }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ currentOrder?.items[index]?.receivedQuantity }}</td>
                    <td class="py-2 px-3">
                      <Input type="number" v-model.number="item.receivedQuantity" class="w-24" :min="0" @change="updateItemQuantities(index)" />
                    </td>
                    <td class="py-2 px-3">
                      <Input type="number" v-model.number="item.qualifiedQuantity" class="w-24" :min="0" :max="item.receivedQuantity" @change="updateItemQuantities(index)" />
                    </td>
                    <td class="py-2 px-3">
                      <Input type="number" v-model.number="item.unqualifiedQuantity" class="w-24" :min="0" :max="item.receivedQuantity" disabled />
                    </td>
                    <td class="py-2 px-3">
                      <Input v-model="item.unqualifiedReason" placeholder="不合格原因" :disabled="item.unqualifiedQuantity === 0" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="border-t pt-4">
            <label class="flex items-center gap-2 cursor-pointer">
              <Checkbox v-model:checked="checkForm.quantityCheck" />
              <span class="text-sm">我已核对实物数量与记录一致</span>
            </label>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">验收备注</h4>
            <textarea 
              v-model="checkForm.remark"
              class="w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入验收备注"
            ></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmitCheck">提交验收</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>验收详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentOrder" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">订单号</div>
              <div class="font-medium">{{ currentOrder.orderNo }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">供应商</div>
              <div class="font-medium">{{ currentOrder.supplierName }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">订单总额</div>
              <div class="font-medium text-red-600">¥{{ currentOrder.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">状态</div>
              <Badge :class="getStatusClass(currentOrder.status)">{{ getStatusLabel(currentOrder.status) }}</Badge>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">到货日期</div>
              <div class="font-medium">{{ currentOrder.arrivalDate || '-' }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">备注</div>
              <div class="font-medium">{{ currentOrder.remark || '-' }}</div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">商品验收明细</h4>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-20">单位</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">订购数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">已收数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">合格数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">不合格数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-28">验收率</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in currentOrder.items" :key="item.id" class="border-b border-gray-100">
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.productName }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.unit }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.quantity }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.receivedQuantity }}</td>
                    <td class="py-2 px-3 text-sm text-green-600 font-medium">{{ item.qualifiedQuantity }}</td>
                    <td class="py-2 px-3 text-sm" :class="item.unqualifiedQuantity > 0 ? 'text-red-600 font-medium' : 'text-gray-700'">{{ item.unqualifiedQuantity }}</td>
                    <td class="py-2 px-3">
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            class="h-full rounded-full transition-all" 
                            :class="item.receivedQuantity >= item.quantity ? 'bg-green-500' : 'bg-blue-500'"
                            :style="{ width: `${item.quantity > 0 ? Math.round((item.receivedQuantity / item.quantity) * 100) : 0}%` }"
                          ></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.purchase-check {
  padding: 0;
}
</style>
