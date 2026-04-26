<template>
  <div class="expiring-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>临期商品管理</span>
          <el-button type="primary" @click="handleClearance">
            <el-icon><ShoppingCart /></el-icon>
            批量清仓
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="临期商品数" :value="statistics.totalCount" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="即将过期 (7 天)" :value="statistics.expired7Count" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><Clock /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="即将过期 (30 天)" :value="statistics.expired30Count" value-style="color: #e6a23c">
            <template #prefix>
              <el-icon><Timer /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="临期商品价值" :value="statistics.totalValue" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 表格 -->
      <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="productCode" label="商品编码" width="150" />
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="batchNo" label="生产批号" width="150" />
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="expiryDate" label="有效期至" width="120">
          <template #default="{ row }">
            <span :class="row.daysToExpiry <= 7 ? 'text-danger' : row.daysToExpiry <= 30 ? 'text-warning' : ''">
              {{ row.expiryDate }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="daysToExpiry" label="剩余天数" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.daysToExpiry <= 7" type="danger">{{ row.daysToExpiry }}天</el-tag>
            <el-tag v-else-if="row.daysToExpiry <= 30" type="warning">{{ row.daysToExpiry }}天</el-tag>
            <el-tag v-else type="info">{{ row.daysToExpiry }}天</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="stockQuantity" label="库存数量" width="100" align="center" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="warning" size="small" @click="handleClearanceItem(row)">清仓</el-button>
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

    <el-dialog v-model="dialogVisible" title="临期商品详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商品编码">{{ currentProduct.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ currentProduct.productName }}</el-descriptions-item>
        <el-descriptions-item label="生产批号">{{ currentProduct.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="生产日期">{{ currentProduct.productionDate }}</el-descriptions-item>
        <el-descriptions-item label="有效期至">
          <span :class="currentProduct.daysToExpiry <= 7 ? 'text-danger' : 'text-warning'">
            {{ currentProduct.expiryDate }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="剩余天数">
          <el-tag v-if="currentProduct.daysToExpiry <= 7" type="danger">{{ currentProduct.daysToExpiry }}天</el-tag>
          <el-tag v-else type="warning">{{ currentProduct.daysToExpiry }}天</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="库存数量">{{ currentProduct.stockQuantity }}</el-descriptions-item>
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
import { Warning, Clock, Timer, Wallet, ShoppingCart } from '@element-plus/icons-vue'
import { getExpiringProductList } from '@/api/erp/inventory-expiring'

const statistics = ref({ totalCount: 0, expired7Count: 0, expired30Count: 0, totalValue: 0 })
const searchForm = reactive({ productName: '', daysRange: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentProduct = ref({ productCode: '', productName: '', batchNo: '', productionDate: '', expiryDate: '', daysToExpiry: 0, stockQuantity: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getExpiringProductList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.expired7Count = res.data.records.filter((item: any) => item.daysToExpiry <= 7).length
      statistics.value.expired30Count = res.data.records.filter((item: any) => item.daysToExpiry <= 30 && item.daysToExpiry > 7).length
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleClearanceItem = (row: any) => { ElMessage.info('清仓功能待实现') }
const handleClearance = () => { ElMessage.info('批量清仓功能待实现') }
const handleViewDetail = (row: any) => { currentProduct.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })
</script>

<style scoped>
.expiring-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.text-danger { color: #f56c6c; font-weight: bold; }
.text-warning { color: #e6a23c; font-weight: bold; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
