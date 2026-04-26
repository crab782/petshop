<template>
  <div class="sales-statistics">
    <el-card class="mb-4">
      <div class="filter-container">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="统计维度">
            <el-select v-model="filterForm.dimension" placeholder="请选择">
              <el-option label="按商品" value="product" />
              <el-option label="按品类" value="category" />
              <el-option label="按渠道" value="channel" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间粒度">
            <el-select v-model="filterForm.granularity" placeholder="请选择">
              <el-option label="日" value="day" />
              <el-option label="周" value="week" />
              <el-option label="月" value="month" />
            </el-select>
          </el-form-item>
          <el-form-item label="日期范围">
            <el-date-picker
              v-model="filterForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="summary-card">
          <div class="summary-label">总销售额</div>
          <div class="summary-value">¥{{ summary.totalSales }}</div>
          <div class="summary-trend">
            同比：<span :class="summary.yoyGrowth >= 0 ? 'up' : 'down'">
              {{ summary.yoyGrowth >= 0 ? '+' : '' }}{{ summary.yoyGrowth }}%
            </span>
          </div>
          <div class="summary-trend">
            环比：<span :class="summary.momGrowth >= 0 ? 'up' : 'down'">
              {{ summary.momGrowth >= 0 ? '+' : '' }}{{ summary.momGrowth }}%
            </span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="summary-card">
          <div class="summary-label">总订单数</div>
          <div class="summary-value">{{ summary.totalOrders }}</div>
          <div class="summary-trend">
            同比：<span :class="summary.orderYoyGrowth >= 0 ? 'up' : 'down'">
              {{ summary.orderYoyGrowth >= 0 ? '+' : '' }}{{ summary.orderYoyGrowth }}%
            </span>
          </div>
          <div class="summary-trend">
            环比：<span :class="summary.orderMomGrowth >= 0 ? 'up' : 'down'">
              {{ summary.orderMomGrowth >= 0 ? '+' : '' }}{{ summary.orderMomGrowth }}%
            </span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="summary-card">
          <div class="summary-label">平均客单价</div>
          <div class="summary-value">¥{{ summary.avgOrderValue }}</div>
          <div class="summary-trend">
            同比：<span :class="summary.aovYoyGrowth >= 0 ? 'up' : 'down'">
              {{ summary.aovYoyGrowth >= 0 ? '+' : '' }}{{ summary.aovYoyGrowth }}%
            </span>
          </div>
          <div class="summary-trend">
            环比：<span :class="summary.aovMomGrowth >= 0 ? 'up' : 'down'">
              {{ summary.aovMomGrowth >= 0 ? '+' : '' }}{{ summary.aovMomGrowth }}%
            </span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="summary-card">
          <div class="summary-label">成交客户数</div>
          <div class="summary-value">{{ summary.customerCount }}</div>
          <div class="summary-trend">
            同比：<span :class="summary.customerYoyGrowth >= 0 ? 'up' : 'down'">
              {{ summary.customerYoyGrowth >= 0 ? '+' : '' }}{{ summary.customerYoyGrowth }}%
            </span>
          </div>
          <div class="summary-trend">
            环比：<span :class="summary.customerMomGrowth >= 0 ? 'up' : 'down'">
              {{ summary.customerMomGrowth >= 0 ? '+' : '' }}{{ summary.customerMomGrowth }}%
            </span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header>
        <span>销售数据统计</span>
      </template>
      <el-table
        :data="statisticsData"
        style="width: 100%"
        border
        :summary-method="getSummaries"
        show-summary
      >
        <el-table-column prop="date" label="日期" fixed />
        <el-table-column prop="sales" label="销售额" sortable>
          <template #default="{ row }">
            ¥{{ row.sales }}
          </template>
        </el-table-column>
        <el-table-column prop="orders" label="订单数" sortable />
        <el-table-column prop="customers" label="客户数" sortable />
        <el-table-column prop="avgOrderValue" label="客单价" sortable>
          <template #default="{ row }">
            ¥{{ row.avgOrderValue }}
          </template>
        </el-table-column>
        <el-table-column prop="yoyGrowth" label="同比增长" sortable>
          <template #default="{ row }">
            <span :class="row.yoyGrowth >= 0 ? 'up' : 'down'">
              {{ row.yoyGrowth >= 0 ? '+' : '' }}{{ row.yoyGrowth }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="momGrowth" label="环比增长" sortable>
          <template #default="{ row }">
            <span :class="row.momGrowth >= 0 ? 'up' : 'down'">
              {{ row.momGrowth >= 0 ? '+' : '' }}{{ row.momGrowth }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="filterForm.dimension === 'product'" prop="productName" label="商品名称" />
        <el-table-column v-if="filterForm.dimension === 'category'" prop="categoryName" label="品类名称" />
        <el-table-column v-if="filterForm.dimension === 'channel'" prop="channelName" label="渠道名称" />
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface FilterForm {
  dimension: string
  granularity: string
  dateRange: string[]
}

interface Summary {
  totalSales: number
  totalOrders: number
  avgOrderValue: number
  customerCount: number
  yoyGrowth: number
  momGrowth: number
  orderYoyGrowth: number
  orderMomGrowth: number
  aovYoyGrowth: number
  aovMomGrowth: number
  customerYoyGrowth: number
  customerMomGrowth: number
}

interface StatisticsItem {
  date: string
  sales: number
  orders: number
  customers: number
  avgOrderValue: number
  yoyGrowth: number
  momGrowth: number
  productName?: string
  categoryName?: string
  channelName?: string
}

const filterForm = reactive<FilterForm>({
  dimension: 'product',
  granularity: 'day',
  dateRange: ['2026-03-27', '2026-04-26']
})

const summary = ref<Summary>({
  totalSales: 0,
  totalOrders: 0,
  avgOrderValue: 0,
  customerCount: 0,
  yoyGrowth: 0,
  momGrowth: 0,
  orderYoyGrowth: 0,
  orderMomGrowth: 0,
  aovYoyGrowth: 0,
  aovMomGrowth: 0,
  customerYoyGrowth: 0,
  customerMomGrowth: 0
})

const statisticsData = ref<StatisticsItem[]>([])

const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 100
})

