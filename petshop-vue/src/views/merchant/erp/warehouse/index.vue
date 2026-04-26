<template>
  <div class="warehouse-dashboard">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>仓储概览</span>
          <el-button type="primary" size="small" @click="refreshData">刷新数据</el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :xs="24" :sm="12" :md="6">
          <el-statistic title="仓库数量" :value="stats.warehouseCount">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-statistic title="货架总数" :value="stats.shelfCount">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-statistic title="库存商品数" :value="stats.productCount">
            <template #suffix>件</template>
          </el-statistic>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-statistic title="今日出入库数" :value="stats.todayTransactions">
            <template #suffix>单</template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <!-- 图表和快捷入口 -->
    <el-row :gutter="20" class="content-row">
      <el-col :xs="24" :md="16">
        <el-card class="box-card">
          <template #header>
            <span>仓库利用率</span>
          </template>
          <div ref="warehouseUsageChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="8">
        <el-card class="box-card">
          <template #header>
            <span>快捷入口</span>
          </template>
          <div class="quick-actions">
            <el-button 
              type="primary" 
              @click="$router.push('/merchant/erp/warehouse/warehouse-list')"
              :icon="OfficeBuilding"
            >
              仓库管理
            </el-button>
            <el-button 
              type="success" 
              @click="$router.push('/merchant/erp/warehouse/shelf-list')"
              :icon="Grid"
            >
              货架管理
            </el-button>
            <el-button 
              type="warning" 
              @click="$router.push('/merchant/erp/warehouse/location')"
              :icon="Location"
            >
              库存定位
            </el-button>
            <el-button 
              type="danger" 
              @click="$router.push('/merchant/erp/warehouse/cold-chain')"
              :icon="ColdDrink"
            >
              冷链监控
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 实时库存变动 -->
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>实时库存变动</span>
          <el-button type="text" @click="loadInventoryRecords">查看更多</el-button>
        </div>
      </template>
      <el-table :data="inventoryRecords" stripe style="width: 100%">
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === '入库' ? 'success' : 'warning'">
              {{ row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="product_name" label="商品名称" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="warehouse_name" label="仓库" width="150" />
        <el-table-column prop="location" label="库位" width="150" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="created_at" label="时间" width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { OfficeBuilding, Grid, Location, ColdDrink } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

const router = useRouter()

// 统计数据
const stats = ref({
  warehouseCount: 0,
  shelfCount: 0,
  productCount: 0,
  todayTransactions: 0
})

// 图表实例
const warehouseUsageChartRef: HTMLElement | null = null
let chartInstance: ECharts | null = null

// 库存记录
const inventoryRecords = ref<any[]>([])

// 加载数据
const loadStats = async () => {
  try {
    // 模拟数据，实际应从 API 获取
    stats.value = {
      warehouseCount: 5,
      shelfCount: 120,
      productCount: 3500,
      todayTransactions: 45
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadInventoryRecords = async () => {
  try {
    // 模拟数据
    inventoryRecords.value = [
      {
        type: '入库',
        product_name: '狗粮 10kg',
        quantity: 100,
        warehouse_name: '主仓库',
        location: 'A-01-02',
        operator: '张三',
        created_at: '2024-01-15 10:30:00'
      },
      {
        type: '出库',
        product_name: '猫砂 5kg',
        quantity: 50,
        warehouse_name: '主仓库',
        location: 'B-02-01',
        operator: '李四',
        created_at: '2024-01-15 10:25:00'
      },
      {
        type: '入库',
        product_name: '宠物零食',
        quantity: 200,
        warehouse_name: '冷链仓库',
        location: 'C-01-03',
        operator: '王五',
        created_at: '2024-01-15 10:20:00'
      },
      {
        type: '出库',
        product_name: '宠物玩具',
        quantity: 30,
        warehouse_name: '主仓库',
        location: 'A-03-01',
        operator: '张三',
        created_at: '2024-01-15 10:15:00'
      },
      {
        type: '入库',
        product_name: '宠物药品',
        quantity: 80,
        warehouse_name: '冷链仓库',
        location: 'C-02-01',
        operator: '李四',
        created_at: '2024-01-15 10:10:00'
      },
      {
        type: '出库',
        product_name: '狗粮 5kg',
        quantity: 60,
        warehouse_name: '主仓库',
        location: 'A-01-01',
        operator: '王五',
        created_at: '2024-01-15 10:05:00'
      },
      {
        type: '入库',
        product_name: '猫粮 10kg',
        quantity: 120,
        warehouse_name: '主仓库',
        location: 'B-01-02',
        operator: '张三',
        created_at: '2024-01-15 10:00:00'
      },
      {
        type: '出库',
        product_name: '宠物用品',
        quantity: 40,
        warehouse_name: '主仓库',
        location: 'A-02-03',
        operator: '李四',
        created_at: '2024-01-15 09:55:00'
      },
      {
        type: '入库',
        product_name: '宠物保健品',
        quantity: 90,
        warehouse_name: '冷链仓库',
        location: 'C-01-02',
        operator: '王五',
        created_at: '2024-01-15 09:50:00'
      },
      {
        type: '出库',
        product_name: '宠物服装',
        quantity: 25,
        warehouse_name: '主仓库',
        location: 'B-03-01',
        operator: '张三',
        created_at: '2024-01-15 09:45:00'
      }
    ]
  } catch (error) {
    console.error('加载库存记录失败:', error)
  }
}

// 初始化图表
const initChart = () => {
  if (!warehouseUsageChartRef) return
  
  chartInstance = echarts.init(warehouseUsageChartRef)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['使用率']
    },
    xAxis: {
      type: 'category',
      data: ['主仓库', '副仓库', '冷链仓库', '危险品库', '临时仓库']
    },
    yAxis: {
      type: 'value',
      name: '使用率',
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '使用率',
        type: 'bar',
        data: [75, 60, 85, 45, 30],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}%'
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
}

// 刷新数据
const refreshData = () => {
  loadStats()
  loadInventoryRecords()
  initChart()
}

// 窗口大小改变时重新渲染图表
const handleResize = () => {
  chartInstance?.resize()
}

onMounted(() => {
  loadStats()
  loadInventoryRecords()
  setTimeout(() => {
    initChart()
  }, 100)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  chartInstance?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.warehouse-dashboard {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stats-row {
  margin-bottom: 20px;
}

.content-row {
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.quick-actions .el-button {
  width: 100%;
  height: 50px;
  font-size: 16px;
}

.el-statistic {
  text-align: center;
  padding: 20px 0;
}

:deep(.el-statistic__content) {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}
</style>
