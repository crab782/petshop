<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElForm, ElFormItem, ElInput, ElButton, ElSelect, ElOption, ElPagination, ElTag, ElDialog, ElInputNumber, ElMessage, ElMessageBox, Empty, Icon } from 'element-plus'
import { Search, Refresh, Edit, Download, Upload, Warning } from '@element-plus/icons-vue'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'

interface InventoryProduct {
  id: number
  name: string
  category: string
  currentStock: number
  lockedStock: number
  availableStock: number
  warehouse: string
  stockStatus: 'sufficient' | 'low' | 'out_of_stock'
  unit: string
  price: number
}

const products = ref<InventoryProduct[]>([])
const selectedRows = ref<InventoryProduct[]>([])
const editDialogVisible = ref(false)
const editingProduct = ref<InventoryProduct | null>(null)
const editForm = ref({
  stock: 0
})

const stockStatusOptions = [
  { label: '全部', value: 'all' },
  { label: '库存充足', value: 'sufficient' },
  { label: '库存紧张', value: 'low' },
  { label: '缺货', value: 'out_of_stock' }
]

const warehouseOptions = [
  { label: '全部', value: 'all' },
  { label: '主仓库', value: 'main' },
  { label: '分仓库 A', value: 'sub_a' },
  { label: '分仓库 B', value: 'sub_b' }
]

const categoryOptions = [
  { label: '全部', value: 'all' },
  { label: '主粮', value: 'main_food' },
  { label: '零食', value: 'snack' },
  { label: '用品', value: 'supplies' },
  { label: '药品', value: 'medicine' },
  { label: '玩具', value: 'toy' }
]

const queryParams = ref({
  name: '',
  categoryId: 'all',
  warehouseId: 'all',
  stockStatus: 'all'
})

const { loading, error, execute } = useAsync<{ content: InventoryProduct[]; totalElements: number }>(
  () => Promise.resolve({
    content: Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `商品名称${i + 1}`,
      category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
      currentStock: Math.floor(Math.random() * 100),
      lockedStock: Math.floor(Math.random() * 10),
      availableStock: Math.floor(Math.random() * 90),
      warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      stockStatus: ['sufficient', 'low', 'out_of_stock'][Math.floor(Math.random() * 3)] as any,
      unit: '件',
      price: Math.floor(Math.random() * 500) + 10
    })),
    totalElements: 50
  })
)

const pagination = usePagination(1, 10)
const search = useSearch(300)

const fetchProducts = async () => {
  const result = await execute()
  if (result) {
    products.value = result.content
    pagination.setTotal(result.totalElements)
  }
  
  if (error.value) {
    ElMessage.error('获取商品库存列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchProducts()
}

const handleReset = () => {
  queryParams.value = {
    name: '',
    categoryId: 'all',
    warehouseId: 'all',
    stockStatus: 'all'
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

const handleSelectionChange = (rows: InventoryProduct[]) => {
  selectedRows.value = rows
}

const handleEdit = (row: InventoryProduct) => {
  editingProduct.value = row
  editForm.value.stock = row.availableStock
  editDialogVisible.value = true
}

const handleSaveEdit = async () => {
  if (editingProduct.value) {
    editingProduct.value.availableStock = editForm.value.stock
    ElMessage.success('库存修改成功')
    editDialogVisible.value = false
  }
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleImport = () => {
  ElMessage.info('导入功能开发中')
}

const getStockStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    sufficient: '库存充足',
    low: '库存紧张',
    out_of_stock: '缺货'
  }
  return map[status] || '-'
}

const getStockStatusTagType = (status: string) => {
  const map: Record<string, any> = {
    sufficient: 'success',
    low: 'warning',
    out_of_stock: 'danger'
  }
  return map[status] || 'info'
}

watch(
  () => search.debouncedKeyword.value,
  () => {
    queryParams.value.name = search.debouncedKeyword.value
    pagination.firstPage()
    fetchProducts()
  }
)

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="inventory-product-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">商品库存列表</span>
          <div class="header-actions">
            <el-button :icon="Upload" @click="handleImport">导入</el-button>
            <el-button :icon="Download" @click="handleExport">导出</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="queryParams" class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="商品分类">
          <el-select v-model="queryParams.categoryId" style="width: 150px" clearable>
            <el-option label="全部" value="all" />
            <el-option
              v-for="item in categoryOptions.filter(i => i.value !== 'all')"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="仓库">
          <el-select v-model="queryParams.warehouseId" style="width: 150px" clearable>
            <el-option label="全部" value="all" />
            <el-option
              v-for="item in warehouseOptions.filter(i => i.value !== 'all')"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="库存状态">
          <el-select v-model="queryParams.stockStatus" style="width: 150px" clearable>
            <el-option label="全部" value="all" />
            <el-option
              v-for="item in stockStatusOptions.filter(i => i.value !== 'all')"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="products"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="商品名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="warehouse" label="仓库" width="120" />
        
        <el-table-column label="库存数量" width="280">
          <template #default="{ row }">
            <div class="stock-info">
              <div class="stock-item">
                <span class="stock-label">当前库存:</span>
                <span class="stock-value">{{ row.currentStock }} {{ row.unit }}</span>
              </div>
              <div class="stock-item">
                <span class="stock-label">锁定库存:</span>
                <span class="stock-value locked">{{ row.lockedStock }} {{ row.unit }}</span>
              </div>
              <div class="stock-item">
                <span class="stock-label">可用库存:</span>
                <span class="stock-value available">{{ row.availableStock }} {{ row.unit }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="库存状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStockStatusTagType(row.stockStatus)" size="small">
              {{ getStockStatusLabel(row.stockStatus) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">
              编辑库存
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page.value"
          v-model:page-size="pagination.pageSize.value"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total.value"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="editDialogVisible"
      title="编辑库存"
      width="500px"
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="商品名称">
          <el-input :value="editingProduct?.name" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input :value="editingProduct?.currentStock" disabled />
        </el-form-item>
        <el-form-item label="可用库存">
          <el-input-number
            v-model="editForm.stock"
            :min="0"
            :max="editingProduct?.currentStock || 0"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveEdit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.inventory-product-list {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  margin-bottom: 16px;
}

.stock-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stock-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stock-label {
  font-size: 13px;
  color: #909399;
}

.stock-value {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.stock-value.locked {
  color: #e6a23c;
}

.stock-value.available {
  color: #67c23a;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
