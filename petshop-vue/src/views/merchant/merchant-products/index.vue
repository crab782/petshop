<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ImageOff } from 'lucide-vue-next'
import { getMerchantProductsPaged, deleteProduct, updateProductStatus, batchUpdateProductStatus, batchDeleteProducts, type Product, type ProductQuery, getCategories } from '@/api/merchant'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()

const STORAGE_WARNING_THRESHOLD = 10

const products = ref<Product[]>([])
const selectedRows = ref<number[]>([])
const categoryOptions = ref<any[]>([])

const { loading, error, execute } = useAsync(getMerchantProductsPaged)
const pagination = usePagination(1, 10)
const search = useSearch(300)

const queryParams = ref<ProductQuery>({
  page: 1,
  pageSize: 10,
  name: '',
  categoryId: undefined,
  petTypeId: undefined,
  tradeMode: 'all',
  isNearExpiry: undefined,
  prescriptionRequired: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  stockStatus: 'all',
  status: 'all',
  type: 'all'
})

const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  onConfirm: () => Promise<void>
} | null>(null)

const imagePreviewVisible = ref(false)
const previewImageUrl = ref('')

const tradeModeOptions = [
  { label: '全部', value: 'all' },
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' }
]

const loadCategories = async () => {
  const res = await getCategories()
  categoryOptions.value = res || []
}

const fetchProducts = async () => {
  const params = {
    page: pagination.page.value - 1,
    size: pagination.pageSize.value,
    name: queryParams.value.name || undefined,
    categoryId: queryParams.value.categoryId,
    petTypeId: queryParams.value.petTypeId,
    tradeMode: queryParams.value.tradeMode === 'all' ? undefined : queryParams.value.tradeMode,
    isNearExpiry: queryParams.value.isNearExpiry,
    prescriptionRequired: queryParams.value.prescriptionRequired,
    status: queryParams.value.status === 'all' ? undefined : queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    products.value = result.content || []
    pagination.setTotal(result.totalElements || 0)
  }

  if (error.value) {
    toast.error('获取商品列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchProducts()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    name: '',
    categoryId: undefined,
    petTypeId: undefined,
    tradeMode: 'all',
    isNearExpiry: undefined,
    prescriptionRequired: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    stockStatus: 'all',
    status: 'all',
    type: 'all'
  }
  pagination.reset()
  fetchProducts()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchProducts()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchProducts()
}

const isRowSelected = (id: number) => selectedRows.value.includes(id)

const toggleRowSelection = (id: number) => {
  const index = selectedRows.value.indexOf(id)
  if (index === -1) {
    selectedRows.value.push(id)
  } else {
    selectedRows.value.splice(index, 1)
  }
}

const toggleSelectAll = () => {
  if (selectedRows.value.length === products.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = products.value.map(p => p.id)
  }
}

const showConfirmDialog = (config: typeof confirmDialogConfig.value) => {
  confirmDialogConfig.value = config
  confirmDialogVisible.value = true
}

const handleConfirmConfirm = async () => {
  if (confirmDialogConfig.value) {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
    confirmDialogConfig.value = null
  }
}

const handleDelete = async (row: Product) => {
  showConfirmDialog({
    title: '删除确认',
    message: `确定要删除商品「${row.name}」吗？`,
    type: 'warning',
    onConfirm: async () => {
      await deleteProduct(row.id)
      toast.success('删除成功')

      if (products.value.length === 1 && pagination.page.value > 1) {
        pagination.prevPage()
      }
      fetchProducts()
    }
  })
}

const handleStatusChange = async (row: Product) => {
  const newStatus = row.status
  const oldStatus = newStatus === 'enabled' ? 'disabled' : 'enabled'

  try {
    await updateProductStatus(row.id, newStatus)
    toast.success(`${newStatus === 'enabled' ? '启用' : '禁用'}成功`)
  } catch (err: any) {
    toast.error(err.message || '状态更新失败')
    row.status = oldStatus
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择商品')
    return
  }

  showConfirmDialog({
    title: '批量启用确认',
    message: `确定要启用选中的 ${selectedRows.value.length} 个商品吗？`,
    type: 'info',
    onConfirm: async () => {
      await batchUpdateProductStatus(selectedRows.value, 'enabled')
      toast.success('批量启用成功')
      fetchProducts()
    }
  })
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择商品')
    return
  }

  showConfirmDialog({
    title: '批量禁用确认',
    message: `确定要禁用选中的 ${selectedRows.value.length} 个商品吗？`,
    type: 'warning',
    onConfirm: async () => {
      await batchUpdateProductStatus(selectedRows.value, 'disabled')
      toast.success('批量禁用成功')
      fetchProducts()
    }
  })
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择商品')
    return
  }

  showConfirmDialog({
    title: '批量删除确认',
    message: `确定要删除选中的 ${selectedRows.value.length} 个商品吗？此操作不可恢复。`,
    type: 'error',
    onConfirm: async () => {
      await batchDeleteProducts(selectedRows.value)
      toast.success('批量删除成功')

      if (products.value.length === selectedRows.value.length && pagination.page.value > 1) {
        pagination.prevPage()
      }
      fetchProducts()
    }
  })
}