const loadStatistics = () => {
  summary.value = {
    totalSales: 256800.00,
    totalOrders: 1520,
    avgOrderValue: 169.08,
    customerCount: 856,
    yoyGrowth: 22.3,
    momGrowth: 15.8,
    orderYoyGrowth: 18.6,
    orderMomGrowth: 12.4,
    aovYoyGrowth: 3.2,
    aovMomGrowth: 2.9,
    customerYoyGrowth: 25.1,
    customerMomGrowth: 16.7
  }
  
  const mockData: StatisticsItem[] = []
  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    mockData.push({
      date: date.toISOString().split('T')[0],
      sales: Math.floor(Math.random() * 10000) + 5000,
      orders: Math.floor(Math.random() * 50) + 30,
      customers: Math.floor(Math.random() * 30) + 20,
      avgOrderValue: Math.floor(Math.random() * 100) + 150,
      yoyGrowth: Number((Math.random() * 30 - 10).toFixed(1)),
      momGrowth: Number((Math.random() * 20 - 5).toFixed(1)),
      productName: filterForm.dimension === 'product' ? `商品${i + 1}` : undefined,
      categoryName: filterForm.dimension === 'category' ? `品类${i + 1}` : undefined,
      channelName: filterForm.dimension === 'channel' ? `渠道${i + 1}` : undefined
    })
  }
  statisticsData.value = mockData
}

const handleSearch = () => {
  loadStatistics()
  ElMessage.success('查询成功')
}

const handleReset = () => {
  filterForm.dimension = 'product'
  filterForm.granularity = 'day'
  filterForm.dateRange = ['2026-03-27', '2026-04-26']
  loadStatistics()
}

const handleExport = () => {
  ElMessage.success('导出成功，文件已下载')
}

const getSummaries = (param: { columns: any[]; data: StatisticsItem[] }) => {
  const { columns, data } = param
  const sums: string[] = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    const values = data.map((item) => Number(column.getProperty(item)))
    if (values.every((value) => !isNaN(value))) {
      if (['sales', 'avgOrderValue'].includes(column.property)) {
        sums[index] = `¥${values.reduce((prev, curr) => prev + curr, 0).toFixed(2)}`
      } else if (['orders', 'customers'].includes(column.property)) {
        sums[index] = values.reduce((prev, curr) => prev + curr, 0).toString()
      } else {
        sums[index] = '-'
      }
    } else {
      sums[index] = '-'
    }
  })
  return sums
}

const handleSizeChange = () => {
  loadStatistics()
}

const handleCurrentChange = () => {
  loadStatistics()
}

loadStatistics()
</script>

<style scoped>
.sales-statistics {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 20px;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.summary-card {
  border-radius: 8px;
  text-align: center;
}

.summary-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.summary-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
}

.summary-trend {
  font-size: 13px;
  color: #666;
  margin: 8px 0;
}

.up {
  color: #f56c6c;
  font-weight: 500;
}

.down {
  color: #67c23a;
  font-weight: 500;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
