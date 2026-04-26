<template>
  <div class="revenue-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>营收统计</span>
          <el-button type="primary" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出报表
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="本月总收入" :value="statistics.totalRevenue" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Money /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="服务收入" :value="statistics.serviceRevenue" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="商品收入" :value="statistics.productRevenue" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><ShoppingBag /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="环比增长率" :value="statistics.growthRate" suffix="%" :precision="1">
            <template #prefix>
              <el-icon v-if="statistics.growthRate > 0" class="text-success"><Top /></el-icon>
              <el-icon v-else class="text-danger"><Bottom /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="收入类型">
          <el-select v-model="searchForm.revenueType" placeholder="请选择类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="服务收入" value="service" />
            <el-option label="商品收入" value="product" />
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

      <!-- 图表区域 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>营收趋势</span>
            </template>
            <div ref="trendChartRef" style="height: 300px"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>收入构成</span>
            </template>
            <div ref="pieChartRef" style="height: 300px"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 明细表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="serviceRevenue" label="服务收入" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.serviceRevenue.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="productRevenue" label="商品收入" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.productRevenue.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalRevenue" label="总收入" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price font-bold">¥{{ row.totalRevenue.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="100" align="center" />
        <el-table-column prop="avgOrderValue" label="客单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.avgOrderValue.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="growthRate" label="环比" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.growthRate >= 0 ? 'text-success' : 'text-danger'">
              {{ row.growthRate >= 0 ? '+' : '' }}{{ row.growthRate }}%
            </span>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Money,
  Wallet,
  ShoppingBag,
  Top,
  Bottom,
  Search,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import { getRevenueStatistics } from '@/api/erp/platform-revenue'

// 统计
const statistics = ref({
  totalRevenue: 0,
  serviceRevenue: 0,
  productRevenue: 0,
  growthRate: 0
})

// 搜索表单
const searchForm = reactive({
  dateRange: [],
  revenueType: ''
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const trendChartRef = ref(null)
const pieChartRef = ref(null)

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getRevenueStatistics(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      // 更新统计数据
      if (res.data.statistics) {
        statistics.value = res.data.statistics
      }
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.revenueType = ''
  handleSearch()
}

// 导出报表
const handleExport = () => {
  ElMessage.info('导出报表功能待实现')
}

// 初始化图表
const initCharts = () => {
  // TODO: 初始化 ECharts 图表
  // 营收趋势图（折线图）
  // 收入构成图（饼图）
}

onMounted(() => {
  fetchData()
  initCharts()
})
</script>

<style scoped>
.revenue-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-price {
  color: #f56c6c;
}

.font-bold {
  font-weight: bold;
}

.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
