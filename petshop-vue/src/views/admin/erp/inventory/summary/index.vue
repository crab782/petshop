<template>
  <div class="inventory-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>库存汇总</span>
          <el-button type="primary" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出报表
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="库存商品总数" :value="statistics.totalProducts">
            <template #prefix>
              <el-icon><ShoppingBag /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="库存总价值" :value="statistics.totalValue" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="预警商品数" :value="statistics.warningCount" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="缺货商品数" :value="statistics.outOfStockCount" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><CircleClose /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="商品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="searchForm.category" placeholder="请选择分类" clearable style="width: 150px">
            <el-option label="商品" value="product" />
            <el-option label="药品" value="medicine" />
            <el-option label="耗材" value="consumable" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-input v-model="searchForm.warehouse" placeholder="请输入仓库名称" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="searchForm.stockStatus" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warning" />
            <el-option label="缺货" value="out_of_stock" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="productCode" label="商品编码" width="150" />
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="category" label="分类" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.category === 'product'" type="primary">商品</el-tag>
            <el-tag v-else-if="row.category === 'medicine'" type="success">药品</el-tag>
            <el-tag v-else-if="row.category === 'consumable'" type="warning">耗材</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="150" />
        <el-table-column prop="stockQuantity" label="库存数量" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.stockQuantity <= row.warningStock ? 'text-danger' : ''">
              {{ row.stockQuantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="unitPrice" label="成本单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalValue" label="库存价值" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.totalValue.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stockStatus" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.stockStatus === 'normal'" type="success">正常</el-tag>
            <el-tag v-else-if="row.stockStatus === 'warning'" type="warning">预警</el-tag>
            <el-tag v-else type="danger">缺货</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="warning" size="small" @click="handleTransfer(row)">调拨</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        class="mt-4"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="dialogVisible" title="库存详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商品编码">{{ currentInventory.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ currentInventory.productName }}</el-descriptions-item>
        <el-descriptions-item label="分类">
          <el-tag v-if="currentInventory.category === 'product'" type="primary">商品</el-tag>
          <el-tag v-else-if="currentInventory.category === 'medicine'" type="success">药品</el-tag>
          <el-tag v-else-if="currentInventory.category === 'consumable'" type="warning">耗材</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentInventory.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="库存数量">{{ currentInventory.stockQuantity }}</el-descriptions-item>
        <el-descriptions-item label="预警库存">{{ currentInventory.warningStock }}</el-descriptions-item>
        <el-descriptions-item label="成本单价">¥{{ currentInventory.unitPrice.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="库存价值">
          <span class="text-price">¥{{ currentInventory.totalValue.toFixed(2) }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ShoppingBag,
  Wallet,
  Warning,
  CircleClose,
  Search,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import { getInventorySummaryList } from '@/api/erp/inventory-summary'

const statistics = ref({ totalProducts: 0, totalValue: 0, warningCount: 0, outOfStockCount: 0 })
const searchForm = reactive({ productName: '', category: '', warehouse: '', stockStatus: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentInventory = ref({ productCode: '', productName: '', category: '', warehouse: '', stockQuantity: 0, warningStock: 0, unitPrice: 0, totalValue: 0, stockStatus: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventorySummaryList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalProducts = res.data.total
      statistics.value.warningCount = res.data.records.filter((item: any) => item.stockStatus === 'warning').length
      statistics.value.outOfStockCount = res.data.records.filter((item: any) => item.stockStatus === 'out_of_stock').length
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.productName = ''; searchForm.category = ''; searchForm.warehouse = ''; searchForm.stockStatus = ''; handleSearch() }
const handleViewDetail = (row: any) => { currentInventory.value = { ...row }; dialogVisible.value = true }
const handleTransfer = (row: any) => { ElMessage.info('调拨功能待实现') }
const handleExport = () => { ElMessage.info('导出功能待实现') }

onMounted(() => { fetchData() })
</script>

<style scoped>
.inventory-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.text-price { color: #f56c6c; }
.text-danger { color: #f56c6c; font-weight: bold; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
