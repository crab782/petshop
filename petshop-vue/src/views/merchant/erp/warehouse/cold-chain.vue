<template>
  <div class="cold-chain-page">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>冷链监控</span>
          <el-button type="success" @click="exportData">
            <el-icon><Download /></el-icon>
            导出温度记录
          </el-button>
        </div>
      </template>

      <!-- 冷链仓库列表 -->
      <el-row :gutter="20" class="warehouse-cards">
        <el-col 
          v-for="warehouse in coldChainWarehouses" 
          :key="warehouse.id"
          :xs="24" 
          :sm="12" 
          :md="8"
        >
          <el-card 
            class="warehouse-card"
            :class="{ 'warning': warehouse.status === 'warning', 'danger': warehouse.status === 'alarm' }"
          >
            <template #header>
              <div class="card-header">
                <span>{{ warehouse.name }}</span>
                <el-tag :type="warehouse.status === 'normal' ? 'success' : warehouse.status === 'warning' ? 'warning' : 'danger'">
                  {{ warehouse.status === 'normal' ? '正常' : warehouse.status === 'warning' ? '预警' : '报警' }}
                </el-tag>
              </div>
            </template>
            <div class="warehouse-content">
              <div class="metric">
                <div class="metric-label">当前温度</div>
                <div class="metric-value" :class="getTempClass(warehouse.temperature)">
                  {{ warehouse.temperature }}°C
                </div>
              </div>
              <div class="metric">
                <div class="metric-label">当前湿度</div>
                <div class="metric-value">
                  {{ warehouse.humidity }}%
                </div>
              </div>
              <div class="metric">
                <div class="metric-label">设备状态</div>
                <div class="metric-value">
                  <el-tag size="small" :type="warehouse.device_status === 'running' ? 'success' : 'warning'">
                    {{ warehouse.device_status === 'running' ? '运行中' : '停机' }}
                  </el-tag>
                </div>
              </div>
              <el-button 
                type="primary" 
                size="small" 
                @click="viewWarehouseDetail(warehouse)"
                style="width: 100%; margin-top: 15px"
              >
                查看详情
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>

    <!-- 温度实时监控图表 -->
    <el-card class="box-card" v-if="selectedWarehouse">
      <template #header>
        <div class="card-header">
          <span>{{ selectedWarehouse.name }} - 温度监控</span>
          <el-radio-group v-model="timeRange" size="small" @change="loadTempData">
            <el-radio-button label="1h">1 小时</el-radio-button>
            <el-radio-button label="6h">6 小时</el-radio-button>
            <el-radio-button label="12h">12 小时</el-radio-button>
            <el-radio-button label="24h">24 小时</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div ref="tempChartRef" class="chart-container"></div>
    </el-card>

    <!-- 湿度监控图表 -->
    <el-card class="box-card" v-if="selectedWarehouse">
      <template #header>
        <span>{{ selectedWarehouse.name }} - 湿度监控</span>
      </template>
      <div ref="humidityChartRef" class="chart-container"></div>
    </el-card>

    <!-- 温度异常报警 -->
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>温度异常报警</span>
          <el-badge :value="alarmRecords.length" :hidden="alarmRecords.length === 0" />
        </div>
      </template>
      <el-table :data="alarmRecords" stripe style="width: 100%">
        <el-table-column prop="warehouse_name" label="仓库名称" width="150" />
        <el-table-column prop="alarm_type" label="报警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.alarm_type === 'high_temp' ? 'danger' : 'warning'">
              {{ row.alarm_type === 'high_temp' ? '高温报警' : '低温报警' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="temperature" label="当时温度" width="100">
          <template #default="{ row }">
            <span :class="row.alarm_type === 'high_temp' ? 'text-danger' : 'text-warning'">
              {{ row.temperature }}°C
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="threshold" label="阈值范围" width="150" />
        <el-table-column prop="duration" label="持续时间" width="100" />
        <el-table-column prop="alarm_time" label="报警时间" width="180" />
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'handled' ? 'success' : 'warning'">
              {{ row.status === 'handled' ? '已处理' : '未处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button 
              v-if="row.status === 'pending'"
              type="primary" 
              size="small" 
              @click="handleAlarm(row)"
            >
              处理
            </el-button>
            <el-button type="primary" size="small" @click="viewAlarmDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 冷链设备状态监控 -->
    <el-card class="box-card">
      <template #header>
        <span>冷链设备状态</span>
      </template>
      <el-table :data="devices" stripe style="width: 100%">
        <el-table-column prop="device_name" label="设备名称" />
        <el-table-column prop="device_type" label="设备类型" width="150" />
        <el-table-column prop="warehouse_name" label="所属仓库" width="150" />
        <el-table-column prop="status" label="运行状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'running' ? 'success' : row.status === 'warning' ? 'warning' : 'danger'">
              {{ row.status === 'running' ? '运行中' : row.status === 'warning' ? '警告' : '停机' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="last_maintenance" label="上次维护" width="120" />
        <el-table-column prop="next_maintenance" label="下次维护" width="120" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewDeviceDetail(row)">
              详情
            </el-button>
            <el-button type="warning" size="small" @click="maintainDevice(row)">
              维护
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 仓库详情对话框 -->
    <el-dialog 
      v-model="warehouseDetailVisible" 
      title="仓库详情" 
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="selectedWarehouse">
        <el-descriptions-item label="仓库名称">{{ selectedWarehouse.name }}</el-descriptions-item>
        <el-descriptions-item label="仓库编号">{{ selectedWarehouse.code }}</el-descriptions-item>
        <el-descriptions-item label="当前温度">{{ selectedWarehouse.temperature }}°C</el-descriptions-item>
        <el-descriptions-item label="当前湿度">{{ selectedWarehouse.humidity }}%</el-descriptions-item>
        <el-descriptions-item label="温度范围">{{ selectedWarehouse.temp_range }}</el-descriptions-item>
        <el-descriptions-item label="湿度范围">{{ selectedWarehouse.humidity_range }}</el-descriptions-item>
        <el-descriptions-item label="设备状态">
          <el-tag :type="selectedWarehouse.device_status === 'running' ? 'success' : 'warning'">
            {{ selectedWarehouse.device_status === 'running' ? '运行中' : '停机' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="负责人">{{ selectedWarehouse.manager }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

// 冷链仓库列表
const coldChainWarehouses = ref([
  {
    id: 1,
    name: '冷链仓库 A',
    code: 'COLD-A',
    temperature: -18.5,
    humidity: 65,
    temp_range: '-20°C ~ -15°C',
    humidity_range: '60% ~ 70%',
    device_status: 'running',
    status: 'normal',
    manager: '张三'
  },
  {
    id: 2,
    name: '冷链仓库 B',
    code: 'COLD-B',
    temperature: 4.2,
    humidity: 70,
    temp_range: '2°C ~ 8°C',
    humidity_range: '65% ~ 75%',
    device_status: 'running',
    status: 'normal',
    manager: '李四'
  },
  {
    id: 3,
    name: '冷冻库 C',
    code: 'COLD-C',
    temperature: -25.8,
    humidity: 60,
    temp_range: '-30°C ~ -20°C',
    humidity_range: '55% ~ 65%',
    device_status: 'warning',
    status: 'warning',
    manager: '王五'
  }
])

// 选中的仓库
const selectedWarehouse = ref<any>(null)

// 时间范围
const timeRange = ref('24h')

// 图表实例
const tempChartRef: HTMLElement | null = null
const humidityChartRef: HTMLElement | null = null
let tempChartInstance: ECharts | null = null
let humidityChartInstance: ECharts | null = null

// 报警记录
const alarmRecords = ref([
  {
    id: 1,
    warehouse_name: '冷冻库 C',
    alarm_type: 'low_temp',
    temperature: -32.5,
    threshold: '-30°C ~ -20°C',
    duration: '15 分钟',
    alarm_time: '2024-01-15 10:30:00',
    status: 'pending'
  },
  {
    id: 2,
    warehouse_name: '冷链仓库 B',
    alarm_type: 'high_temp',
    temperature: 9.8,
    threshold: '2°C ~ 8°C',
    duration: '30 分钟',
    alarm_time: '2024-01-15 09:15:00',
    status: 'handled'
  }
])

// 设备列表
const devices = ref([
  {
    id: 1,
    device_name: '制冷机组 A1',
    device_type: '压缩机制冷',
    warehouse_name: '冷链仓库 A',
    status: 'running',
    last_maintenance: '2024-01-01',
    next_maintenance: '2024-04-01'
  },
  {
    id: 2,
    device_name: '制冷机组 B1',
    device_type: '压缩机制冷',
    warehouse_name: '冷链仓库 B',
    status: 'running',
    last_maintenance: '2024-01-05',
    next_maintenance: '2024-04-05'
  },
  {
    id: 3,
    device_name: '制冷机组 C1',
    device_type: '压缩机制冷',
    warehouse_name: '冷冻库 C',
    status: 'warning',
    last_maintenance: '2023-12-15',
    next_maintenance: '2024-03-15'
  }
])

// 对话框
const warehouseDetailVisible = ref(false)

// 获取温度样式类
const getTempClass = (temp: number) => {
  if (temp < -25 || temp > 10) return 'text-danger'
  if (temp < -20 || temp > 8) return 'text-warning'
  return 'text-success'
}

// 查看仓库详情
const viewWarehouseDetail = (warehouse: any) => {
  selectedWarehouse.value = warehouse
  warehouseDetailVisible.value = true
  loadTempData()
  loadHumidityData()
}

// 加载温度数据
const loadTempData = async () => {
  if (!tempChartRef || !selectedWarehouse.value) return
  
  await nextTick()
  
  if (!tempChartInstance) {
    tempChartInstance = echarts.init(tempChartRef)
  }
  
  // 生成模拟数据
  const hours = timeRange.value === '1h' ? 60 : timeRange.value === '6h' ? 36 : timeRange.value === '12h' ? 72 : 144
  const data = []
  const baseTemp = selectedWarehouse.value.id === 1 ? -18 : selectedWarehouse.value.id === 2 ? 5 : -25
  
  for (let i = 0; i < hours; i++) {
    const temp = baseTemp + Math.random() * 4 - 2
    data.push([
      new Date(Date.now() - (hours - i) * (timeRange.value === '1h' ? 60000 : 600000)).toLocaleString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      }),
      temp.toFixed(1)
    ])
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        return `${params[0].name}<br/>温度：${params[0].value[1]}°C`
      }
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
      data: data.map((item: any) => item[0])
    },
    yAxis: {
      type: 'value',
      name: '温度 (°C)',
      axisLabel: {
        formatter: '{value} °C'
      },
      splitLine: {
        lineStyle: {
          type: 'dashed'
        }
      }
    },
    series: [
      {
        name: '温度',
        type: 'line',
        smooth: true,
        data: data.map((item: any) => item[1]),
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64,158,255,0.5)' },
            { offset: 1, color: 'rgba(64,158,255,0.05)' }
          ])
        },
        markLine: {
          data: [
            { yAxis: selectedWarehouse.value.id === 1 ? -15 : selectedWarehouse.value.id === 2 ? 8 : -20, name: '上限' },
            { yAxis: selectedWarehouse.value.id === 1 ? -20 : selectedWarehouse.value.id === 2 ? 2 : -30, name: '下限' }
          ],
          lineStyle: {
            color: '#f56c6c'
          }
        }
      }
    ]
  }
  
  tempChartInstance.setOption(option)
}

// 加载湿度数据
const loadHumidityData = async () => {
  if (!humidityChartRef || !selectedWarehouse.value) return
  
  await nextTick()
  
  if (!humidityChartInstance) {
    humidityChartInstance = echarts.init(humidityChartRef)
  }
  
  // 生成模拟数据
  const hours = 24
  const data = []
  const baseHumidity = selectedWarehouse.value.id === 1 ? 65 : selectedWarehouse.value.id === 2 ? 70 : 60
  
  for (let i = 0; i < hours; i++) {
    const humidity = baseHumidity + Math.random() * 10 - 5
    data.push([
      `${i}:00`,
      humidity.toFixed(1)
    ])
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        return `${params[0].name}<br/>湿度：${params[0].value[1]}%`
      }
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
      data: data.map((item: any) => item[0])
    },
    yAxis: {
      type: 'value',
      name: '湿度 (%)',
      max: 100,
      axisLabel: {
        formatter: '{value} %'
      },
      splitLine: {
        lineStyle: {
          type: 'dashed'
        }
      }
    },
    series: [
      {
        name: '湿度',
        type: 'line',
        smooth: true,
        data: data.map((item: any) => item[1]),
        itemStyle: {
          color: '#67c23a'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103,194,58,0.5)' },
            { offset: 1, color: 'rgba(103,194,58,0.05)' }
          ])
        }
      }
    ]
  }
  
  humidityChartInstance.setOption(option)
}

