<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElCard, ElRow, ElCol, ElButton, ElTable, ElTableColumn, ElTag, ElIcon, ElEmpty, ElStatistic } from 'element-plus'
import { Goods, Download, Upload, Warning, TrendCharts, Money, ShoppingCart, Timer } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import { useAsync } from '@/composables/useAsync'
import * as echarts from 'echarts'
import { onUnmounted } from 'vue'

const router = useRouter()

interface InventoryStats {
  totalSkuCount: number
  totalInventoryValue: number
  warningCount: number
  todayInCount: number
  todayOutCount: number
  trendData: {
    date: string
    inCount: number
    outCount: number
  }[]
  warningProducts: WarningProduct[]
}

interface WarningProduct {
  id: number
  name: string
  currentStock: number
  warningThreshold: number
  warehouse: string
  warningType: 'low_stock' | 'near_expiry'
}

const stats = ref<InventoryStats | null>(null)
const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const { loading, error, execute } = useAsync<InventoryStats>(
  () => Promise.resolve({
    totalSkuCount: 156,
    totalInventoryValue: 285600,
    warningCount: 12,
    todayInCount: 45,
    todayOutCount: 32,
    trendData: [
      { date: '2024-01-01', inCount: 50, outCount: 30 },
      { date: '2024-01-02', inCount: 65, outCount: 45 },
      { date: '2024-01-03', inCount: 40, outCount: 55 },
      { date: '2024-01-04', inCount: 75, outCount: 40 },
      { date: '2024-01-05', inCount: 55, outCount: 60 },
      { date: '2024-01-06', inCount: 45, outCount: 35 },
      { date: '2024-01-07', inCount: 60, outCount: 50 }
    ],
    warningProducts: [
      { id: 1, name: '猫粮 - 皇家成猫粮 2kg', currentStock: 5, warningThreshold: 10, warehouse: '主仓库', warningType: 'low_stock' },
      { id: 2, name: '狗粮 - 渴望鸡肉味 1kg', currentStock: 3, warningThreshold: 8, warehouse: '主仓库', warningType: 'low_stock' },
      { id: 3, name: '猫砂 - 豆腐猫砂 6L', currentStock: 8, warningThreshold: 15, warehouse: '分仓库 A', warningType: 'low_stock' },
      { id: 4, name: '宠物零食 - 鸡胸肉干', currentStock: 2, warningThreshold: 10, warehouse: '主仓库', warningType: 'low_stock' },
      { id: 5, name: '宠物玩具 - 猫抓板', currentStock: 6, warningThreshold: 12, warehouse: '分仓库 B', warningType: 'low_stock' },
      { id: 6, name: '宠物沐浴露 - 除臭杀菌', currentStock: 4, warningThreshold: 8, warehouse: '主仓库', warningType: 'low_stock' },
      { id: 7, name: '宠物窝垫 - 冬季保暖', currentStock: 3, warningThreshold: 6, warehouse: '分仓库 A', warningType: 'low_stock' },
      { id: 8, name: '宠物牵引绳 - 中型犬', currentStock: 5, warningThreshold: 10, warehouse: '主仓库', warningType: 'low_stock' },
      { id: 9, name: '宠物食盆 - 不锈钢', currentStock: 7, warningThreshold: 15, warehouse: '分仓库 B', warningType: 'low_stock' },
      { id: 10, name: '宠物尿垫 - 加厚型', currentStock: 4, warningThreshold: 20, warehouse: '主仓库', warningType: 'low_stock' }
    ]
  })
)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getWarningTypeLabel = (type: string) => {
  return type === 'low_stock' ? '低库存' : '近效期'
}

const getWarningTypeTagType = (type: string) => {
  return type === 'low_stock' ? 'warning' : 'danger'
}

const initChart = () => {
  if (!chartRef.value || !stats.value?.trendData) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['入库数量', '出库数量'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: stats.value.trendData.map(item => {
        const date = new Date(item.date)
        return `${date.getMonth() + 1}/${date.getDate()}`
      }),
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value',
      name: '数量'
    },
    series: [
      {
        name: '入库数量',
        type: 'bar',
        data: stats.value.trendData.map(item => item.inCount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ])
        },
        barWidth: '35%'
      },
      {
        name: '出库数量',
        type: 'bar',
        data: stats.value.trendData.map(item => item.outCount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#67c23a' },
            { offset: 1, color: '#85ce61' }
          ])
        },
        barWidth: '35%'
      }
    ]
  }
  
  chartInstance.setOption(option)
  
  window.addEventListener('resize', handleResize)
}

