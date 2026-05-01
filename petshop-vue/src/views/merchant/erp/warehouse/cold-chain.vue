<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Plus, Edit, Trash2, Eye, Thermometer, AlertTriangle } from 'lucide-vue-next'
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

interface ColdChainItem {
  id: number
  productName: string
  batchNo: string
  storageLocation: string
  requiredTemp: string
  currentTemp: number
  status: 'normal' | 'warning' | 'critical'
  lastCheckTime: string
  expiryDate: string
  quantity: number
  unit: string
  handler: string
  remark?: string
}

const coldChainItems = ref<ColdChainItem[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentItem = ref<ColdChainItem | null>(null)
const searchKeyword = ref('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const itemForm = ref({
  productName: '',
  batchNo: '',
  storageLocation: '',
  requiredTemp: '',
  currentTemp: 0,
  expiryDate: '',
  quantity: 0,
  unit: '',
  handler: '',
  remark: ''
})

const loadColdChainItems = async () => {
  coldChainItems.value = [
    {
      id: 1,
      productName: '宠物疫苗 - 狂犬疫苗',
      batchNo: 'V202401001',
      storageLocation: '冷库A-01-02',
      requiredTemp: '2-8°C',
      currentTemp: 5.2,
      status: 'normal',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-06-30',
      quantity: 200,
      unit: '支',
      handler: '张三'
    },
    {
      id: 2,
      productName: '宠物疫苗 - 犬瘟热疫苗',
      batchNo: 'V202401002',
      storageLocation: '冷库A-01-03',
      requiredTemp: '2-8°C',
      currentTemp: 9.5,
      status: 'warning',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-05-15',
      quantity: 150,
      unit: '支',
      handler: '张三',
      remark: '温度偏高，已调整制冷设备'
    },
    {
      id: 3,
      productName: '生物制剂 - 干扰素',
      batchNo: 'B202401001',
      storageLocation: '冷库B-02-01',
      requiredTemp: '-20°C',
      currentTemp: -19.8,
      status: 'normal',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-12-31',
      quantity: 50,
      unit: '盒',
      handler: '李四'
    },
    {
      id: 4,
      productName: '宠物血清 - 破伤风抗毒素',
      batchNo: 'S202401001',
      storageLocation: '冷库A-02-01',
      requiredTemp: '2-8°C',
      currentTemp: 12.5,
      status: 'critical',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-08-20',
      quantity: 80,
      unit: '支',
      handler: '王五',
      remark: '温度严重超标，紧急处理中'
    },
    {
      id: 5,
      productName: '宠物药品 - 益生菌',
      batchNo: 'M202401001',
      storageLocation: '冷库A-03-02',
      requiredTemp: '2-8°C',
      currentTemp: 4.5,
      status: 'normal',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-09-15',
      quantity: 300,
      unit: '袋',
      handler: '张三'
    }
  ]
  setTotal(coldChainItems.value.length)
}

const filteredItems = ref<ColdChainItem[]>([])