// 处理报警
const handleAlarm = async (row: any) => {
  try {
    // 模拟处理
    await new Promise(resolve => setTimeout(resolve, 500))
    row.status = 'handled'
    ElMessage.success('报警已处理')
  } catch (error) {
    console.error('处理失败:', error)
    ElMessage.error('处理失败')
  }
}

// 查看报警详情
const viewAlarmDetail = (row: any) => {
  ElMessage.info('查看报警详情：' + row.alarm_time)
}

// 查看设备详情
const viewDeviceDetail = (row: any) => {
  ElMessage.info('查看设备详情：' + row.device_name)
}

// 维护设备
const maintainDevice = async (row: any) => {
  try {
    // 模拟维护
    await new Promise(resolve => setTimeout(resolve, 500))
    row.status = 'running'
    row.last_maintenance = new Date().toISOString().split('T')[0]
    ElMessage.success('设备维护完成')
  } catch (error) {
    console.error('维护失败:', error)
    ElMessage.error('维护失败')
  }
}

// 导出数据
const exportData = () => {
  ElMessage.success('正在导出温度记录...')
  // 实际应调用后端 API 导出 Excel
}

// 窗口大小改变时重新渲染图表
const handleResize = () => {
  tempChartInstance?.resize()
  humidityChartInstance?.resize()
}

onMounted(() => {
  // 默认选中第一个仓库
  if (coldChainWarehouses.value.length > 0) {
    selectedWarehouse.value = coldChainWarehouses.value[0]
    nextTick(() => {
      loadTempData()
      loadHumidityData()
    })
  }
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  tempChartInstance?.dispose()
  humidityChartInstance?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.cold-chain-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.warehouse-cards {
  margin-bottom: 20px;
}

.warehouse-card {
  margin-bottom: 20px;
  transition: all 0.3s;
}

.warehouse-card.warning {
  border-color: #e6a23c;
}

.warehouse-card.danger {
  border-color: #f56c6c;
}

.warehouse-content {
  padding: 10px 0;
}

.metric {
  margin-bottom: 15px;
}

.metric-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}

.metric-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.chart-container {
  height: 300px;
  width: 100%;
}
</style>