const handleResize = () => {
  chartInstance?.resize()
}

const handleInventoryCheck = () => {
  router.push('/merchant/erp/inventory/check')
}

const handleTransfer = () => {
  router.push('/merchant/erp/inventory/transfer')
}

const handleWarningProcess = () => {
  router.push('/merchant/erp/inventory/warning')
}

const handleProductList = () => {
  router.push('/merchant/erp/inventory/product-list')
}

onMounted(async () => {
  const result = await execute()
  if (result) {
    stats.value = result
    setTimeout(() => {
      initChart()
    }, 100)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div class="inventory-home">
    <el-row :gutter="16" class="stats-row">
      <el-col :span="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon goods-icon">
            <el-icon><Goods /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总库存 SKU 数</div>
            <el-statistic :value="stats?.totalSkuCount || 0" />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon money-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">库存总金额</div>
            <el-statistic 
              :value="stats?.totalInventoryValue || 0" 
              :precision="2"
              :formatter="formatCurrency"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="stat-card warning-card">
          <div class="stat-icon warning-icon">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">预警商品数</div>
            <el-statistic :value="stats?.warningCount || 0">
              <template #suffix>
                <span class="suffix-text">个</span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon in-icon">
            <el-icon><Upload /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">今日入库数</div>
            <el-statistic :value="stats?.todayInCount || 0">
              <template #suffix>
                <span class="suffix-text">件</span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon out-icon">
            <el-icon><Download /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">今日出库数</div>
            <el-statistic :value="stats?.todayOutCount || 0">
              <template #suffix>
                <span class="suffix-text">件</span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><TrendCharts /></el-icon>
                近 7 天库存趋势
              </span>
            </div>
          </template>
          <div ref="chartRef" class="trend-chart" v-loading="loading"></div>
          <el-empty v-if="!loading && !stats?.trendData?.length" description="暂无趋势数据" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="quick-actions-card">
          <template #header>
            <span class="card-title">
              <el-icon><ShoppingCart /></el-icon>
              快捷入口
            </span>
          </template>
          <div class="quick-actions">
            <el-button type="primary" @click="handleInventoryCheck" block>
              <el-icon><Timer /></el-icon>
              库存盘点
            </el-button>
            <el-button type="success" @click="handleTransfer" block>
              <el-icon><Upload /><Download /></el-icon>
              库存调拨
            </el-button>
            <el-button type="warning" @click="handleWarningProcess" block>
              <el-icon><Warning /></el-icon>
              预警处理
            </el-button>
            <el-button @click="handleProductList" block>
              <el-icon><Goods /></el-icon>
              商品库存
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="warning-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">
            <el-icon><Warning /></el-icon>
            预警商品 Top 10
          </span>
          <el-button type="primary" link @click="handleWarningProcess">
            查看全部
          </el-button>
        </div>
      </template>
      <el-table :data="stats?.warningProducts || []" v-loading="loading" style="width: 100%">
        <el-table-column prop="name" label="商品名称" min-width="200" show-overflow-tooltip />
        <el-table-column label="预警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getWarningTypeTagType(row.warningType)" size="small">
              {{ getWarningTypeLabel(row.warningType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前库存" width="100">
          <template #default="{ row }">
            <span :class="row.currentStock <= row.warningThreshold * 0.5 ? 'critical-stock' : 'low-stock'">
              {{ row.currentStock }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="预警阈值" width="100">
          <template #default="{ row }">
            {{ row.warningThreshold }}
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="120" />
      </el-table>
      <el-empty v-if="!loading && !stats?.warningProducts?.length" description="暂无预警商品" />
    </el-card>
  </div>
</template>

<style scoped>
.inventory-home {
  padding: 0;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
  height: 100%;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 32px;
  color: #fff;
}

.goods-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.money-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.warning-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.in-icon {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.out-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-content :deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.suffix-text {
  font-size: 14px;
  color: #909399;
  margin-left: 4px;
}

.warning-card .stat-content :deep(.el-statistic__content) {
  color: #e6a23c;
}

.content-row {
  margin-bottom: 16px;
}

.chart-card,
.quick-actions-card {
  border-radius: 12px;
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-title .el-icon {
  color: #409eff;
}

.trend-chart {
  height: 320px;
  width: 100%;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-actions .el-button {
  height: 44px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.warning-card {
  border-radius: 12px;
}

.critical-stock {
  color: #f56c6c;
  font-weight: 600;
  font-size: 15px;
}

.low-stock {
  color: #e6a23c;
  font-weight: 600;
  font-size: 15px;
}
</style>
