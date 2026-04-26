<template>
  <div class="warehouse-dashboard">
    <!-- 仓储概览卡片 -->
    <el-row :gutter="20" class="overview-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              <el-icon :size="32"><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warehouseStats.total }}</div>
              <div class="stat-label">仓库总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
              <el-icon :size="32"><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warehouseStats.totalCapacity }}</div>
              <div class="stat-label">总库容 (件)</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
              <el-icon :size="32"><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warehouseStats.usedCapacity }}</div>
              <div class="stat-label">已用库容 (件)</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%)">
              <el-icon :size="32"><PieChart /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warehouseStats.usageRate }}%</div>
              <div class="stat-label">库容使用率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表和快捷入口 -->
    <el-row :gutter="20" class="content-row">
      <!-- 仓储分布图表 -->
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span class="card-title">仓储分布</span>
            </div>
          </template>
          <div ref="capacityChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 快捷入口 -->
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷入口</span>
            </div>
          </template>
          <div class="quick-actions">
            <el-button 
              v-for="action in quickActions" 
              :key="action.path"
              :icon="action.icon"
              @click="navigateTo(action.path)"
              class="quick-btn"
            >
              {{ action.name }}
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 仓储作业统计 -->
    <el-row :gutter="20" class="content-row">
      <el-col :span="24">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span class="card-title">仓储作业统计</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-item-value" style="color: #67c23a">
                  {{ todayStats.inbound }}
                </div>
                <div class="stat-item-label">今日入库 (件)</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-item-value" style="color: #409eff">
                  {{ todayStats.outbound }}
                </div>
                <div class="stat-item-label">今日出库 (件)</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-item-value" style="color: #e6a23c">
                  {{ todayStats.pendingOrders }}
                </div>
                <div class="stat-item-label">待处理订单 (单)</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { OfficeBuilding, Box, Goods, PieChart, Grid, Setting, List, Monitor } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

const router = useRouter()

// 仓储概览数据
const warehouseStats = reactive({
  total: 0,
  totalCapacity: 0,
  usedCapacity: 0,
  usageRate: 0
})

// 今日作业统计
const todayStats = reactive({
  inbound: 0,
  outbound: 0,
  pendingOrders: 0
})

// 快捷入口
const quickActions = [
  { name: '仓库管理', path: '/merchant/erp/warehouse/warehouse-list', icon: Grid },
  { name: '货架管理', path: '/merchant/erp/warehouse/shelf-list', icon: List },
  { name: '库存定位', path: '/merchant/erp/warehouse/location', icon: Monitor },
  { name: '冷链监控', path: '/merchant/erp/warehouse/cold-chain', icon: Setting }
]

// 图表实例
const capacityChartRef = ref<HTMLElement | null>(null)
let capacityChart: ECharts | null = null

// 初始化图表
const initChart = () => {
  if (!capacityChartRef.value) return
  
  capacityChart = echarts.init(capacityChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: []
    },
    series: [
      {
        name: '库容占比',
        type: 'pie',
        radius: '65%',
        data: [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {c} ({d}%)'
        }
      }
    ]
  }
  
  capacityChart.setOption(option)
}

// 加载数据
const loadData = async () => {
  try {
    // TODO: 调用后端 API 获取实际数据
    // 模拟数据
    warehouseStats.total = 5
    warehouseStats.totalCapacity = 10000
    warehouseStats.usedCapacity = 7500
    warehouseStats.usageRate = 75
    
    todayStats.inbound = 320
    todayStats.outbound = 280
    todayStats.pendingOrders = 45
    
    // 更新图表数据
    if (capacityChart) {
      const warehouses = [
        { name: '一号仓库', value: 2500 },
        { name: '二号仓库', value: 2000 },
        { name: '三号仓库', value: 1800 },
        { name: '四号仓库', value: 1200 },
        { name: '五号仓库', value: 1000 }
      ]
      
      capacityChart.setOption({
        legend: {
          data: warehouses.map(w => w.name)
        },
        series: [
          {
            data: warehouses
          }
        ]
      })
    }
  } catch (error) {
    console.error('加载仓储数据失败:', error)
  }
}

// 路由跳转
const navigateTo = (path: string) => {
  router.push(path)
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  if (capacityChart) {
    capacityChart.resize()
  }
}

onMounted(async () => {
  await nextTick()
  initChart()
  await loadData()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped lang="scss">
.warehouse-dashboard {
  padding: 20px;
  
  .overview-cards {
    margin-bottom: 20px;
    
    .stat-card {
      border-radius: 8px;
      
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .stat-icon {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        
        .stat-info {
          flex: 1;
          
          .stat-value {
            font-size: 28px;
            font-weight: bold;
            color: #303133;
            line-height: 1;
            margin-bottom: 4px;
          }
          
          .stat-label {
            font-size: 14px;
            color: #909399;
          }
        }
      }
    }
  }
  
  .content-row {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .card-title {
        font-size: 16px;
        font-weight: bold;
      }
    }
    
    .chart-container {
      height: 400px;
      width: 100%;
    }
    
    .quick-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
      
      .quick-btn {
        height: 48px;
        font-size: 16px;
        justify-content: flex-start;
        padding-left: 20px;
        
        :deep(.el-icon) {
          margin-right: 12px;
        }
      }
    }
    
    .stat-item {
      text-align: center;
      padding: 20px;
      
      .stat-item-value {
        font-size: 36px;
        font-weight: bold;
        margin-bottom: 8px;
      }
      
      .stat-item-label {
        font-size: 14px;
        color: #909399;
      }
    }
  }
}
</style>
