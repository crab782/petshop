<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RotateCcw, Check, X } from 'lucide-vue-next'
import { toast } from 'sonner'
import {
  getMerchantServices,
  addService,
  updateService,
  deleteService,
  batchUpdateServiceStatus,
  batchDeleteServices,
  type MerchantService
} from '@/api/merchant'
import { usePagination } from '@/composables/usePagination'

const serviceList = ref<MerchantService[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加服务')
const selectedServices = ref<MerchantService[]>([])
const serviceForm = ref({
  id: 0,
  name: '',
  description: '',
  price: 0,
  duration: 0,
  category: '',
  image: ''
})

const formErrors = ref<Record<string, string>>({})

const serviceTypes = ['美容', '健康', '寄养', '饮食', '接送', '训练']

const searchForm = ref({
  keyword: '',
  minPrice: '',
  maxPrice: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchServices = async () => {
  loading.value = true
  try {
    const res = await getMerchantServices()
    let data = res || []

    if (searchForm.value.keyword) {
      data = data.filter(s => s.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()))
    }
    if (searchForm.value.minPrice) {
      data = data.filter(s => s.price >= Number(searchForm.value.minPrice))
    }
    if (searchForm.value.maxPrice) {
      data = data.filter(s => s.price <= Number(searchForm.value.maxPrice))
    }
    if (searchForm.value.status) {
      data = data.filter(s => s.status === searchForm.value.status)
    }

    serviceList.value = data
    setTotal(data.length)
  } catch (error) {
    console.error('获取服务列表失败:', error)
    toast.error('获取服务列表失败，请稍后重试')
    serviceList.value = []
  } finally {
    loading.value = false
  }
}

const paginatedServices = () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return serviceList.value.slice(start, end)
}

const handleSearch = () => {
  setPage(1)
  fetchServices()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    minPrice: '',
    maxPrice: '',
    status: ''
  }
  resetPagination()
  fetchServices()
}

const handleSelectionChange = (row: MerchantService, isSelected: boolean) => {
  if (isSelected) {
    selectedServices.value.push(row)
  } else {
    selectedServices.value = selectedServices.value.filter(s => s.id !== row.id)
  }
}

const toggleSelectAll = (isSelected: boolean) => {
  if (isSelected) {
    selectedServices.value = [...paginatedServices()]
  } else {
    selectedServices.value = []
  }
}

const isRowSelected = (row: MerchantService) => {
  return selectedServices.value.some(s => s.id === row.id)
}

const isAllSelected = () => {
  return paginatedServices().length > 0 && paginatedServices().every(s => selectedServices.value.some(sel => sel.id === s.id))
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  dialogTitle.value = '添加服务'
  serviceForm.value = { id: 0, name: '', description: '', price: 0, duration: 0, category: '', image: '' }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: MerchantService) => {
  dialogTitle.value = '编辑服务'
  serviceForm.value = { ...row }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: MerchantService) => {
  if (!confirm(`确定要删除服务"${row.name}"吗？`)) {
    return
  }
  try {
    await deleteService(row.id)
    toast.success('删除成功')
    fetchServices()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const handleStatusChange = async (row: MerchantService, status: boolean) => {
  try {
    const newStatus = status ? 'enabled' : 'disabled'
    await updateService(row.id, { status: newStatus } as any)
    toast.success(newStatus === 'enabled' ? '已启用' : '已禁用')
    fetchServices()
  } catch (error) {
    console.error('状态更新失败:', error)
    toast.error('状态更新失败，请稍后重试')
    fetchServices()
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!serviceForm.value.name) {
    formErrors.value.name = '请输入服务名称'
  }
  if (!serviceForm.value.price) {
    formErrors.value.price = '请输入服务价格'
  }
  if (!serviceForm.value.duration) {
    formErrors.value.duration = '请输入服务时长'
  }

  return Object.keys(formErrors.value).length === 0
}

const submitForm = async () => {
  if (!validateForm()) return
  
  try {
    const data = {
      name: serviceForm.value.name,
      description: serviceForm.value.description,
      price: serviceForm.value.price,
      duration: serviceForm.value.duration,
      category: serviceForm.value.category,
      image: serviceForm.value.image
    }
    if (serviceForm.value.id === 0) {
      await addService(data)
      toast.success('添加成功')
    } else {
      await updateService(serviceForm.value.id, data)
      toast.success('更新成功')
    }
    dialogVisible.value = false
    fetchServices()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error(dialogTitle.value === '添加服务' ? '添加失败，请稍后重试' : '更新失败，请稍后重试')
  }
}

const handleBatchEnable = async () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要启用的服务')
    return
  }
  if (!confirm(`确定要启用选中的 ${selectedServices.value.length} 项服务吗？`)) {
    return
  }
  try {
    const ids = selectedServices.value.map(s => s.id)
    await batchUpdateServiceStatus(ids, 'enabled')
    toast.success('批量启用成功')
    fetchServices()
  } catch (error: any) {
    console.error('批量启用失败:', error)
    toast.error('批量启用失败，请稍后重试')
  }
}

