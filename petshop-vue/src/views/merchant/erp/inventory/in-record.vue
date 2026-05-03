<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, RefreshCw, Download, Eye, Package, TrendingUp } from 'lucide-vue-next'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import dayjs from 'dayjs'

interface InRecord {
  id: string
  warehouse: string
  supplier: string
  inType: 'purchase' | 'return' | 'transfer_in' | 'other'
  totalAmount: number
  operator: string
  createTime: string
  status: 'pending' | 'completed' | 'cancelled'
}

const records = ref<InRecord[]>([])
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedRecord = ref<InRecord | null>(null)
const loading = ref(false)
const searchQuery = ref('')
const page = ref(1)
const size = ref(10)
const total = ref(0)

const createForm = ref({
  warehouse: '',
  supplier: '',
  inType: 'purchase',
  products: [] as Array<{ name: string; quantity: number; price: number }>
})

const inTypeMap: Record<string, { label: string; color: string; bg: string }> = {
  purchase: { label: '采购入库', color: 'text-green-700', bg: 'bg-green-100' },
  return: { label: '退货入库', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  transfer_in: { label: '调拨入库', color: 'text-blue-700', bg: 'bg-blue-100' },
  other: { label: '其他入库', color: 'text-gray-700', bg: 'bg-gray-100' }
}

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待入库', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  completed: { label: '已完成', color: 'text-green-700', bg: 'bg-green-100' },
  cancelled: { label: '已取消', color: 'text-red-700', bg: 'bg-red-100' }
}

const filteredRecords = computed(() => {
  if (!searchQuery.value) return records.value
  const query = searchQuery.value.toLowerCase()
  return records.value.filter(item =>
    item.id.toLowerCase().includes(query) ||
    item.warehouse.toLowerCase().includes(query) ||
    item.supplier.toLowerCase().includes(query) ||
    item.operator.toLowerCase().includes(query)
  )
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * size.value
  return filteredRecords.value.slice(start, start + size.value)
})

