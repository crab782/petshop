<script setup lang="ts">
defineOptions({
  name: 'ProductPriceMonitor'
})

import { ref, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getProductPriceMonitorList,
  getPriceTrend,
  intervenePrice,
  type ProductPriceMonitor
} from '@/api/erp/product-price-monitor'
import { Search, Refresh, TrendCharts, Warning, Edit } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const products = ref<ProductPriceMonitor[]>([])
const trendDialogVisible = ref(false)
const interventionDialogVisible = ref(false)
const selectedProduct = ref<ProductPriceMonitor | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductPriceMonitor[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 监控类型筛选
const monitorTypeFilter = ref('')

// 预警等级筛选
const alertLevelFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 价格趋势图表实例
const chartInstance = ref<echarts.ECharts | null>(null)
const chartLoading = ref(false)

// 趋势数据
const trendData = ref({
  dates: [] as string[],
  prices: [] as number[]
})

// 价格干预表单
const interventionForm = ref({
  productId: 0,
  targetPrice: 0,
  reason: '',
  interventionType: 'adjust' as 'adjust' | 'freeze' | 'restore'
})

// 监控类型选项
const monitorTypeOptions = [
  { label: '异常上涨', value: 'abnormal_increase' },
  { label: '异常下跌', value: 'abnormal_decrease' },
  { label: '低于成本', value: 'below_cost' },
  { label: '价格操纵', value: 'price_fixing' }
]

// 预警等级选项
const alertLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '危急', value: 'critical' }
]

const fetchProductPriceMonitorList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (monitorTypeFilter.value) {
      params.monitorType = monitorTypeFilter.value
    }
    
    if (alertLevelFilter.value) {
      params.alertLevel = alertLevelFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getProductPriceMonitorList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取商品价格监控列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductPriceMonitorList()
}

const handleReset = () => {
  searchKeyword.value = ''
  monitorTypeFilter.value = ''
  alertLevelFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchProductPriceMonitorList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchProductPriceMonitorList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchProductPriceMonitorList()
}

const handleSelectionChange = (rows: ProductPriceMonitor[]) => {
  selectedRows.value = rows
}

// 打开价格趋势对话框
const handleViewTrend = async (row: ProductPriceMonitor) => {
  selectedProduct.value = row
  trendDialogVisible.value = true
  
  // 加载趋势数据
  await loadTrendData(row.productId)
}

// 加载价格趋势数据
const loadTrendData = async (productId: number) => {
  chartLoading.value = true
  try {
    const res = await getPriceTrend(productId, 30)
    trendData.value = {
      dates: res.data?.dates || [],
      prices: res.data?.prices || []
    }
    
    // 渲染图表
    await nextTick()
    renderChart()
  } catch {
    ElMessage.error('获取价格趋势失败')
  } finally {
    chartLoading.value = false
  }
}

// 渲染 ECharts 图表
const renderChart = () => {
  const chartElement = document.getElementById('price-trend-chart')
  if (!chartElement) return
  
  // 初始化或获取图表实例
  if (!chartInstance.value) {
    chartInstance.value = echarts.init(chartElement)
  }
  
  const option: EChartsOption = {
    title: {
      text: '价格趋势图',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: ¥{c}'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendData.value.dates
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '价格',
        type: 'line',
        data: trendData.value.prices,
        smooth: true,
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      }
    ]
  }
  
  chartInstance.value.setOption(option)
  
  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    chartInstance.value?.resize()
  })
}

// 打开价格干预对话框
const handleIntervene = (row: ProductPriceMonitor) => {
  selectedProduct.value = row
  interventionForm.value = {
    productId: row.productId,
    targetPrice: row.currentPrice,
    reason: '',
    interventionType: 'adjust'
  }
  interventionDialogVisible.value = true
}

// 提交价格干预
const handleInterveneSubmit = async () => {
  if (!interventionForm.value.reason.trim()) {
    ElMessage.warning('请填写干预原因')
    return
  }
  
  if (!selectedProduct.value) return
  
  try {
    formLoading.value = true
    await intervenePrice(interventionForm.value.productId, {
      targetPrice: interventionForm.value.targetPrice,
      reason: interventionForm.value.reason,
      interventionType: interventionForm.value.interventionType
    })
    ElMessage.success('价格干预成功')
    interventionDialogVisible.value = false
    fetchProductPriceMonitorList()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

// 关闭趋势对话框时销毁图表
const handleTrendDialogClose = () => {
  if (chartInstance.value) {
    chartInstance.value.dispose()
    chartInstance.value = null
  }
  trendData.value = {
    dates: [],
    prices: []
  }
}

// 状态标签颜色
const getStatusTagType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'investigating':
      return 'primary'
    case 'resolved':
      return 'success'
    case 'ignored':
      return 'info'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'investigating':
      return '调查中'
    case 'resolved':
      return '已解决'
    case 'ignored':
      return '已忽略'
    default:
      return status
  }
}

// 预警等级标签颜色
const getAlertLevelTagType = (level: string) => {
  switch (level) {
    case 'low':
      return 'info'
    case 'medium':
      return 'warning'
    case 'high':
      return 'orange'
    case 'critical':
      return 'danger'
    default:
      return 'info'
  }
}

// 预警等级文本转换
const getAlertLevelText = (level: string) => {
  switch (level) {
    case 'low':
      return '低'
    case 'medium':
      return '中'
    case 'high':
      return '高'
    case 'critical':
      return '危急'
    default:
      return level
  }
}