const handleBatchDisable = async () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要禁用的服务')
    return
  }
  if (!confirm(`确定要禁用选中的 ${selectedServices.value.length} 项服务吗？`)) {
    return
  }
  try {
    const ids = selectedServices.value.map(s => s.id)
    await batchUpdateServiceStatus(ids, 'disabled')
    toast.success('批量禁用成功')
    fetchServices()
  } catch (error: any) {
    console.error('批量禁用失败:', error)
    toast.error('批量禁用失败，请稍后重试')
  }
}

const handleBatchDelete = async () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要删除的服务')
    return
  }
  if (!confirm(`确定要删除选中的 ${selectedServices.value.length} 项服务吗？此操作不可恢复！`)) {
    return
  }
  try {
    const ids = selectedServices.value.map(s => s.id)
    await batchDeleteServices(ids)
    toast.success('批量删除成功')
    fetchServices()
  } catch (error: any) {
    console.error('批量删除失败:', error)
    toast.error('批量删除失败，请稍后重试')
  }
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '0分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

onMounted(() => {
  fetchServices()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-5">
      <h2 class="text-xl font-semibold text-gray-800">服务管理</h2>
      <Button @click="handleAdd">
        <Plus class="w-4 h-4 mr-2" />
        添加服务
      </Button>
    </div>

    <div class="bg-white p-4 rounded-lg shadow mb-4">
      <div class="flex flex-wrap gap-4 items-end">
        <div>
          <label class="block text-sm font-medium mb-1">服务名称</label>
          <input 
            v-model="searchForm.keyword" 
            type="text"
            placeholder="请输入服务名称"
            class="w-[180px] px-3 py-2 border rounded-md"
          />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">价格区间</label>
          <div class="flex gap-2 items-center">
            <input 
              v-model="searchForm.minPrice" 
              type="number"
              placeholder="最低价"
              class="w-[100px] px-3 py-2 border rounded-md"
            />
            <span>-</span>
            <input 
              v-model="searchForm.maxPrice" 
              type="number"
              placeholder="最高价"
              class="w-[100px] px-3 py-2 border rounded-md"
            />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">状态</label>
          <select 
            v-model="searchForm.status" 
            class="w-[120px] px-3 py-2 border rounded-md"
          >
            <option value="">全部</option>
            <option value="enabled">启用</option>
            <option value="disabled">禁用</option>
          </select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RotateCcw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>
    </div>

    <div v-if="selectedServices.length > 0" class="bg-white p-3 rounded-lg shadow mb-4 flex items-center gap-3">
      <span class="text-sm text-gray-600">已选择 {{ selectedServices.length }} 项</span>
      <Button variant="outline" size="sm" @click="handleBatchEnable">
        <Check class="w-4 h-4 mr-1" />
        批量启用
      </Button>
      <Button variant="outline" size="sm" @click="handleBatchDisable">
        <X class="w-4 h-4 mr-1" />
        批量禁用
      </Button>
      <Button variant="destructive" size="sm" @click="handleBatchDelete">
        <Trash2 class="w-4 h-4 mr-1" />
        批量删除
      </Button>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div v-if="loading" class="flex justify-center items-center p-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
      <table v-else class="w-full">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 w-[50px]">
              <input 
                type="checkbox" 
                :checked="isAllSelected()"
                @change="toggleSelectAll(($event.target as HTMLInputElement).checked)"
                class="w-4 h-4"
              />
            </th>
            <th class="px-4 py-3 text-left text-sm font-medium">服务图片</th>
            <th class="px-4 py-3 text-left text-sm font-medium">服务名称</th>
            <th class="px-4 py-3 text-left text-sm font-medium">描述</th>
            <th class="px-4 py-3 text-left text-sm font-medium">价格（元）</th>
            <th class="px-4 py-3 text-left text-sm font-medium">时长</th>
            <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
            <th class="px-4 py-3 text-left text-sm font-medium">创建时间</th>
            <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in paginatedServices()" :key="row.id" class="border-b hover:bg-gray-50">
            <td class="px-4 py-3">
              <input 
                type="checkbox" 
                :checked="isRowSelected(row)"
                @change="handleSelectionChange(row, ($event.target as HTMLInputElement).checked)"
                class="w-4 h-4"
              />
            </td>
            <td class="px-4 py-3">
              <img 
                :src="row.image || 'https://placeholder.com/100'" 
                class="w-20 h-20 rounded-lg object-cover" 
                alt="服务图片"
              />
            </td>
            <td class="px-4 py-3 text-sm">{{ row.name }}</td>
            <td class="px-4 py-3 text-sm max-w-[200px] truncate" :title="row.description">{{ row.description }}</td>
            <td class="px-4 py-3 text-sm">¥{{ row.price?.toFixed(2) }}</td>
            <td class="px-4 py-3 text-sm">{{ formatDuration(row.duration) }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <Badge :variant="row.status === 'enabled' ? 'default' : 'secondary'" size="sm">
                  {{ row.status === 'enabled' ? '启用' : '禁用' }}
                </Badge>
                <input 
                  type="checkbox" 
                  :checked="row.status === 'enabled'"
                  @change="handleStatusChange(row, ($event.target as HTMLInputElement).checked)"
                  class="w-4 h-4"
                />
              </div>
            </td>
            <td class="px-4 py-3 text-sm">{{ formatDate(row.createdAt) }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <Button variant="link" size="sm" @click="handleEdit(row)">
                  <Pencil class="w-4 h-4 mr-1" />
                  编辑
                </Button>
                <Button variant="link" size="sm" class="text-red-500" @click="handleDelete(row)">
                  <Trash2 class="w-4 h-4 mr-1" />
                  删除
                </Button>
              </div>
            </td>
          </tr>
          <tr v-if="paginatedServices().length === 0">
            <td colspan="9" class="px-4 py-8 text-center text-gray-500">暂无服务数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex justify-end items-center gap-4 mt-4">
      <span class="text-sm text-gray-600">共 {{ total }} 条</span>
      <select 
        :value="pageSize" 
        class="px-2 py-1 border rounded-md"
        @change="handleSizeChange(Number(($event.target as HTMLSelectElement).value))"
      >
        <option :value="10">10条/页</option>
        <option :value="20">20条/页</option>
        <option :value="50">50条/页</option>
      </select>
      <div class="flex gap-1">
        <Button 
          variant="outline" 
          size="sm" 
          :disabled="page === 1"
          @click="handlePageChange(page - 1)"
        >
          上一页
        </Button>
        <span class="px-3 py-1 text-sm">第 {{ page }} 页</span>
        <Button 
          variant="outline" 
          size="sm"
          :disabled="page * pageSize >= total"
          @click="handlePageChange(page + 1)"
        >
          下一页
        </Button>
      </div>
    </div>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div>
            <label class="block text-sm font-medium mb-1">服务名称 <span class="text-red-500">*</span></label>
            <input 
              v-model="serviceForm.name" 
              type="text"
              placeholder="请输入服务名称"
              class="w-full px-3 py-2 border rounded-md"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-red-500 text-sm mt-1">{{ formErrors.name }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">服务价格 <span class="text-red-500">*</span></label>
            <input 
              v-model.number="serviceForm.price" 
              type="number"
              placeholder="请输入服务价格"
              class="w-full px-3 py-2 border rounded-md"
              :class="{ 'border-red-500': formErrors.price }"
            />
            <p v-if="formErrors.price" class="text-red-500 text-sm mt-1">{{ formErrors.price }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">服务时长 <span class="text-red-500">*</span></label>
            <input 
              v-model.number="serviceForm.duration" 
              type="number"
              placeholder="请输入服务时长（分钟）"
              class="w-full px-3 py-2 border rounded-md"
              :class="{ 'border-red-500': formErrors.duration }"
            />
            <p v-if="formErrors.duration" class="text-red-500 text-sm mt-1">{{ formErrors.duration }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">服务类型</label>
            <select 
              v-model="serviceForm.category" 
              class="w-full px-3 py-2 border rounded-md"
            >
              <option value="">请选择</option>
              <option v-for="type in serviceTypes" :key="type" :value="type">{{ type }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">描述</label>
            <textarea 
              v-model="serviceForm.description" 
              rows="3"
              placeholder="请输入服务描述"
              class="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">图片URL</label>
            <input 
              v-model="serviceForm.image" 
              type="text"
              placeholder="请输入图片URL"
              class="w-full px-3 py-2 border rounded-md"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="submitForm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
