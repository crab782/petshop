<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Plus, Edit, Trash2, Eye, Layers } from 'lucide-vue-next'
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

interface Shelf {
  id: number
  code: string
  name: string
  warehouseId: number
  warehouseName: string
  locationCount: number
  usedLocations: number
  rows: number
  columns: number
  layers: number
  maxWeight: number
  currentWeight: number
  status: 'active' | 'inactive'
  createdAt: string
  remark?: string
}

const shelves = ref<Shelf[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentShelf = ref<Shelf | null>(null)
const searchKeyword = ref('')
const searchWarehouse = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const shelfForm = ref({
  code: '',
  name: '',
  warehouseId: '',
  rows: 5,
  columns: 10,
  layers: 4,
  maxWeight: 500,
  status: 'active' as 'active' | 'inactive',
  remark: ''
})

const warehouseOptions = [
  { id: 1, name: '主仓库' },
  { id: 2, name: '冷库A' },
  { id: 3, name: '冷库B' },
  { id: 4, name: '临时仓库' }
]

const loadShelves = async () => {
  shelves.value = [
    {
      id: 1,
      code: 'S001',
      name: 'A区货架-01',
      warehouseId: 1,
      warehouseName: '主仓库',
      locationCount: 200,
      usedLocations: 150,
      rows: 5,
      columns: 10,
      layers: 4,
      maxWeight: 500,
      currentWeight: 320,
      status: 'active',
      createdAt: '2020-02-15'
    },
    {
      id: 2,
      code: 'S002',
      name: 'A区货架-02',
      warehouseId: 1,
      warehouseName: '主仓库',
      locationCount: 200,
      usedLocations: 180,
      rows: 5,
      columns: 10,
      layers: 4,
      maxWeight: 500,
      currentWeight: 410,
      status: 'active',
      createdAt: '2020-02-15'
    },
    {
      id: 3,
      code: 'S003',
      name: 'B区货架-01',
      warehouseId: 1,
      warehouseName: '主仓库',
      locationCount: 150,
      usedLocations: 80,
      rows: 5,
      columns: 10,
      layers: 3,
      maxWeight: 400,
      currentWeight: 200,
      status: 'active',
      createdAt: '2020-03-20'
    },
    {
      id: 4,
      code: 'S004',
      name: '冷库货架-01',
      warehouseId: 2,
      warehouseName: '冷库A',
      locationCount: 120,
      usedLocations: 95,
      rows: 4,
      columns: 10,
      layers: 3,
      maxWeight: 300,
      currentWeight: 180,
      status: 'active',
      createdAt: '2020-06-25',
      remark: '用于存储冷链商品'
    },
    {
      id: 5,
      code: 'S005',
      name: '临时货架-01',
      warehouseId: 4,
      warehouseName: '临时仓库',
      locationCount: 100,
      usedLocations: 30,
      rows: 4,
      columns: 5,
      layers: 5,
      maxWeight: 350,
      currentWeight: 80,
      status: 'inactive',
      createdAt: '2023-11-01',
      remark: '促销期间使用'
    }
  ]
  setTotal(shelves.value.length)
}

const filteredShelves = ref<Shelf[]>([])

const handleSearch = () => {
  filteredShelves.value = shelves.value.filter(shelf => {
    const matchKeyword = !searchKeyword.value || 
      shelf.code.includes(searchKeyword.value) ||
      shelf.name.includes(searchKeyword.value)
    
    const matchWarehouse = !searchWarehouse.value || shelf.warehouseId.toString() === searchWarehouse.value
    const matchStatus = !searchStatus.value || shelf.status === searchStatus.value
    
    return matchKeyword && matchWarehouse && matchStatus
  })
  setTotal(filteredShelves.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchWarehouse.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentShelf.value = null
  shelfForm.value = {
    code: '',
    name: '',
    warehouseId: '',
    rows: 5,
    columns: 10,
    layers: 4,
    maxWeight: 500,
    status: 'active',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: Shelf) => {
  currentShelf.value = row
  shelfForm.value = {
    code: row.code,
    name: row.name,
    warehouseId: row.warehouseId.toString(),
    rows: row.rows,
    columns: row.columns,
    layers: row.layers,
    maxWeight: row.maxWeight,
    status: row.status,
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: Shelf) => {
  currentShelf.value = row
  detailVisible.value = true
}

const handleDelete = (row: Shelf) => {
  const index = shelves.value.findIndex(s => s.id === row.id)
  if (index > -1) {
    shelves.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!shelfForm.value.code || !shelfForm.value.name || !shelfForm.value.warehouseId) {
    return
  }

  const warehouse = warehouseOptions.find(w => w.id.toString() === shelfForm.value.warehouseId)
  const locationCount = shelfForm.value.rows * shelfForm.value.columns * shelfForm.value.layers

  if (currentShelf.value) {
    const index = shelves.value.findIndex(s => s.id === currentShelf.value!.id)
    if (index > -1) {
      shelves.value[index] = {
        ...shelves.value[index],
        code: shelfForm.value.code,
        name: shelfForm.value.name,
        warehouseId: Number(shelfForm.value.warehouseId),
        warehouseName: warehouse?.name || '',
        rows: shelfForm.value.rows,
        columns: shelfForm.value.columns,
        layers: shelfForm.value.layers,
        locationCount,
        maxWeight: shelfForm.value.maxWeight,
        status: shelfForm.value.status,
        remark: shelfForm.value.remark
      }
    }
  } else {
    const newShelf: Shelf = {
      id: shelves.value.length + 1,
      code: shelfForm.value.code,
      name: shelfForm.value.name,
      warehouseId: Number(shelfForm.value.warehouseId),
      warehouseName: warehouse?.name || '',
      locationCount,
      usedLocations: 0,
      rows: shelfForm.value.rows,
      columns: shelfForm.value.columns,
      layers: shelfForm.value.layers,
      maxWeight: shelfForm.value.maxWeight,
      currentWeight: 0,
      status: shelfForm.value.status,
      createdAt: new Date().toLocaleDateString('zh-CN'),
      remark: shelfForm.value.remark
    }
    shelves.value.unshift(newShelf)
  }
  
  dialogVisible.value = false
  handleSearch()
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

const getUsageRate = (shelf: Shelf) => {
  if (shelf.locationCount === 0) return 0
  return Math.round((shelf.usedLocations / shelf.locationCount) * 100)
}

const getWeightRate = (shelf: Shelf) => {
  if (shelf.maxWeight === 0) return 0
  return Math.round((shelf.currentWeight / shelf.maxWeight) * 100)
}

const paginatedData = ref<Shelf[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadShelves()
  handleSearch()
})

watch([page, pageSize, filteredShelves], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredShelves.value.slice(start, end)
  totalPages.value = Math.ceil(filteredShelves.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="shelf-list">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>货架管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增货架
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="编码/名称"
              class="w-56"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">所属仓库</label>
            <Select v-model="searchWarehouse" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="warehouse in warehouseOptions" :key="warehouse.id" :value="warehouse.id.toString()">
                  {{ warehouse.name }}
                </SelectItem>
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">货架编码</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">货架名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">所属仓库</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-28">规格(行×列×层)</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">库位数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">库位使用率</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">承重使用率</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.code }}</td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ row.name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.warehouseName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.rows }}×{{ row.columns }}×{{ row.layers }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.locationCount }}</td>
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
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all" 
                        :class="getWeightRate(row) > 80 ? 'bg-red-500' : getWeightRate(row) > 60 ? 'bg-yellow-500' : 'bg-blue-500'"
                        :style="{ width: `${getWeightRate(row)}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500 w-16">{{ row.currentWeight }}/{{ row.maxWeight }}kg</span>
                  </div>
                </td>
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
          <DialogTitle>{{ currentShelf ? '编辑货架' : '新增货架' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">货架编码 <span class="text-red-500">*</span></label>
              <Input v-model="shelfForm.code" placeholder="请输入货架编码" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">货架名称 <span class="text-red-500">*</span></label>
              <Input v-model="shelfForm.name" placeholder="请输入货架名称" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">所属仓库 <span class="text-red-500">*</span></label>
              <Select v-model="shelfForm.warehouseId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择仓库" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="warehouse in warehouseOptions" :key="warehouse.id" :value="warehouse.id.toString()">
                    {{ warehouse.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">最大承重(kg)</label>
              <Input type="number" v-model.number="shelfForm.maxWeight" :min="0" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">行数</label>
              <Input type="number" v-model.number="shelfForm.rows" :min="1" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">列数</label>
              <Input type="number" v-model.number="shelfForm.columns" :min="1" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">层数</label>
              <Input type="number" v-model.number="shelfForm.layers" :min="1" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">状态</label>
              <Select v-model="shelfForm.status">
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
          <div class="p-3 bg-gray-50 rounded-md">
            <span class="text-sm text-gray-600">预计库位数：</span>
            <span class="text-sm font-semibold text-blue-600">{{ shelfForm.rows * shelfForm.columns * shelfForm.layers }} 个</span>
            <span class="text-sm text-gray-500 ml-2">(行 × 列 × 层)</span>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea 
              v-model="shelfForm.remark"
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
          <DialogTitle>货架详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentShelf" class="space-y-4">
          <div class="flex items-center gap-4 pb-4 border-b">
            <div class="w-16 h-16 rounded-xl bg-purple-100 flex items-center justify-center">
              <Layers class="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold">{{ currentShelf.name }}</h3>
              <div class="flex items-center gap-2 mt-1">
                <Badge variant="outline">{{ currentShelf.code }}</Badge>
                <Badge :class="getStatusClass(currentShelf.status)">{{ getStatusLabel(currentShelf.status) }}</Badge>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">所属仓库</div>
              <div class="font-medium">{{ currentShelf.warehouseName }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">规格</div>
              <div class="font-medium">{{ currentShelf.rows }}行 × {{ currentShelf.columns }}列 × {{ currentShelf.layers }}层</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">库位数</div>
              <div class="font-medium">{{ currentShelf.locationCount }} 个</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">已使用库位</div>
              <div class="font-medium">{{ currentShelf.usedLocations }} 个</div>
            </div>
            <div class="col-span-2 space-y-2">
              <div class="text-sm text-gray-500">库位使用率</div>
              <div class="flex items-center gap-2">
                <div class="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    class="h-full rounded-full transition-all" 
                    :class="getUsageRate(currentShelf) > 80 ? 'bg-red-500' : getUsageRate(currentShelf) > 60 ? 'bg-yellow-500' : 'bg-green-500'"
                    :style="{ width: `${getUsageRate(currentShelf)}%` }"
                  ></div>
                </div>
                <span class="text-sm font-medium">{{ getUsageRate(currentShelf) }}%</span>
              </div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">最大承重</div>
              <div class="font-medium">{{ currentShelf.maxWeight }} kg</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">当前承重</div>
              <div class="font-medium">{{ currentShelf.currentWeight }} kg</div>
            </div>
            <div class="col-span-2 space-y-2">
              <div class="text-sm text-gray-500">承重使用率</div>
              <div class="flex items-center gap-2">
                <div class="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    class="h-full rounded-full transition-all" 
                    :class="getWeightRate(currentShelf) > 80 ? 'bg-red-500' : getWeightRate(currentShelf) > 60 ? 'bg-yellow-500' : 'bg-blue-500'"
                    :style="{ width: `${getWeightRate(currentShelf)}%` }"
                  ></div>
                </div>
                <span class="text-sm font-medium">{{ getWeightRate(currentShelf) }}%</span>
              </div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">创建时间</div>
              <div class="font-medium">{{ currentShelf.createdAt }}</div>
            </div>
          </div>

          <div v-if="currentShelf.remark" class="space-y-2">
            <div class="text-sm text-gray-500">备注</div>
            <div class="text-sm text-gray-700">{{ currentShelf.remark }}</div>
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
.shelf-list {
  padding: 0;
}
</style>