// 监控类型文本转换
const getMonitorTypeText = (type: string) => {
  const option = monitorTypeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

// 计算变化率
const calculateChangeRate = (original: number, current: number) => {
  if (original === 0) return 0
  return ((current - original) / original * 100).toFixed(2)
}

// 获取价格状态
const getPriceStatus = (row: ProductPriceMonitor) => {
  const rate = Math.abs(row.priceChangeRate * 100)
  if (rate > 50) return { text: '异常波动', type: 'danger' }
  if (rate > 20) return { text: '大幅波动', type: 'warning' }
  if (rate > 10) return { text: '中度波动', type: 'primary' }
  return { text: '正常', type: 'success' }
}

onMounted(() => {
  fetchProductPriceMonitorList()
})
</script>

<template>
  <div class="price-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>价格监控</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索商品名称"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        
        <el-select
          v-model="monitorTypeFilter"
          placeholder="监控类型"
          clearable
          style="max-width: 150px"
        >
          <el-option
            v-for="opt in monitorTypeOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="alertLevelFilter"
          placeholder="预警等级"
          clearable
          style="max-width: 120px"
        >
          <el-option
            v-for="opt in alertLevelOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="max-width: 120px"
        >
          <el-option label="待处理" value="pending" />
          <el-option label="调查中" value="investigating" />
          <el-option label="已解决" value="resolved" />
          <el-option label="已忽略" value="ignored" />
        </el-select>

        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="max-width: 240px"
        />

        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">商品价格监控列表</span>
          <el-button type="primary" @click="fetchProductPriceMonitorList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="products"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家" min-width="120" />
        <el-table-column label="价格信息" min-width="180">
          <template #default="{ row }">
            <div class="price-info">
              <span class="current-price">¥{{ row.currentPrice.toFixed(2) }}</span>
              <span class="original-price">¥{{ row.originalPrice.toFixed(2) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="priceChangeRate" label="变化率" width="100">
          <template #default="{ row }">
            <span :class="['change-rate', row.priceChangeRate >= 0 ? 'positive' : 'negative']">
              {{ row.priceChangeRate >= 0 ? '+' : '' }}{{ (row.priceChangeRate * 100).toFixed(2) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="monitorType" label="监控类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="danger">{{ getMonitorTypeText(row.monitorType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alertLevel" label="预警等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getAlertLevelTagType(row.alertLevel)" size="small">
              {{ getAlertLevelText(row.alertLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="TrendCharts"
              @click="handleViewTrend(row)"
            >
              查看趋势
            </el-button>
            <el-button
              type="warning"
              size="small"
              :icon="Edit"
              @click="handleIntervene(row)"
            >
              价格干预
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />

      <el-empty v-if="!loading && products.length === 0" description="暂无价格监控记录" />
    </el-card>

    <!-- 价格趋势对话框 -->
    <el-dialog
      v-model="trendDialogVisible"
      title="价格趋势"
      width="800px"
      @close="handleTrendDialogClose"
    >
      <div v-if="selectedProduct" class="trend-content">
        <el-descriptions :column="3" border style="margin-bottom: 20px;">
          <el-descriptions-item label="商品名称">{{ selectedProduct.productName }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedProduct.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="当前价格">¥{{ selectedProduct.currentPrice.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="原价">¥{{ selectedProduct.originalPrice.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="变化率">
            <span :class="['change-rate', selectedProduct.priceChangeRate >= 0 ? 'positive' : 'negative']">
              {{ selectedProduct.priceChangeRate >= 0 ? '+' : '' }}{{ (selectedProduct.priceChangeRate * 100).toFixed(2) }}%
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="预警等级">
            <el-tag :type="getAlertLevelTagType(selectedProduct.alertLevel)">
              {{ getAlertLevelText(selectedProduct.alertLevel) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <div v-loading="chartLoading" style="height: 400px;">
          <div id="price-trend-chart" style="width: 100%; height: 100%;"></div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="trendDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 价格干预对话框 -->
    <el-dialog
      v-model="interventionDialogVisible"
      title="价格干预"
      width="600px"
    >
      <div v-if="selectedProduct" class="intervention-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品 ID">{{ selectedProduct.productId }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ selectedProduct.productName }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedProduct.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="当前价格">¥{{ selectedProduct.currentPrice.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="原价">¥{{ selectedProduct.originalPrice.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="监控类型">{{ getMonitorTypeText(selectedProduct.monitorType) }}</el-descriptions-item>
        </el-descriptions>

        <el-form label-position="top" class="intervention-form" style="margin-top: 20px;">
          <el-form-item label="干预类型" required>
            <el-select v-model="interventionForm.interventionType" style="width: 100%">
              <el-option label="调整价格" value="adjust" />
              <el-option label="冻结价格" value="freeze" />
              <el-option label="恢复原价" value="restore" />
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="interventionForm.interventionType === 'adjust'"
            label="目标价格"
            required
          >
            <el-input-number
              v-model="interventionForm.targetPrice"
              :min="0"
              :precision="2"
              :step="0.1"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="干预原因" required>
            <el-input
              v-model="interventionForm.reason"
              type="textarea"
              :rows="3"
              placeholder="请详细说明价格干预的原因"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="interventionDialogVisible = false">取消</el-button>
          <el-button
            type="warning"
            :loading="formLoading"
            :icon="Warning"
            @click="handleInterveneSubmit"
          >
            提交干预
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.price-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-price {
  font-weight: 600;
  color: #f56c6c;
  font-size: 14px;
}

.original-price {
  color: #909399;
  font-size: 12px;
  text-decoration: line-through;
}

.change-rate {
  font-weight: 600;
}

.change-rate.positive {
  color: #f56c6c;
}

.change-rate.negative {
  color: #67c23a;
}

.trend-content,
.intervention-content {
  padding: 10px 0;
}

.intervention-form {
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
