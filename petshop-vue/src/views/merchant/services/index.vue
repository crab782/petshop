<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Eye, CheckCircle, XCircle } from 'lucide-vue-next'
import { useAsync, usePagination } from '@/composables'
import {
  getServiceList,
  deleteService,
  batchDeleteService,
  toggleServiceStatus,
  type Service,
  type ServiceListParams
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const router = useRouter()

const statusOptions = [
  { label: '全部', value: '' },
  { label: '上架', value: '1' },
  { label: '下架', value: '0' }
]

const sortOptions = [
  { label: '默认排序', value: 'default' },
  { label: '价格升序', value: 'price_asc' },
  { label: '价格降序', value: 'price_desc' }
]

const categoryOptions = ref<{ id: number; name: string }[]>([])
const categoryIdOptions = [{ id: 0, name: '全部分类' }, ...categoryOptions.value]

const searchParams = ref<Partial<ServiceListParams>>({
  status: '',
  categoryId: 0,
  keyword: '',
  sort: 'default'
})

const {
  loading,
  data: services,
  total,
  page,
  size,
  loadData,
  setPage,
  resetParams
} = usePagination<ServiceListParams, Service>({
  fetchData: async (params) => {
    const mergedParams: ServiceListParams = {
      page: params.page,
      size: params.size,
      ...searchParams.value
    }
    const response = await getServiceList(mergedParams)
    return {
      list: response.list || [],
      total: response.total || 0
    }
  },
  pageSize: 10,
  immediate: true
})

const selectedIds = ref<number[]>([])
const deleteDialogVisible = ref(false)
const deleteType = ref<'single' | 'batch'>('single')
const currentService = ref<Service | null>(null)

const handleSearch = () => {
  setPage(1)
  loadData()
}

const handleReset = () => {
  searchParams.value = {
    status: '',
    categoryId: 0,
    keyword: '',
    sort: 'default'
  }
  setPage(1)
  loadData()
}

const handleToggleStatus = async (service: Service) => {
  try {
    await toggleServiceStatus(service.id, service.status === 1 ? 0 : 1)
    toast.success('状态切换成功')
    loadData()
  } catch (error) {
    toast.error('状态切换失败')
  }
}

const openDeleteDialog = (service: Service) => {
  currentService.value = service
  deleteType.value = 'single'
  deleteDialogVisible.value = true
}

const handleDelete = async () => {
  if (deleteType.value === 'single' && currentService.value) {
    try {
      await deleteService(currentService.value.id)
      toast.success('删除成功')
      deleteDialogVisible.value = false
      loadData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的服务')
    return
  }

  try {
    await batchDeleteService(selectedIds.value)
    toast.success('批量删除成功')
    selectedIds.value = []
    deleteDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    selectedIds.value = services.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index === -1) {
    selectedIds.value.push(id)
  } else {
    selectedIds.value.splice(index, 1)
  }
}

const handleAddService = () => {
  router.push('/merchant/services/edit')
}

const handleEditService = (id: number) => {
  router.push(`/merchant/services/edit?id=${id}`)
}

const handleDetail = (id: number) => {
  router.push(`/merchant/services/detail?id=${id}`)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const formatCurrency = (value: number) => {
  return `￥${value.toFixed(2)}`
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="services-page">
    <div class="page-header">
      <h2 class="page-title">服务管理</h2>
      <div class="header-actions">
        <Button variant="outline" @click="handleAddService">
          <Plus class="w-4 h-4 mr-1" />
          添加服务
        </Button>
      </div>
    </div>

    <div class="filter-section mb-4 p-4 rounded-lg border bg-gray-50/50">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="text-sm font-medium mb-1 block">服务状态</label>
          <select
            v-model="searchParams.status"
            class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <div>
          <label class="text-sm font-medium mb-1 block">分类</label>
          <select
            v-model="searchParams.categoryId"
            class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option v-for="opt in categoryIdOptions" :key="opt.id" :value="opt.id">
              {{ opt.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="text-sm font-medium mb-1 block">排序</label>
          <select
            v-model="searchParams.sort"
            class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option v-for="opt in sortOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <div>
          <label class="text-sm font-medium mb-1 block">关键词</label>
          <Input
            v-model="searchParams.keyword"
            placeholder="搜索服务名称/描述"
            @keyup.enter="handleSearch"
          />
        </div>
      </div>

      <div class="mt-4 flex gap-2">
        <Button variant="default" @click="handleSearch">
          搜索
        </Button>
        <Button variant="outline" @click="handleReset">
          重置
        </Button>
      </div>
    </div>

    <div v-if="selectedIds.length > 0" class="mb-4 p-3 rounded-lg border bg-blue-50">
      <span class="text-sm">已选择 {{ selectedIds.length }} 项</span>
      <Button variant="destructive" size="sm" class="ml-3" @click="deleteDialogVisible = true">
        批量删除
      </Button>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="rounded-md border">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 w-10 px-4">
                <input
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300"
                  :checked="services.length > 0 && selectedIds.length === services.length"
                  @change="handleSelectAll"
                />
              </th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">服务名称</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">价格</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">时长</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">创建时间</th>
              <th class="h-10 px-4 text-right font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="services.length === 0">
              <td colspan="7" class="h-24 text-center text-gray-500">
                暂无服务数据
              </td>
            </tr>
            <tr v-for="service in services" :key="service.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3">
                <input
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300"
                  :checked="selectedIds.includes(service.id)"
                  @change="handleSelectRow(service.id)"
                />
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img v-if="service.coverImage" :src="service.coverImage" class="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p class="font-medium">{{ service.name }}</p>
                    <p class="text-xs text-gray-500 truncate max-w-[200px]">{{ service.description }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 font-medium text-primary">
                {{ formatCurrency(service.price) }}
              </td>
              <td class="px-4 py-3">
                {{ service.duration }}分钟
              </td>
              <td class="px-4 py-3">
                <Badge :variant="service.status === 1 ? 'success' : 'secondary'">
                  {{ service.status === 1 ? '上架' : '下架' }}
                </Badge>
              </td>
              <td class="px-4 py-3">{{ formatDate(service.createdAt) }}</td>
              <td class="px-4 py-3 text-right">
                <div class="flex gap-1 justify-end">
                  <Button variant="ghost" size="sm" @click="handleToggleStatus(service)">
                    <CheckCircle v-if="service.status === 0" class="w-4 h-4" />
                    <XCircle v-else class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleDetail(service.id)">
                    <Eye class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleEditService(service.id)">
                    <Pencil class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="openDeleteDialog(service)">
                    <Trash2 class="w-4 h-4" />
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between px-4 py-3 border-t">
        <span class="text-sm text-gray-500">
          共 {{ total }} 条数据，每页 {{ size }} 条
        </span>
        <div class="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            :disabled="page === 1"
            @click="setPage(page - 1)"
          >
            上一页
          </Button>
          <Button
            variant="outline"
            size="sm"
            :disabled="page * size >= total"
            @click="setPage(page + 1)"
          >
            下一页
          </Button>
        </div>
      </div>
    </div>

    <AlertDialog v-model:open="deleteDialogVisible">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>
            <template v-if="deleteType === 'single'">
              确定要删除服务 "{{ currentService?.name }}" 吗？此操作不可恢复。
            </template>
            <template v-else>
              确定要删除选中的 {{ selectedIds.length }} 个服务吗？此操作不可恢复。
            </template>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteDialogVisible = false">取消</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            @click="deleteType === 'single' ? handleDelete() : handleBatchDelete()"
          >
            确定
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<style scoped>
.services-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}
</style>
