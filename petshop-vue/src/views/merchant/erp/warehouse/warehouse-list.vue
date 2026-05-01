<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Plus, Edit, Trash2, Eye, MapPin, Building } from 'lucide-vue-next'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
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

interface Warehouse {
  id: number
  name: string
  code: string
  type: 'normal' | 'cold' | 'temporary'
  address: string
  area: number
  capacity: number
  usedCapacity: number
  managerId: number
  managerName: string
  status: 'active' | 'inactive'
  shelfCount: number
  locationCount: number
  createdAt: string
  remark?: string
}

const warehouses = ref<Warehouse[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentWarehouse = ref<Warehouse | null>(null)
const searchKeyword = ref('')
const searchType = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const warehouseForm = ref({
  name: '',
  code: '',
  type: 'normal' as 'normal' | 'cold' | 'temporary',
  address: '',
  area: 0,
  capacity: 0,
  managerId: '',
  status: 'active' as 'active' | 'inactive',
  remark: ''
})

const managerOptions = [
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' }
]

const loadWarehouses = async () => {
  warehouses.value = [
    {
      id: 1,
      name: '主仓库',
      code: 'WH001',
      type: 'normal',
      address: '上海市浦东新区张江高科技园区',
      area: 2000,
      capacity: 10000,
      usedCapacity: 7500,
      managerId: 1,
      managerName: '张三',
      status: 'active',
      shelfCount: 50,
      locationCount: 500,
      createdAt: '2020-01-15'
    },
    {
      id: 2,
      name: '冷库A',
      code: 'WH002',
      type: 'cold',
      address: '上海市浦东新区张江高科技园区',
      area: 500,
      capacity: 2000,
      usedCapacity: 1500,
      managerId: 2,
      managerName: '李四',
      status: 'active',
      shelfCount: 20,
      locationCount: 200,
      createdAt: '2020-06-20',
      remark: '用于存储疫苗、生物制剂等需要冷链保存的商品'
    },
    {
      id: 3,
      name: '冷库B',
      code: 'WH003',
      type: 'cold',
      address: '上海市浦东新区张江高科技园区',
      area: 300,
      capacity: 1500,
      usedCapacity: 800,
      managerId: 3,
      managerName: '王五',
      status: 'active',
      shelfCount: 15,
      locationCount: 150,
      createdAt: '2021-03-10'
    },
    {
      id: 4,
      name: '临时仓库',
      code: 'WH004',
      type: 'temporary',
      address: '上海市浦东新区金桥开发区',
      area: 800,
      capacity: 3000,
      usedCapacity: 500,
      managerId: 1,
      managerName: '张三',
      status: 'active',
      shelfCount: 10,
      locationCount: 100,
      createdAt: '2023-11-01',
      remark: '用于促销期间临时存储商品'
    }
  ]
  setTotal(warehouses.value.length)
}

const filteredWarehouses = ref<Warehouse[]>([])

const handleSearch = () => {
  filteredWarehouses.value = warehouses.value.filter(warehouse => {
    const matchKeyword = !searchKeyword.value || 
      warehouse.name.includes(searchKeyword.value) ||
      warehouse.code.includes(searchKeyword.value) ||
      warehouse.address.includes(searchKeyword.value)
    
    const matchType = !searchType.value || warehouse.type === searchType.value
    const matchStatus = !searchStatus.value || warehouse.status === searchStatus.value
    
    return matchKeyword && matchType && matchStatus
  })
  setTotal(filteredWarehouses.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchType.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentWarehouse.value = null
  warehouseForm.value = {
    name: '',
    code: '',
    type: 'normal',
    address: '',
    area: 0,
    capacity: 0,
    managerId: '',
    status: 'active',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: Warehouse) => {
  currentWarehouse.value = row
  warehouseForm.value = {
    name: row.name,
    code: row.code,
    type: row.type,
    address: row.address,
    area: row.area,
    capacity: row.capacity,
    managerId: row.managerId.toString(),
    status: row.status,
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: Warehouse) => {
  currentWarehouse.value = row
  detailVisible.value = true
}

const handleDelete = (row: Warehouse) => {
  const index = warehouses.value.findIndex(w => w.id === row.id)
  if (index > -1) {
    warehouses.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!warehouseForm.value.name || !warehouseForm.value.code) {
    return
  }

  const manager = managerOptions.find(m => m.id.toString() === warehouseForm.value.managerId)

  if (currentWarehouse.value) {
    const index = warehouses.value.findIndex(w => w.id === currentWarehouse.value!.id)
    if (index > -1) {
      warehouses.value[index] = {
        ...warehouses.value[index],
        name: warehouseForm.value.name,
        code: warehouseForm.value.code,
        type: warehouseForm.value.type,
        address: warehouseForm.value.address,
        area: warehouseForm.value.area,
        capacity: warehouseForm.value.capacity,
        managerId: Number(warehouseForm.value.managerId),
        managerName: manager?.name || '',
        status: warehouseForm.value.status,
        remark: warehouseForm.value.remark
      }
    }
  } else {
    const newWarehouse: Warehouse = {
      id: warehouses.value.length + 1,
      name: warehouseForm.value.name,
      code: warehouseForm.value.code,
      type: warehouseForm.value.type,
      address: warehouseForm.value.address,
      area: warehouseForm.value.area,
      capacity: warehouseForm.value.capacity,
      usedCapacity: 0,
      managerId: Number(warehouseForm.value.managerId),
      managerName: manager?.name || '',
      status: warehouseForm.value.status,
      shelfCount: 0,
      locationCount: 0,
      createdAt: new Date().toLocaleDateString('zh-CN'),
      remark: warehouseForm.value.remark
    }
    warehouses.value.unshift(newWarehouse)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    normal: '普通仓库',
    cold: '冷库',
    temporary: '临时仓库'
  }
  return labels[type] || type
}

const getTypeClass = (type: string) => {
  const classes: Record<string, string> = {
    normal: 'bg-blue-100 text-blue-800',
    cold: 'bg-cyan-100 text-cyan-800',
    temporary: 'bg-yellow-100 text-yellow-800'
  }
  return classes[type] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '使用中',
    inactive: '已停用'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const getUsageRate = (warehouse: Warehouse) => {
  if (warehouse.capacity === 0) return 0
  return Math.round((warehouse.usedCapacity / warehouse.capacity) * 100)
}

const paginatedData = ref<Warehouse[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadWarehouses()
  handleSearch()
})

watch([page, pageSize, filteredWarehouses], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredWarehouses.value.slice(start, end)
  totalPages.value = Math.ceil(filteredWarehouses.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="warehouse-list">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>仓库管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增仓库
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="名称/编码/地址"
              class="w-56"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">仓库类型</label>
            <Select v-model="searchType" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">普通仓库</SelectItem>
                <SelectItem value="cold">冷库</SelectItem>
                <SelectItem value="temporary">临时仓库</SelectItem>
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
                <SelectItem value="active">使用中</SelectItem>
                <SelectItem value="inactive">已停用</SelectItem>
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-28">仓库编码</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">仓库名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">面积(m²)</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">容量使用</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">货架数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">库位数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.code }}</td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ row.name }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getTypeClass(row.type)">
                    {{ getTypeLabel(row.type) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.area }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all" 
                        :class="getUsageRate(row) > 80 ? 'bg-red-500' : getUsageRate(row) > 60 ? 'bg-yellow-500' : 'bg-green-500'"
                        :style="{ width: `${getUsageRate(row)}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500 w-10">{{ getUsageRate(row) }}%</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.shelfCount }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.locationCount }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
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
          <DialogTitle>{{ currentWarehouse ? '编辑仓库' : '新增仓库' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">仓库名称 <span class="text-red-500">*</span></label>
              <Input v-model="warehouseForm.name" placeholder="请输入仓库名称" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">仓库编码 <span class="text-red-500">*</span></label>
              <Input v-model="warehouseForm.code" placeholder="请输入仓库编码" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">仓库类型</label>
              <Select v-model="warehouseForm.type">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">普通仓库</SelectItem>
                  <SelectItem value="cold">冷库</SelectItem>
                  <SelectItem value="temporary">临时仓库</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">负责人</label>
              <Select v-model="warehouseForm.managerId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择负责人" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="manager in managerOptions" :key="manager.id" :value="manager.id.toString()">
                    {{ manager.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">面积(m²)</label>
              <Input type="number" v-model.number="warehouseForm.area" :min="0" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">容量(m³)</label>
              <Input type="number" v-model.number="warehouseForm.capacity" :min="0" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">状态</label>
              <Select v-model="warehouseForm.status">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">使用中</SelectItem>
                  <SelectItem value="inactive">已停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">地址</label>
            <Input v-model="warehouseForm.address" placeholder="请输入仓库地址" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea 
              v-model="warehouseForm.remark"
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
          <DialogTitle>仓库详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentWarehouse" class="space-y-4">
          <div class="flex items-center gap-4 pb-4 border-b">
            <div class="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center">
              <Building class="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold">{{ currentWarehouse.name }}</h3>
              <div class="flex items-center gap-2 mt-1">
                <Badge :class="getTypeClass(currentWarehouse.type)">{{ getTypeLabel(currentWarehouse.type) }}</Badge>
                <Badge :class="getStatusClass(currentWarehouse.status)">{{ getStatusLabel(currentWarehouse.status) }}</Badge>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">仓库编码</div>
              <div class="font-medium">{{ currentWarehouse.code }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">负责人</div>
              <div class="font-medium">{{ currentWarehouse.managerName }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">面积</div>
              <div class="font-medium">{{ currentWarehouse.area }} m²</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">容量使用</div>
              <div class="flex items-center gap-2">
                <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    class="h-full rounded-full transition-all" 
                    :class="getUsageRate(currentWarehouse) > 80 ? 'bg-red-500' : getUsageRate(currentWarehouse) > 60 ? 'bg-yellow-500' : 'bg-green-500'"
                    :style="{ width: `${getUsageRate(currentWarehouse)}%` }"
                  ></div>
                </div>
                <span class="text-sm text-gray-600">{{ currentWarehouse.usedCapacity }}/{{ currentWarehouse.capacity }} m³</span>
              </div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">货架数</div>
              <div class="font-medium">{{ currentWarehouse.shelfCount }} 个</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">库位数</div>
              <div class="font-medium">{{ currentWarehouse.locationCount }} 个</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">创建时间</div>
              <div class="font-medium">{{ currentWarehouse.createdAt }}</div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500 flex items-center gap-1">
              <MapPin class="w-4 h-4" />
              地址
            </div>
            <div class="text-sm text-gray-700">{{ currentWarehouse.address }}</div>
          </div>

          <div v-if="currentWarehouse.remark" class="space-y-2">
            <div class="text-sm text-gray-500">备注</div>
            <div class="text-sm text-gray-700">{{ currentWarehouse.remark }}</div>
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
.warehouse-list {
  padding: 0;
}
</style>