const fetchRecords = async () => {
  loading.value = true
  try {
    records.value = Array.from({ length: 10 }, (_, i) => ({
      id: `RK${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
      warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      supplier: `供应商${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
      inType: ['purchase', 'return', 'transfer_in', 'other'][Math.floor(Math.random() * 4)] as any,
      totalAmount: Math.floor(Math.random() * 10000) + 100,
      operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
      createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
      status: ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)] as any
    }))
    total.value = 50
  } catch (error) {
    console.error('获取入库记录失败:', error)
    toast.error('获取入库记录失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleViewDetail = (row: InRecord) => {
  selectedRecord.value = row
  detailDialogVisible.value = true
}

const handleSubmitCreate = () => {
  toast.success('入库单创建成功')
  createDialogVisible.value = false
  fetchRecords()
}

const handleExport = () => {
  toast.success('导出成功')
}

const handleSearch = () => {
  page.value = 1
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

const getInTypeLabel = (type: string) => inTypeMap[type]?.label || type
const getInTypeStyle = (type: string) => inTypeMap[type] || { color: 'text-gray-700', bg: 'bg-gray-100' }
const getStatusLabel = (status: string) => statusMap[status]?.label || status
const getStatusStyle = (status: string) => statusMap[status] || { color: 'text-gray-700', bg: 'bg-gray-100' }

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <Package class="h-5 w-5 text-blue-500" />
            <span class="text-sm text-gray-500">总入库单</span>
          </div>
          <p class="text-3xl font-semibold text-gray-900">{{ total }}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <TrendingUp class="h-5 w-5 text-green-500" />
            <span class="text-sm text-gray-500">已完成</span>
          </div>
          <p class="text-3xl font-semibold text-green-500">{{ records.filter(r => r.status === 'completed').length }}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <Package class="h-5 w-5 text-yellow-500" />
            <span class="text-sm text-gray-500">待入库</span>
          </div>
          <p class="text-3xl font-semibold text-yellow-500">{{ records.filter(r => r.status === 'pending').length }}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <span class="text-sm text-gray-500">总金额</span>
          </div>
          <p class="text-3xl font-semibold text-blue-500">{{ formatCurrency(records.reduce((sum, r) => sum + r.totalAmount, 0)) }}</p>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">入库记录</h3>
          <div class="flex gap-2">
            <Button variant="outline" @click="handleExport">
              <Download class="h-4 w-4 mr-2" />
              导出
            </Button>
            <Button @click="handleCreate">
              <Plus class="h-4 w-4 mr-2" />
              创建入库单
            </Button>
          </div>
        </div>

        <div class="flex gap-4 mb-4">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              v-model="searchQuery"
              placeholder="搜索入库单号、仓库、供应商..."
              class="pl-10"
              @keyup.enter="handleSearch"
            />
          </div>
          <Button variant="outline" @click="handleSearch">搜索</Button>
          <Button variant="outline" @click="fetchRecords">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">入库单号</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">仓库</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">供应商</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">入库类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">总金额</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">操作人</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">创建时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="paginatedList.length === 0 && !loading">
                <td colspan="9" class="px-4 py-8 text-center text-gray-500">暂无入库记录</td>
              </tr>
              <tr v-for="row in paginatedList" :key="row.id" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-medium">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm">{{ row.warehouse }}</td>
                <td class="px-4 py-3 text-sm">{{ row.supplier }}</td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="[getInTypeStyle(row.inType).bg, getInTypeStyle(row.inType).color]"
                  >
                    {{ getInTypeLabel(row.inType) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm font-semibold text-red-600">{{ formatCurrency(row.totalAmount) }}</td>
                <td class="px-4 py-3 text-sm">{{ row.operator }}</td>
                <td class="px-4 py-3 text-sm">{{ dayjs(row.createTime).format('YYYY-MM-DD') }}</td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="[getStatusStyle(row.status).bg, getStatusStyle(row.status).color]"
                  >
                    {{ getStatusLabel(row.status) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                    <Eye class="h-4 w-4 mr-1" />
                    详情
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条记录</span>
          <div class="flex gap-2">
            <Button variant="outline" size="sm" :disabled="page <= 1" @click="page--">上一页</Button>
            <span class="px-3 py-1 text-sm">{{ page }} / {{ Math.ceil(total / size) || 1 }}</span>
            <Button variant="outline" size="sm" :disabled="page >= Math.ceil(total / size)" @click="page++">下一页</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="createDialogVisible" @update:open="createDialogVisible = $event">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>创建入库单</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">入库仓库</label>
            <Select v-model="createForm.warehouse">
              <SelectTrigger>
                <SelectValue placeholder="请选择仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">主仓库</SelectItem>
                <SelectItem value="sub_a">分仓库 A</SelectItem>
                <SelectItem value="sub_b">分仓库 B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">入库类型</label>
            <Select v-model="createForm.inType">
              <SelectTrigger>
                <SelectValue placeholder="请选择入库类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">采购入库</SelectItem>
                <SelectItem value="return">退货入库</SelectItem>
                <SelectItem value="transfer_in">调拨入库</SelectItem>
                <SelectItem value="other">其他入库</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div v-if="createForm.inType === 'purchase'" class="space-y-2">
            <label class="text-sm font-medium text-gray-700">供应商</label>
            <Select v-model="createForm.supplier">
              <SelectTrigger>
                <SelectValue placeholder="请选择供应商" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">供应商 A</SelectItem>
                <SelectItem value="b">供应商 B</SelectItem>
                <SelectItem value="c">供应商 C</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="createDialogVisible = false">取消</Button>
          <Button variant="default" @click="handleSubmitCreate">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="detailDialogVisible" @update:open="detailDialogVisible = $event">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>入库单详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedRecord" class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-gray-500">入库单号</label>
              <p class="text-sm font-medium">{{ selectedRecord.id }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">仓库</label>
              <p class="text-sm font-medium">{{ selectedRecord.warehouse }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">供应商</label>
              <p class="text-sm font-medium">{{ selectedRecord.supplier }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">入库类型</label>
              <p class="text-sm font-medium">{{ getInTypeLabel(selectedRecord.inType) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">总金额</label>
              <p class="text-sm font-medium text-red-600">{{ formatCurrency(selectedRecord.totalAmount) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">操作人</label>
              <p class="text-sm font-medium">{{ selectedRecord.operator }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">创建时间</label>
              <p class="text-sm font-medium">{{ dayjs(selectedRecord.createTime).format('YYYY-MM-DD') }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">状态</label>
              <p class="text-sm font-medium">{{ getStatusLabel(selectedRecord.status) }}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
