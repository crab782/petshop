<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, Settings, Settings2, FileText, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import {
  getServiceItems,
  deleteServiceItem,
  batchUpdateServiceItemsStatus,
  batchDeleteServiceItems,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'

const router = useRouter()

const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-blue-100 text-blue-800',
  medical: 'bg-red-100 text-red-800',
  boarding: 'bg-yellow-100 text-yellow-800',
  training: 'bg-purple-100 text-purple-800',
  transportation: 'bg-cyan-100 text-cyan-800',
  funeral: 'bg-gray-100 text-gray-800',
  other: 'bg-green-100 text-green-800'
}

const serviceItems = ref<PmsServiceItem[]>([])
const loading = ref(false)
const selectedRows = ref<PmsServiceItem[]>([])
const selectAll = ref(false)

const { keyword, debouncedKeyword, filters, setKeyword, setFilter, clearFilters } = useSearch(300)

const minPrice = ref<number | undefined>(undefined)
const maxPrice = ref<number | undefined>(undefined)

const serviceTypeFilter = ref<string>('all')

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const filteredServiceItems = computed(() => {
  let result = [...serviceItems.value]

  if (debouncedKeyword.value) {
    const searchLower = debouncedKeyword.value.toLowerCase()
    result = result.filter(s =>
      s.name.toLowerCase().includes(searchLower) ||
      (s.description && s.description.toLowerCase().includes(searchLower)) ||
      (s.code && s.code.toLowerCase().includes(searchLower))
    )
  }

  if (minPrice.value !== undefined) {
    result = result.filter(s => s.price >= minPrice.value!)
  }
  if (maxPrice.value !== undefined) {
    result = result.filter(s => s.price <= maxPrice.value!)
  }

  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(s => s.status.toString() === filters.value.status)
  }

  if (serviceTypeFilter.value && serviceTypeFilter.value !== 'all') {
    result = result.filter(s => s.type === serviceTypeFilter.value)
  }

  return result
})

const paginatedServiceItems = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredServiceItems.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

watch(filteredServiceItems, (newVal) => {
  setTotal(newVal.length)
})