const handleSearch = () => {
  filteredItems.value = coldChainItems.value.filter(item => {
    const matchKeyword = !searchKeyword.value || 
      item.productName.includes(searchKeyword.value) ||
      item.batchNo.includes(searchKeyword.value) ||
      item.storageLocation.includes(searchKeyword.value)
    
    const matchStatus = !searchStatus.value || item.status === searchStatus.value
    
    return matchKeyword && matchStatus
  })
  setTotal(filteredItems.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentItem.value = null
  itemForm.value = {
    productName: '',
    batchNo: '',
    storageLocation: '',
    requiredTemp: '',
    currentTemp: 0,
    expiryDate: '',
    quantity: 0,
    unit: '',
    handler: '',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: ColdChainItem) => {
  currentItem.value = row
  itemForm.value = {
    productName: row.productName,
    batchNo: row.batchNo,
    storageLocation: row.storageLocation,
    requiredTemp: row.requiredTemp,
    currentTemp: row.currentTemp,
    expiryDate: row.expiryDate,
    quantity: row.quantity,
    unit: row.unit,
    handler: row.handler,
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: ColdChainItem) => {
  currentItem.value = row
  detailVisible.value = true
}

const handleDelete = (row: ColdChainItem) => {
  const index = coldChainItems.value.findIndex(i => i.id === row.id)
  if (index > -1) {
    coldChainItems.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!itemForm.value.productName || !itemForm.value.batchNo) {
    return
  }

  const getTempStatus = (temp: number, required: string): 'normal' | 'warning' | 'critical' => {
    if (required.includes('-20')) {
      if (temp >= -22 && temp <= -18) return 'normal'
      if (temp >= -25 && temp <= -15) return 'warning'
      return 'critical'
    } else {
      if (temp >= 2 && temp <= 8) return 'normal'
      if (temp >= 0 && temp <= 10) return 'warning'
      return 'critical'
    }
  }

  if (currentItem.value) {
    const index = coldChainItems.value.findIndex(i => i.id === currentItem.value!.id)
    if (index > -1) {
      coldChainItems.value[index] = {
        ...coldChainItems.value[index],
        ...itemForm.value,
        status: getTempStatus(itemForm.value.currentTemp, itemForm.value.requiredTemp),
        lastCheckTime: new Date().toLocaleString('zh-CN')
      }
    }
  } else {
    const newItem: ColdChainItem = {
      id: coldChainItems.value.length + 1,
      productName: itemForm.value.productName,
      batchNo: itemForm.value.batchNo,
      storageLocation: itemForm.value.storageLocation,
      requiredTemp: itemForm.value.requiredTemp,
      currentTemp: itemForm.value.currentTemp,
      status: getTempStatus(itemForm.value.currentTemp, itemForm.value.requiredTemp),
      lastCheckTime: new Date().toLocaleString('zh-CN'),
      expiryDate: itemForm.value.expiryDate,
      quantity: itemForm.value.quantity,
      unit: itemForm.value.unit,
      handler: itemForm.value.handler,
      remark: itemForm.value.remark
    }
    coldChainItems.value.unshift(newItem)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    normal: '正常',
    warning: '预警',
    critical: '异常'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    normal: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    critical: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const paginatedData = ref<ColdChainItem[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadColdChainItems()
  handleSearch()
})

watch([page, pageSize, filteredItems], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredItems.value.slice(start, end)
  totalPages.value = Math.ceil(filteredItems.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="cold-chain-management">
    <div class="grid grid-cols-3 gap-4 mb-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Thermometer class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">正常</div>
              <div class="text-2xl font-semibold text-green-600">{{ coldChainItems.filter(i => i.status === 'normal').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
              <AlertTriangle class="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">预警</div>
              <div class="text-2xl font-semibold text-yellow-600">{{ coldChainItems.filter(i => i.status === 'warning').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle class="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div class="text-sm text-gray-500">异常</div>
              <div class="text-2xl font-semibold text-red-600">{{ coldChainItems.filter(i => i.status === 'critical').length }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Alert v-if="coldChainItems.filter(i => i.status === 'critical').length > 0" class="mb-4 bg-red-50 border-red-200">
      <div class="flex items-center gap-2">
        <AlertTriangle class="w-5 h-5 text-red-600" />
        <span class="font-medium text-red-800">警告：{{ coldChainItems.filter(i => i.status === 'critical').length }} 项冷链商品温度异常，请立即处理！</span>
      </div>
    </Alert>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>冷链商品管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增记录
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="商品名称/批次号/存储位置"
              class="w-64"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="searchStatus" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">正常</SelectItem>
                <SelectItem value="warning">预警</SelectItem>
                <SelectItem value="critical">异常</SelectItem>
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">批次号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">存储位置</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">要求温度</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">当前温度</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-40">最后检查</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ row.productName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.batchNo }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.storageLocation }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.requiredTemp }}</td>
                <td class="py-3 px-4">
                  <span class="text-sm font-medium" :class="row.status === 'normal' ? 'text-green-600' : row.status === 'warning' ? 'text-yellow-600' : 'text-red-600'">
                    {{ row.currentTemp }}°C
                  </span>
                </td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.lastCheckTime }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleView(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4 mr-1" />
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
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ currentItem ? '编辑冷链记录' : '新增冷链记录' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">商品名称 <span class="text-red-500">*</span></label>
              <Input v-model="itemForm.productName" placeholder="请输入商品名称" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">批次号 <span class="text-red-500">*</span></label>
              <Input v-model="itemForm.batchNo" placeholder="请输入批次号" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">存储位置</label>
              <Input v-model="itemForm.storageLocation" placeholder="请输入存储位置" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">要求温度</label>
              <Input v-model="itemForm.requiredTemp" placeholder="如：2-8°C" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">当前温度 (°C)</label>
              <Input type="number" v-model.number="itemForm.currentTemp" step="0.1" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">有效期至</label>
              <Input type="date" v-model="itemForm.expiryDate" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">数量</label>
              <Input type="number" v-model.number="itemForm.quantity" :min="0" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">单位</label>
              <Input v-model="itemForm.unit" placeholder="如：支、盒、袋" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">负责人</label>
              <Input v-model="itemForm.handler" placeholder="请输入负责人" />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea 
              v-model="itemForm.remark"
              class="w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入备注"
            ></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>冷链详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentItem" class="space-y-4">
          <div class="flex items-center gap-3 pb-4 border-b">
            <div class="w-12 h-12 rounded-full flex items-center justify-center" :class="currentItem.status === 'normal' ? 'bg-green-100' : currentItem.status === 'warning' ? 'bg-yellow-100' : 'bg-red-100'">
              <Thermometer class="w-6 h-6" :class="currentItem.status === 'normal' ? 'text-green-600' : currentItem.status === 'warning' ? 'text-yellow-600' : 'text-red-600'" />
            </div>
            <div>
              <h3 class="text-lg font-semibold">{{ currentItem.productName }}</h3>
              <Badge :class="getStatusClass(currentItem.status)">{{ getStatusLabel(currentItem.status) }}</Badge>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">批次号</div>
              <div class="font-medium">{{ currentItem.batchNo }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">存储位置</div>
              <div class="font-medium">{{ currentItem.storageLocation }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">要求温度</div>
              <div class="font-medium">{{ currentItem.requiredTemp }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">当前温度</div>
              <div class="font-medium" :class="currentItem.status === 'normal' ? 'text-green-600' : currentItem.status === 'warning' ? 'text-yellow-600' : 'text-red-600'">
                {{ currentItem.currentTemp }}°C
              </div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">数量</div>
              <div class="font-medium">{{ currentItem.quantity }} {{ currentItem.unit }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">有效期至</div>
              <div class="font-medium">{{ currentItem.expiryDate }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">负责人</div>
              <div class="font-medium">{{ currentItem.handler }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">最后检查时间</div>
              <div class="font-medium">{{ currentItem.lastCheckTime }}</div>
            </div>
          </div>

          <div v-if="currentItem.remark" class="space-y-2">
            <div class="text-sm text-gray-500">备注</div>
            <div class="text-sm text-gray-700 p-3 bg-gray-50 rounded-md">{{ currentItem.remark }}</div>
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
.cold-chain-management {
  padding: 0;
}
</style>