const handleEdit = (row: Product) => {
  router.push({ path: '/merchant/product-edit', query: { id: row.id } })
}

const handleAdd = () => {
  router.push('/merchant/product-edit')
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const getStockStatus = (stock: number) => {
  if (stock <= 0) return { variant: 'destructive' as const, text: '缺货' }
  if (stock <= STORAGE_WARNING_THRESHOLD) return { variant: 'warning' as const, text: '库存不足' }
  return { variant: 'default' as const, text: '有货' }
}

const getStockClass = (stock: number) => {
  if (stock <= 0) return 'bg-red-100 text-red-800 hover:bg-red-100'
  if (stock <= STORAGE_WARNING_THRESHOLD) return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
  return 'bg-green-100 text-green-800 hover:bg-green-100'
}

const getProductTypeLabel = (type: string | undefined) => {
  if (!type) return '宠物周边'
  return type === 'live_pet' ? '活体宠物' : '宠物周边'
}

const getProductTypeClass = (type: string | undefined) => {
  if (!type) return 'bg-gray-100 text-gray-800'
  return type === 'live_pet' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
}

const getTradeModeLabel = (tradeMode: string | undefined) => {
  if (!tradeMode) return '零售'
  const modeMap: Record<string, string> = {
    retail: '零售',
    wholesale: '批发',
    auction: '拍卖',
    crowdfunding: '众筹'
  }
  return modeMap[tradeMode] || '零售'
}

const getSpecialAttributeTags = (row: Product) => {
  const tags: Array<{ class: string; text: string }> = []
  
  if (row.isNearExpiry) {
    tags.push({ class: 'bg-yellow-100 text-yellow-800', text: '临期' })
  }
  if (row.prescriptionRequired) {
    tags.push({ class: 'bg-red-100 text-red-800', text: '处方' })
  }
  if (row.secondHandCondition) {
    tags.push({ class: 'bg-blue-100 text-blue-800', text: '二手' })
  }
  
  return tags
}

const showImagePreview = (url: string) => {
  previewImageUrl.value = url
  imagePreviewVisible.value = true
}

const totalPages = computed(() => Math.ceil(pagination.total.value / pagination.pageSize.value))

watch(
  () => search.debouncedKeyword.value,
  (newKeyword) => {
    queryParams.value.name = newKeyword
    pagination.firstPage()
    fetchProducts()
  }
)

onMounted(async () => {
  await loadCategories()
  fetchProducts()
})
</script>

<template>
  <div class="merchant-products">
    <div class="flex justify-between items-center mb-5">
      <h2 class="text-xl font-semibold text-gray-800">商品管理</h2>
      <div class="flex gap-2">
        <Button @click="handleAdd">
          <Plus class="h-4 w-4 mr-1" />
          添加商品
        </Button>
      </div>
    </div>

    <div class="bg-gray-50 p-5 rounded-lg mb-4">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <div class="space-y-2">
          <Label class="text-sm text-gray-600">商品名称</Label>
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              v-model="queryParams.name"
              placeholder="请输入商品名称"
              class="pl-9"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <div class="space-y-2">
          <Label class="text-sm text-gray-600">商品分类</Label>
          <Select v-model="queryParams.categoryId" @update:model-value="handleSearch">
            <SelectTrigger>
              <SelectValue placeholder="请选择分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem :value="undefined">全部</SelectItem>
              <SelectItem
                v-for="cat in categoryOptions"
                :key="cat.id"
                :value="cat.id"
              >
                {{ cat.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="space-y-2">
          <Label class="text-sm text-gray-600">商品类型</Label>
          <Select v-model="queryParams.type" @update:model-value="handleSearch">
            <SelectTrigger>
              <SelectValue placeholder="请选择类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="live_pet">活体宠物</SelectItem>
              <SelectItem value="pet_supplies">宠物周边</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="space-y-2">
          <Label class="text-sm text-gray-600">交易模式</Label>
          <Select v-model="queryParams.tradeMode" @update:model-value="handleSearch">
            <SelectTrigger>
              <SelectValue placeholder="请选择模式" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="item in tradeModeOptions"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="space-y-2">
          <Label class="text-sm text-gray-600">状态</Label>
          <Select v-model="queryParams.status" @update:model-value="handleSearch">
            <SelectTrigger>
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="enabled">启用</SelectItem>
              <SelectItem value="disabled">禁用</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="space-y-2">
          <Label class="text-sm text-gray-600">特殊属性</Label>
          <div class="flex gap-2">
            <label class="flex items-center gap-1.5 cursor-pointer">
              <Checkbox
                :checked="queryParams.isNearExpiry === true"
                @update:checked="queryParams.isNearExpiry = $event ? true : undefined"
              />
              <span class="text-sm">临期</span>
            </label>
            <label class="flex items-center gap-1.5 cursor-pointer">
              <Checkbox
                :checked="queryParams.prescriptionRequired === true"
                @update:checked="queryParams.prescriptionRequired = $event ? true : undefined"
              />
              <span class="text-sm">处方</span>
            </label>
          </div>
        </div>

        <div class="space-y-2">
          <Label class="text-sm text-gray-600">价格区间</Label>
          <div class="flex items-center gap-2">
            <Input
              v-model.number="queryParams.minPrice"
              type="number"
              placeholder="最低价"
              class="w-24"
              :min="0"
              :step="0.01"
            />
            <span class="text-gray-500">-</span>
            <Input
              v-model.number="queryParams.maxPrice"
              type="number"
              placeholder="最高价"
              class="w-24"
              :min="0"
              :step="0.01"
            />
          </div>
        </div>

        <div class="flex items-end gap-2">
          <Button @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>
      </div>
    </div>

    <div class="flex gap-2 mb-4">
      <Button
        variant="outline"
        :disabled="selectedRows.length === 0"
        @click="handleBatchEnable"
      >
        批量启用
      </Button>
      <Button
        variant="outline"
        :disabled="selectedRows.length === 0"
        @click="handleBatchDisable"
      >
        批量禁用
      </Button>
      <Button
        variant="destructive"
        :disabled="selectedRows.length === 0"
        @click="handleBatchDelete"
      >
        批量删除
      </Button>
      <span v-if="selectedRows.length > 0" class="ml-4 text-sm text-gray-500 self-center">
        已选择 {{ selectedRows.length }} 项
      </span>
    </div>

    <Card>
      <CardContent class="p-0">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="error" class="text-center py-8">
          <AlertCircle class="w-10 h-10 mx-auto mb-2 text-gray-400" />
          <p class="text-gray-500 mb-2">加载失败，请重试</p>
          <Button size="sm" @click="fetchProducts">重试</Button>
        </div>

        <div v-else-if="products.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50">
                <th class="py-3 px-4 text-left w-12">
                  <Checkbox
                    :checked="selectedRows.length === products.length && products.length > 0"
                    @update:checked="toggleSelectAll"
                  />
                </th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品图片</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">分类</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">交易模式</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">特殊属性</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">价格</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">库存</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="product in products"
                :key="product.id"
                class="border-b border-gray-100 hover:bg-gray-50 transition"
                :class="{ 'bg-blue-50': isRowSelected(product.id) }"
              >
                <td class="py-3 px-4">
                  <Checkbox
                    :checked="isRowSelected(product.id)"
                    @update:checked="toggleRowSelection(product.id)"
                  />
                </td>
                <td class="py-3 px-4">
                  <span
                    class="px-2 py-1 rounded text-xs font-medium"
                    :class="getProductTypeClass(product.type)"
                  >
                    {{ getProductTypeLabel(product.type) }}
                  </span>
                </td>
                <td class="py-3 px-4">
                  <div
                    v-if="product.image"
                    class="w-14 h-14 rounded overflow-hidden cursor-pointer"
                    @click="showImagePreview(product.image)"
                  >
                    <img
                      :src="product.image"
                      :alt="product.name"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div v-else class="w-14 h-14 rounded bg-gray-100 flex items-center justify-center">
                    <ImageOff class="w-5 h-5 text-gray-400" />
                  </div>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700 max-w-[200px] truncate" :title="product.name">
                  {{ product.name }}
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">
                  {{ product.category || '-' }}
                </td>
                <td class="py-3 px-4">
                  <span class="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                    {{ getTradeModeLabel(product.tradeMode) }}
                  </span>
                </td>
                <td class="py-3 px-4">
                  <div class="flex flex-wrap gap-1">
                    <span
                      v-for="(tag, index) in getSpecialAttributeTags(product)"
                      :key="index"
                      class="px-2 py-0.5 rounded text-xs font-medium"
                      :class="tag.class"
                    >
                      {{ tag.text }}
                    </span>
                    <span v-if="getSpecialAttributeTags(product).length === 0" class="text-sm text-gray-400">-</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm font-semibold text-red-500">
                  {{ formatPrice(product.price) }}
                </td>
                <td class="py-3 px-4">
                  <div class="flex flex-col gap-1">
                    <span
                      class="px-2 py-0.5 rounded text-xs font-medium"
                      :class="getStockClass(product.stock)"
                    >
                      {{ getStockStatus(product.stock).text }}
                    </span>
                    <span v-if="product.stock > 0" class="text-xs text-gray-500">
                      库存: {{ product.stock }}
                    </span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      class="sr-only peer"
                      :checked="product.status === 'enabled'"
                      @change="handleStatusChange(product)"
                    />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">
                  {{ formatDate(product.createdAt) }}
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(product)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-red-600" @click="handleDelete(product)">
                      <Trash2 class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.total.value > 0" class="flex items-center justify-between p-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ pagination.total.value }} 条</span>
            <span>每页</span>
            <Select :model-value="pagination.pageSize.value.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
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
              :disabled="pagination.page.value === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === 1"
              @click="handlePageChange(pagination.page.value - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ pagination.page.value }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === totalPages"
              @click="handlePageChange(pagination.page.value + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialogConfig?.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialogConfig?.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirmConfirm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="imagePreviewVisible">
      <DialogContent class="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>图片预览</DialogTitle>
        </DialogHeader>
        <div class="flex justify-center">
          <img :src="previewImageUrl" alt="Preview" class="max-w-full max-h-[60vh] object-contain" />
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.merchant-products {
  padding: 0;
}
</style>
