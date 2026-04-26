<template>
  <div class="slow-moving-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>滞销品管理</span>
          <el-button type="primary" @click="handlePromotion">
            <el-icon><Promotion /></el-icon>
            批量促销
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="滞销商品数" :value="statistics.totalCount">
            <template #prefix>
              <el-icon><ShoppingBag /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="滞销库存总量" :value="statistics.totalStock">
            <template #prefix>
              <el-icon><Box /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="滞销库存价值" :value="statistics.totalValue" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均滞销天数" :value="statistics.avgDays" suffix="天">
            <template #prefix>
              <el-icon><Timer /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 表格 -->
      <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="productCode" label="商品编码" width="150" />
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="stockQuantity" label="库存数量" width="100" align="center" />
        <el-table-column prop="noSalesDays" label="无销售天数" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.noSalesDays > 90 ? 'text-danger' : ''">{{ row.noSalesDays }}天</span>
          </template>
        </el-table-column>
        <el-table-column prop="unitPrice" label="成本价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalValue" label="库存价值" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.totalValue.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="warning" size="small" @click="handlePromote(row)">促销</el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <el-dialog v-model="dialogVisible" title="滞销品详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商品编码">{{ currentProduct.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ currentProduct.productName }}</el-descriptions-item>
        <el-descriptions-item label="库存数量">{{ currentProduct.stockQuantity }}</el-descriptions-item>
        <el-descriptions-item label="无销售天数">{{ currentProduct.noSalesDays }}天</el-descriptions-item>
        <el-descriptions-item label="成本价">¥{{ currentProduct.unitPrice.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="库存价值">
          <span class="text-price">¥{{ currentProduct.totalValue.toFixed(2) }}</span>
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
import { ShoppingBag, Box, Wallet, Timer, Promotion } from '@element-plus/icons-vue'
import { getSlowMovingProductList } from '@/api/erp/inventory-slow-moving'

const statistics = ref({ totalCount: 0, totalStock: 0, totalValue: 0, avgDays: 0 })
const searchForm = reactive({ productName: '', category: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentProduct = ref({ productCode: '', productName: '', category: '', stockQuantity: 0, noSalesDays: 0, unitPrice: 0, totalValue: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSlowMovingProductList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handlePromote = (row: any) => { ElMessage.info('促销功能待实现') }
const handlePromotion = () => { ElMessage.info('批量促销功能待实现') }
const handleViewDetail = (row: any) => { currentProduct.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })
</script>

<style scoped>
.slow-moving-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.text-price { color: #f56c6c; }
.text-danger { color: #f56c6c; font-weight: bold; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