const fetchServiceItems = async () => {
  loading.value = true
  try {
    const res = await getServiceItems()
    serviceItems.value = res || []
    setTotal(serviceItems.value.length)
  } catch (error) {
    toast.error('获取服务项目列表失败')
    console.error('获取服务项目列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  router.push('/merchant/pms/service-items/edit')
}

const handleEdit = (row: PmsServiceItem) => {
  router.push(`/merchant/pms/service-items/edit?id=${row.id}`)
}

const handleDelete = async (row: PmsServiceItem) => {
  if (!confirm(`确定要删除服务项目"${row.name}"吗？`)) return
  
  try {
    await deleteServiceItem(row.id)
    toast.success('删除成功')
    fetchServiceItems()
  } catch (error: any) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

const handleStatusChange = async (row: PmsServiceItem) => {
  try {
    await batchUpdateServiceItemsStatus([row.id], row.status)
    toast.success(`${row.status === 1 ? '启用' : '禁用'}成功`)
  } catch (error) {
    toast.error('状态更新失败')
    row.status = row.status === 1 ? 0 : 1
    console.error('状态更新失败:', error)
  }
}

const handleSelectAll = (checked: boolean) => {
  selectAll.value = checked
  if (checked) {
    selectedRows.value = [...paginatedServiceItems.value]
  } else {
    selectedRows.value = []
  }
}

const handleSelectRow = (row: PmsServiceItem, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const isRowSelected = (row: PmsServiceItem) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择服务项目')
    return
  }
  try {
    const ids = selectedRows.value.map(row => row.id)
    await batchUpdateServiceItemsStatus(ids, 1)
    toast.success('批量启用成功')
    fetchServiceItems()
  } catch (error) {
    toast.error('批量启用失败')
    console.error('批量启用失败:', error)
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择服务项目')
    return
  }
  try {
    const ids = selectedRows.value.map(row => row.id)
    await batchUpdateServiceItemsStatus(ids, 0)
    toast.success('批量禁用成功')
    fetchServiceItems()
  } catch (error) {
    toast.error('批量禁用失败')
    console.error('批量禁用失败:', error)
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择服务项目')
    return
  }
  if (!confirm(`确定要删除选中的 ${selectedRows.value.length} 个服务项目吗？`)) return
  
  try {
    await batchDeleteServiceItems(selectedRows.value.map(row => row.id))
    toast.success('批量删除成功')
    selectedRows.value = []
    fetchServiceItems()
  } catch (error: any) {
    toast.error('批量删除失败')
    console.error('批量删除失败:', error)
  }
}

const handleSearch = () => {
  setPage(1)
}

const handleReset = () => {
  setKeyword('')
  minPrice.value = undefined
  maxPrice.value = undefined
  clearFilters()
  setPage(1)
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const formatDuration = (duration: number | undefined) => {
  if (!duration) return '-'
  if (duration >= 60) {
    const hours = Math.floor(duration / 60)
    const minutes = duration % 60
    return minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`
  }
  return `${duration}分钟`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const getServiceTypeLabel = (type: string | undefined) => {
  if (!type) return '其他服务'
  const found = serviceTypes.find(s => s.value === type)
  return found ? found.label : '其他服务'
}

const handleManageProcess = (row: PmsServiceItem) => {
  router.push(`/merchant/pms/service-process?serviceItemId=${row.id}`)
}

const handleManageStandard = (row: PmsServiceItem) => {
  router.push(`/merchant/pms/service-standard?serviceItemId=${row.id}`)
}

onMounted(() => {
  fetchServiceItems()
})
</script>

<template>
  <div class="pms-service-items">
    <div class="flex justify-between items-center mb-5">
      <h2 class="text-xl font-semibold text-gray-900">PMS 服务项目管理</h2>
      <Button class="bg-primary" @click="handleAdd">
        <Plus class="h-4 w-4 mr-1" />
        添加服务项目
      </Button>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">服务名称</label>
            <Input
              v-model="keyword"
              placeholder="请输入服务名称、编码或描述"
              class="w-[200px]"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">价格区间</label>
            <div class="flex items-center gap-2">
              <Input
                v-model.number="minPrice"
                type="number"
                placeholder="最低价"
                class="w-[120px]"
              />
              <span class="text-gray-500">-</span>
              <Input
                v-model.number="maxPrice"
                type="number"
                placeholder="最高价"
                class="w-[120px]"
              />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">服务类型</label>
            <Select v-model="serviceTypeFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem v-for="type in serviceTypes" :key="type.value" :value="type.value">
                  {{ type.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select :model-value="filters.status || 'all'" @update:model-value="(v: string) => setFilter('status', v)">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="1">启用</SelectItem>
                <SelectItem value="0">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="handleSearch">
              <Search class="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="flex gap-3 mb-4 items-center">
      <Button variant="outline" :disabled="selectedRows.length === 0" @click="handleBatchEnable">
        批量启用
      </Button>
      <Button variant="outline" :disabled="selectedRows.length === 0" @click="handleBatchDisable">
        批量禁用
      </Button>
      <Button variant="destructive" :disabled="selectedRows.length === 0" @click="handleBatchDelete">
        批量删除
      </Button>
      <span v-if="selectedRows.length > 0" class="text-sm text-gray-500 ml-4">
        已选择 {{ selectedRows.length }} 项
      </span>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="paginatedServiceItems.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无服务项目数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left w-12">
                  <Checkbox
                    :checked="selectAll"
                    @update:checked="handleSelectAll"
                  />
                </th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务图片</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务编码</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">描述</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">价格</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">时长</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">是否热门</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in paginatedServiceItems" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4">
                  <Checkbox
                    :checked="isRowSelected(item)"
                    @update:checked="(v) => handleSelectRow(item, v)"
                  />
                </td>
                <td class="py-3 px-4">
                  <img
                    v-if="item.images"
                    :src="item.images.split(',')[0]"
                    class="w-20 h-20 rounded-lg object-cover"
                  />
                  <div v-else class="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                    暂无图片
                  </div>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.code || '-' }}</td>
                <td class="py-3 px-4 text-sm text-gray-700 max-w-[200px] truncate">{{ item.description || '-' }}</td>
                <td class="py-3 px-4">
                  <Badge :class="serviceTypeColors[item.type || 'other']">
                    {{ getServiceTypeLabel(item.type) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatPrice(item.price) }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDuration(item.duration) }}</td>
                <td class="py-3 px-4">
                  <button
                    class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                    :class="item.status === 1 ? 'bg-primary' : 'bg-gray-200'"
                    @click="item.status = item.status === 1 ? 0 : 1; handleStatusChange(item)"
                  >
                    <span
                      class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                      :class="item.status === 1 ? 'translate-x-6' : 'translate-x-1'"
                    />
                  </button>
                </td>
                <td class="py-3 px-4">
                  <Badge v-if="item.isPopular === 1" variant="destructive">热门</Badge>
                  <span v-else class="text-gray-400">-</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(item.createdAt) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(item)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-yellow-600" @click="handleManageProcess(item)">
                      <Settings2 class="h-4 w-4 mr-1" />
                      流程
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-green-600" @click="handleManageStandard(item)">
                      <FileText class="h-4 w-4 mr-1" />
                      标准
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-red-600" @click="handleDelete(item)">
                      <Trash2 class="h-4 w-4 mr-1" />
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
            <Select :model-value="pageSize.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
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
              :disabled="page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === 1"
              @click="handlePageChange(page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === totalPages"
              @click="handlePageChange(page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.pms-service-items {
  padding: 0;
}
</style>
