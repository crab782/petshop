<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Plus, Edit, Trash2, Eye, Phone, Mail, User } from 'lucide-vue-next'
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

interface WarehouseStaff {
  id: number
  name: string
  employeeId: string
  phone: string
  email: string
  position: string
  warehouseId: number
  warehouseName: string
  status: 'active' | 'inactive'
  joinDate: string
  workYears: number
  responsibilities: string[]
}

const staffList = ref<WarehouseStaff[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentStaff = ref<WarehouseStaff | null>(null)
const searchKeyword = ref('')
const searchWarehouse = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const staffForm = ref({
  name: '',
  employeeId: '',
  phone: '',
  email: '',
  position: '',
  warehouseId: '',
  status: 'active' as 'active' | 'inactive',
  responsibilities: [] as string[]
})

const warehouseOptions = [
  { id: 1, name: '主仓库' },
  { id: 2, name: '冷库A' },
  { id: 3, name: '冷库B' },
  { id: 4, name: '临时仓库' }
]

const positionOptions = [
  '仓库主管',
  '仓库管理员',
  '理货员',
  '叉车司机',
  '质检员',
  '录入员'
]

const responsibilityOptions = [
  '入库管理',
  '出库管理',
  '库存盘点',
  '质量检验',
  '设备维护',
  '数据录入',
  '安全管理',
  '冷链监控'
]

const loadStaffList = async () => {
  staffList.value = [
    {
      id: 1,
      name: '张三',
      employeeId: 'WH001',
      phone: '13800138001',
      email: 'zhangsan@petshop.com',
      position: '仓库主管',
      warehouseId: 1,
      warehouseName: '主仓库',
      status: 'active',
      joinDate: '2020-03-15',
      workYears: 4,
      responsibilities: ['入库管理', '出库管理', '库存盘点', '安全管理']
    },
    {
      id: 2,
      name: '李四',
      employeeId: 'WH002',
      phone: '13900139002',
      email: 'lisi@petshop.com',
      position: '仓库管理员',
      warehouseId: 1,
      warehouseName: '主仓库',
      status: 'active',
      joinDate: '2021-06-20',
      workYears: 3,
      responsibilities: ['入库管理', '出库管理', '数据录入']
    },
    {
      id: 3,
      name: '王五',
      employeeId: 'WH003',
      phone: '13700137003',
      email: 'wangwu@petshop.com',
      position: '质检员',
      warehouseId: 2,
      warehouseName: '冷库A',
      status: 'active',
      joinDate: '2022-01-10',
      workYears: 2,
      responsibilities: ['质量检验', '冷链监控']
    },
    {
      id: 4,
      name: '赵六',
      employeeId: 'WH004',
      phone: '13600136004',
      email: 'zhaoliu@petshop.com',
      position: '叉车司机',
      warehouseId: 1,
      warehouseName: '主仓库',
      status: 'active',
      joinDate: '2022-08-05',
      workYears: 2,
      responsibilities: ['入库管理', '出库管理', '设备维护']
    },
    {
      id: 5,
      name: '孙七',
      employeeId: 'WH005',
      phone: '13500135005',
      email: 'sunqi@petshop.com',
      position: '理货员',
      warehouseId: 3,
      warehouseName: '冷库B',
      status: 'inactive',
      joinDate: '2023-02-28',
      workYears: 1,
      responsibilities: ['入库管理', '库存盘点']
    }
  ]
  setTotal(staffList.value.length)
}

const filteredStaff = ref<WarehouseStaff[]>([])

const handleSearch = () => {
  filteredStaff.value = staffList.value.filter(staff => {
    const matchKeyword = !searchKeyword.value || 
      staff.name.includes(searchKeyword.value) ||
      staff.employeeId.includes(searchKeyword.value) ||
      staff.phone.includes(searchKeyword.value)
    
    const matchWarehouse = !searchWarehouse.value || staff.warehouseId.toString() === searchWarehouse.value
    const matchStatus = !searchStatus.value || staff.status === searchStatus.value
    
    return matchKeyword && matchWarehouse && matchStatus
  })
  setTotal(filteredStaff.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchWarehouse.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentStaff.value = null
  staffForm.value = {
    name: '',
    employeeId: '',
    phone: '',
    email: '',
    position: '',
    warehouseId: '',
    status: 'active',
    responsibilities: []
  }
  dialogVisible.value = true
}

const handleEdit = (row: WarehouseStaff) => {
  currentStaff.value = row
  staffForm.value = {
    name: row.name,
    employeeId: row.employeeId,
    phone: row.phone,
    email: row.email,
    position: row.position,
    warehouseId: row.warehouseId.toString(),
    status: row.status,
    responsibilities: [...row.responsibilities]
  }
  dialogVisible.value = true
}

const handleView = (row: WarehouseStaff) => {
  currentStaff.value = row
  detailVisible.value = true
}

const handleDelete = (row: WarehouseStaff) => {
  const index = staffList.value.findIndex(s => s.id === row.id)
  if (index > -1) {
    staffList.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!staffForm.value.name || !staffForm.value.employeeId || !staffForm.value.phone) {
    return
  }

  const warehouse = warehouseOptions.find(w => w.id.toString() === staffForm.value.warehouseId)

  if (currentStaff.value) {
    const index = staffList.value.findIndex(s => s.id === currentStaff.value!.id)
    if (index > -1) {
      staffList.value[index] = {
        ...staffList.value[index],
        name: staffForm.value.name,
        employeeId: staffForm.value.employeeId,
        phone: staffForm.value.phone,
        email: staffForm.value.email,
        position: staffForm.value.position,
        warehouseId: Number(staffForm.value.warehouseId),
        warehouseName: warehouse?.name || '',
        status: staffForm.value.status,
        responsibilities: staffForm.value.responsibilities
      }
    }
  } else {
    const newStaff: WarehouseStaff = {
      id: staffList.value.length + 1,
      name: staffForm.value.name,
      employeeId: staffForm.value.employeeId,
      phone: staffForm.value.phone,
      email: staffForm.value.email,
      position: staffForm.value.position,
      warehouseId: Number(staffForm.value.warehouseId),
      warehouseName: warehouse?.name || '',
      status: staffForm.value.status,
      joinDate: new Date().toLocaleDateString('zh-CN'),
      workYears: 0,
      responsibilities: staffForm.value.responsibilities
    }
    staffList.value.unshift(newStaff)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '在职',
    inactive: '离职'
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

const paginatedData = ref<WarehouseStaff[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadStaffList()
  handleSearch()
})

watch([page, pageSize, filteredStaff], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredStaff.value.slice(start, end)
  totalPages.value = Math.ceil(filteredStaff.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="warehouse-staff">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>仓库人员管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增人员
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="姓名/工号/电话"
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
                <SelectItem value="active">在职</SelectItem>
                <SelectItem value="inactive">离职</SelectItem>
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">工号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">姓名</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-28">职位</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">联系电话</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">所属仓库</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-20">工龄</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.employeeId }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <span class="text-sm font-semibold text-blue-800">{{ row.name.charAt(0) }}</span>
                    </div>
                    <span class="text-sm font-medium text-gray-900">{{ row.name }}</span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <Badge variant="outline">{{ row.position }}</Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.phone }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.warehouseName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.workYears }} 年</td>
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
          <DialogTitle>{{ currentStaff ? '编辑人员' : '新增人员' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">姓名 <span class="text-red-500">*</span></label>
              <Input v-model="staffForm.name" placeholder="请输入姓名" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">工号 <span class="text-red-500">*</span></label>
              <Input v-model="staffForm.employeeId" placeholder="请输入工号" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">联系电话 <span class="text-red-500">*</span></label>
              <Input v-model="staffForm.phone" placeholder="请输入联系电话" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">邮箱</label>
              <Input v-model="staffForm.email" placeholder="请输入邮箱" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">职位</label>
              <Select v-model="staffForm.position">
                <SelectTrigger>
                  <SelectValue placeholder="请选择职位" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="position in positionOptions" :key="position" :value="position">
                    {{ position }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">所属仓库</label>
              <Select v-model="staffForm.warehouseId">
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
              <label class="text-sm font-medium text-gray-700">状态</label>
              <Select v-model="staffForm.status">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">在职</SelectItem>
                  <SelectItem value="inactive">离职</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">工作职责</label>
            <div class="grid grid-cols-4 gap-2 p-3 border rounded-md">
              <label v-for="resp in responsibilityOptions" :key="resp" class="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  :checked="staffForm.responsibilities.includes(resp)"
                  @change="(e) => {
                    if ((e.target as HTMLInputElement).checked) {
                      staffForm.responsibilities.push(resp)
                    } else {
                      staffForm.responsibilities = staffForm.responsibilities.filter(r => r !== resp)
                    }
                  }"
                  class="rounded border-gray-300"
                />
                <span class="text-sm">{{ resp }}</span>
              </label>
            </div>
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
          <DialogTitle>人员详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentStaff" class="space-y-4">
          <div class="flex items-center gap-4 pb-4 border-b">
            <div class="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <span class="text-2xl font-semibold text-blue-800">{{ currentStaff.name.charAt(0) }}</span>
            </div>
            <div>
              <h3 class="text-lg font-semibold">{{ currentStaff.name }}</h3>
              <div class="flex items-center gap-2 mt-1">
                <Badge variant="outline">{{ currentStaff.position }}</Badge>
                <Badge :class="getStatusClass(currentStaff.status)">{{ getStatusLabel(currentStaff.status) }}</Badge>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-3">
              <User class="w-5 h-5 text-gray-400" />
              <div>
                <div class="text-sm text-gray-500">工号</div>
                <div class="font-medium">{{ currentStaff.employeeId }}</div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <Phone class="w-5 h-5 text-gray-400" />
              <div>
                <div class="text-sm text-gray-500">联系电话</div>
                <div class="font-medium">{{ currentStaff.phone }}</div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <Mail class="w-5 h-5 text-gray-400" />
              <div>
                <div class="text-sm text-gray-500">邮箱</div>
                <div class="font-medium">{{ currentStaff.email || '-' }}</div>
              </div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">所属仓库</div>
              <div class="font-medium">{{ currentStaff.warehouseName }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">入职日期</div>
              <div class="font-medium">{{ currentStaff.joinDate }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">工龄</div>
              <div class="font-medium">{{ currentStaff.workYears }} 年</div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500">工作职责</div>
            <div class="flex flex-wrap gap-2">
              <Badge v-for="resp in currentStaff.responsibilities" :key="resp" variant="outline">
                {{ resp }}
              </Badge>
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
.warehouse-staff {
  padding: 0;
}
</style>
