<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { Plus, Edit, Trash2, Eye, Phone, Mail, Building } from 'lucide-vue-next'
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

interface Supplier {
  id: number
  name: string
  contact: string
  phone: string
  email: string
  address: string
  category: string
  status: 'active' | 'inactive'
  rating: number
  totalOrders: number
  totalAmount: number
  createdAt: string
  remark?: string
}

const suppliers = ref<Supplier[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentSupplier = ref<Supplier | null>(null)
const searchKeyword = ref('')
const searchCategory = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const supplierForm = ref({
  name: '',
  contact: '',
  phone: '',
  email: '',
  address: '',
  category: '',
  status: 'active' as 'active' | 'inactive',
  remark: ''
})

const categoryOptions = [
  { label: '宠物食品', value: 'food' },
  { label: '宠物用品', value: 'supplies' },
  { label: '宠物医疗', value: 'medical' },
  { label: '宠物玩具', value: 'toys' },
  { label: '宠物服装', value: 'clothing' },
  { label: '其他', value: 'other' }
]

const loadSuppliers = async () => {
  suppliers.value = [
    {
      id: 1,
      name: '宠物食品有限公司',
      contact: '张经理',
      phone: '13800138001',
      email: 'zhang@petfood.com',
      address: '上海市浦东新区张江高科技园区',
      category: 'food',
      status: 'active',
      rating: 4.8,
      totalOrders: 156,
      totalAmount: 856000,
      createdAt: '2023-01-15',
      remark: '主要供应商，合作稳定'
    },
    {
      id: 2,
      name: '宠物用品批发商',
      contact: '李总',
      phone: '13900139002',
      email: 'li@petsupplies.com',
      address: '广州市天河区体育西路',
      category: 'supplies',
      status: 'active',
      rating: 4.5,
      totalOrders: 98,
      totalAmount: 423000,
      createdAt: '2023-03-20'
    },
    {
      id: 3,
      name: '宠物医疗器材公司',
      contact: '王经理',
      phone: '13700137003',
      email: 'wang@petmedical.com',
      address: '北京市朝阳区建国路',
      category: 'medical',
      status: 'active',
      rating: 4.6,
      totalOrders: 45,
      totalAmount: 289000,
      createdAt: '2023-05-10'
    },
    {
      id: 4,
      name: '宠物玩具供应商',
      contact: '赵总',
      phone: '13600136004',
      email: 'zhao@pettoys.com',
      address: '深圳市南山区科技园',
      category: 'toys',
      status: 'active',
      rating: 4.2,
      totalOrders: 67,
      totalAmount: 156000,
      createdAt: '2023-06-25'
    },
    {
      id: 5,
      name: '宠物服装供应商',
      contact: '孙经理',
      phone: '13500135005',
      email: 'sun@petclothing.com',
      address: '杭州市西湖区文三路',
      category: 'clothing',
      status: 'inactive',
      rating: 3.8,
      totalOrders: 23,
      totalAmount: 67000,
      createdAt: '2023-08-15',
      remark: '暂停合作，质量不稳定'
    }
  ]
  setTotal(suppliers.value.length)
}

const filteredSuppliers = ref<Supplier[]>([])

const handleSearch = () => {
  filteredSuppliers.value = suppliers.value.filter(supplier => {
    const matchKeyword = !searchKeyword.value || 
      supplier.name.includes(searchKeyword.value) ||
      supplier.contact.includes(searchKeyword.value) ||
      supplier.phone.includes(searchKeyword.value)
    
    const matchCategory = !searchCategory.value || supplier.category === searchCategory.value
    const matchStatus = !searchStatus.value || supplier.status === searchStatus.value
    
    return matchKeyword && matchCategory && matchStatus
  })
  setTotal(filteredSuppliers.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchCategory.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentSupplier.value = null
  supplierForm.value = {
    name: '',
    contact: '',
    phone: '',
    email: '',
    address: '',
    category: '',
    status: 'active',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: Supplier) => {
  currentSupplier.value = row
  supplierForm.value = {
    name: row.name,
    contact: row.contact,
    phone: row.phone,
    email: row.email,
    address: row.address,
    category: row.category,
    status: row.status,
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: Supplier) => {
  currentSupplier.value = row
  detailVisible.value = true
}

const handleDelete = (row: Supplier) => {
  const index = suppliers.value.findIndex(s => s.id === row.id)
  if (index > -1) {
    suppliers.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!supplierForm.value.name || !supplierForm.value.contact || !supplierForm.value.phone) {
    return
  }

  if (currentSupplier.value) {
    const index = suppliers.value.findIndex(s => s.id === currentSupplier.value!.id)
    if (index > -1) {
      suppliers.value[index] = {
        ...suppliers.value[index],
        ...supplierForm.value
      }
    }
  } else {
    const newSupplier: Supplier = {
      id: suppliers.value.length + 1,
      name: supplierForm.value.name,
      contact: supplierForm.value.contact,
      phone: supplierForm.value.phone,
      email: supplierForm.value.email,
      address: supplierForm.value.address,
      category: supplierForm.value.category,
      status: supplierForm.value.status,
      rating: 0,
      totalOrders: 0,
      totalAmount: 0,
      createdAt: new Date().toLocaleDateString('zh-CN'),
      remark: supplierForm.value.remark
    }
    suppliers.value.unshift(newSupplier)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getCategoryLabel = (category: string) => {
  const option = categoryOptions.find(o => o.value === category)
  return option?.label || category
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '合作中',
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

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

const renderRating = (rating: number) => {
  return '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating))
}

const paginatedData = ref<Supplier[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadSuppliers()
  handleSearch()
})

watch([page, pageSize, filteredSuppliers], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredSuppliers.value.slice(start, end)
  totalPages.value = Math.ceil(filteredSuppliers.value.length / pageSize.value)
}, { immediate: true })
</script>

<template>
  <div class="supplier-list">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>供应商管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增供应商
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="名称/联系人/电话"
              class="w-56"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">供应类别</label>
            <Select v-model="searchCategory" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部类别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in categoryOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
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
                <SelectItem value="active">合作中</SelectItem>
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">供应商名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">联系人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">联系电话</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">供应类别</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-28">评分</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">订单数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">累计金额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ row.name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.contact }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.phone }}</td>
                <td class="py-3 px-4">
                  <Badge variant="outline">{{ getCategoryLabel(row.category) }}</Badge>
                </td>
                <td class="py-3 px-4">
                  <span class="text-yellow-500">{{ renderRating(row.rating) }}</span>
                  <span class="text-xs text-gray-500 ml-1">{{ row.rating }}</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.totalOrders }}</td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatCurrency(row.totalAmount) }}</td>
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
          <DialogTitle>{{ currentSupplier ? '编辑供应商' : '新增供应商' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">供应商名称 <span class="text-red-500">*</span></label>
              <Input v-model="supplierForm.name" placeholder="请输入供应商名称" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">联系人 <span class="text-red-500">*</span></label>
              <Input v-model="supplierForm.contact" placeholder="请输入联系人" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">联系电话 <span class="text-red-500">*</span></label>
              <Input v-model="supplierForm.phone" placeholder="请输入联系电话" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">邮箱</label>
              <Input v-model="supplierForm.email" placeholder="请输入邮箱" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">供应类别</label>
              <Select v-model="supplierForm.category">
                <SelectTrigger>
                  <SelectValue placeholder="请选择供应类别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in categoryOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">状态</label>
              <Select v-model="supplierForm.status">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">合作中</SelectItem>
                  <SelectItem value="inactive">已停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">地址</label>
            <Input v-model="supplierForm.address" placeholder="请输入地址" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea 
              v-model="supplierForm.remark"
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
          <DialogTitle>供应商详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentSupplier" class="space-y-4">
          <div class="flex items-center gap-4 pb-4 border-b">
            <div class="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <Building class="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold">{{ currentSupplier.name }}</h3>
              <div class="flex items-center gap-2 mt-1">
                <Badge variant="outline">{{ getCategoryLabel(currentSupplier.category) }}</Badge>
                <Badge :class="getStatusClass(currentSupplier.status)">{{ getStatusLabel(currentSupplier.status) }}</Badge>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-3">
              <Phone class="w-5 h-5 text-gray-400" />
              <div>
                <div class="text-sm text-gray-500">联系电话</div>
                <div class="font-medium">{{ currentSupplier.phone }}</div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <Mail class="w-5 h-5 text-gray-400" />
              <div>
                <div class="text-sm text-gray-500">邮箱</div>
                <div class="font-medium">{{ currentSupplier.email || '-' }}</div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4 py-4 border-y">
            <div class="text-center">
              <div class="text-2xl font-semibold text-yellow-500">{{ currentSupplier.rating }}</div>
              <div class="text-sm text-gray-500 mt-1">评分</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-semibold text-blue-600">{{ currentSupplier.totalOrders }}</div>
              <div class="text-sm text-gray-500 mt-1">订单数</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-semibold text-red-600">{{ formatCurrency(currentSupplier.totalAmount) }}</div>
              <div class="text-sm text-gray-500 mt-1">累计金额</div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500">地址</div>
            <div class="text-sm">{{ currentSupplier.address || '-' }}</div>
          </div>

          <div class="space-y-2">
            <div class="text-sm text-gray-500">创建时间</div>
            <div class="text-sm">{{ currentSupplier.createdAt }}</div>
          </div>

          <div v-if="currentSupplier.remark" class="space-y-2">
            <div class="text-sm text-gray-500">备注</div>
            <div class="text-sm">{{ currentSupplier.remark }}</div>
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
.supplier-list {
  padding: 0;
}
</style>
