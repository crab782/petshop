<template>
  <div class="anomaly-detection-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalAnomalies }}</div>
              <div class="stat-label">异常总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.pendingHandle }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Tools /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.handling }}</div>
              <div class="stat-label">处理中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><CircleCheckFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.resolved }}</div>
              <div class="stat-label">已解决</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 异常类型分布和严重程度 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">异常类型分布</span>
          </template>
          <div ref="typeChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">异常严重程度分布</span>
          </template>
          <div ref="severityChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据异常列表 -->
    <el-card class="anomaly-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">数据异常列表</span>
          <div class="card-actions">
            <el-select v-model="filter.anomalyType" placeholder="异常类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="数据缺失" value="missing" />
              <el-option label="数据重复" value="duplicate" />
              <el-option label="数据异常值" value="outlier" />
              <el-option label="数据格式错误" value="format_error" />
              <el-option label="数据不一致" value="inconsistent" />
            </el-select>
            <el-select v-model="filter.severity" placeholder="严重程度" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="低" value="low" />
              <el-option label="中" value="medium" />
              <el-option label="高" value="high" />
              <el-option label="严重" value="critical" />
            </el-select>
            <el-select v-model="filter.status" placeholder="状态" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="handling" />
              <el-option label="已解决" value="resolved" />
              <el-option label="已忽略" value="ignored" />
            </el-select>
            <el-button type="primary" @click="loadAnomalies">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="warning" @click="batchHandle">
              <el-icon><Operation /></el-icon>
              批量处理
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="anomalies"
        v-loading="loading"
        border
        stripe
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="anomaly-detail">
              <h4>异常详情</h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="异常 ID">{{ row.id }}</el-descriptions-item>
                <el-descriptions-item label="数据表">{{ row.tableName }}</el-descriptions-item>
                <el-descriptions-item label="字段">{{ row.field }}</el-descriptions-item>
                <el-descriptions-item label="异常值">{{ row.anomalyValue }}</el-descriptions-item>
                <el-descriptions-item label="基线值">{{ row.baselineValue }}</el-descriptions-item>
                <el-descriptions-item label="偏差率">
                  <el-tag :type="getDeviationRateType(row.deviationRate)">
                    {{ row.deviationRate }}%
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="影响范围" :span="2">{{ row.impactScope }}</el-descriptions-item>
                <el-descriptions-item label="检测时间" :span="2">{{ row.detectTime }}</el-descriptions-item>
              </el-descriptions>
              
              <h4 style="margin-top: 20px;">自动修复建议</h4>
              <el-alert
                v-for="(suggestion, index) in row.suggestions"
                :key="index"
                :title="suggestion"
                type="info"
                show-icon
                :closable="false"
                style="margin-top: 10px;"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="anomalyType" label="异常类型" width="140">
          <template #default="{ row }">
            <el-tag :type="getAnomalyTypeTag(row.anomalyType)">
              {{ row.anomalyType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="tableName" label="数据表" width="150" />
        <el-table-column prop="field" label="字段" width="120" />
        <el-table-column prop="severity" label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTag(row.severity)">
              {{ row.severity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="detectTime" label="检测时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="primary"
              size="small"
              @click="confirmAnomaly(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.status === 'confirmed' || row.status === 'handling'"
              type="success"
              size="small"
              @click="fixAnomaly(row)"
            >
              修复
            </el-button>
            <el-button
              v-if="row.status === 'pending' || row.status === 'confirmed'"
              type="info"
              size="small"
              @click="ignoreAnomaly(row)"
            >
              忽略
            </el-button>
            <el-button type="warning" size="small" @click="viewDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadAnomalies"
          @current-change="loadAnomalies"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import {
  WarningFilled,
  Bell,
  Tools,
  CircleCheckFilled,
  Search,
  Operation
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'

// 统计信息
const stats = ref({
  totalAnomalies: 0,
  pendingHandle: 0,
  handling: 0,
  resolved: 0
})

// 图表引用
const typeChartRef = ref<HTMLElement | null>(null)
const severityChartRef = ref<HTMLElement | null>(null)
let typeChart: echarts.ECharts | null = null
let severityChart: echarts.ECharts | null = null

// 筛选条件
const filter = reactive({
  anomalyType: '',
  severity: '',
  status: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 异常列表
const anomalies = ref([])
const selectedAnomalies = ref([])
const loading = ref(false)

// 获取异常类型标签颜色
const getAnomalyTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    missing: 'info',
    duplicate: 'warning',
    outlier: 'danger',
    format_error: 'warning',
    inconsistent: 'danger'
  }
  return typeMap[type] || 'info'
}

// 获取严重程度标签颜色
const getSeverityTag = (severity: string) => {
  const severityMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return severityMap[severity] || 'info'
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    handling: 'primary',
    resolved: 'success',
    ignored: 'info'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    handling: '处理中',
    resolved: '已解决',
    ignored: '已忽略'
  }
  return statusMap[status] || status
}

// 获取偏差率标签颜色
const getDeviationRateType = (rate: number) => {
  if (rate < 10) return 'success'
  if (rate < 30) return 'warning'
  return 'danger'
}

// 加载统计数据
const loadStats = async () => {
  try {
    // TODO: 调用 API
    stats.value = {
      totalAnomalies: 358,
      pendingHandle: 125,
      handling: 48,
      resolved: 185
    }
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 初始化类型分布图表
const initTypeChart = () => {
  if (!typeChartRef.value) return
  
  typeChart = echarts.init(typeChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '异常类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 105, name: '数据缺失' },
          { value: 82, name: '数据重复' },
          { value: 68, name: '数据异常值' },
          { value: 53, name: '数据格式错误' },
          { value: 50, name: '数据不一致' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  typeChart.setOption(option)
  
  window.addEventListener('resize', () => {
    typeChart?.resize()
  })
}

// 初始化严重程度图表
const initSeverityChart = () => {
  if (!severityChartRef.value) return
  
  severityChart = echarts.init(severityChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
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
      data: ['低', '中', '高', '严重']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '异常数量',
        type: 'bar',
        data: [
          { value: 120, itemStyle: { color: '#909399' } },
          { value: 132, itemStyle: { color: '#E6A23C' } },
          { value: 81, itemStyle: { color: '#F56C6C' } },
          { value: 25, itemStyle: { color: '#F56C6C' } }
        ],
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  }
  
  severityChart.setOption(option)
  
  window.addEventListener('resize', () => {
    severityChart?.resize()
  })
}

// 加载异常列表
const loadAnomalies = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    anomalies.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      anomalyType: ['missing', 'duplicate', 'outlier', 'format_error', 'inconsistent'][Math.floor(Math.random() * 5)],
      tableName: ['user', 'order', 'payment', 'product'][Math.floor(Math.random() * 4)],
      field: ['phone', 'email', 'amount', 'price', 'stock'][Math.floor(Math.random() * 5)],
      anomalyValue: String(Math.random() * 1000),
      baselineValue: String(Math.random() * 800),
      deviationRate: Math.floor(Math.random() * 50) + 5,
      impactScope: '影响约 100 条记录',
      severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
      status: ['pending', 'handling', 'resolved', 'ignored'][Math.floor(Math.random() * 4)],
      detectTime: new Date().toLocaleString(),
      suggestions: [
        '建议检查数据导入流程',
        '建议验证数据源准确性',
        '建议更新数据校验规则'
      ]
    }))
    pagination.total = 358
  } catch (error) {
    ElMessage.error('加载异常列表失败')
  } finally {
    loading.value = false
  }
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedAnomalies.value = selection
}

// 批量处理
const batchHandle = () => {
  if (selectedAnomalies.value.length === 0) {
    ElMessage.warning('请选择要处理的异常')
    return
  }
  
  ElMessageBox.confirm(`确定要批量处理选中的 ${selectedAnomalies.value.length} 条异常吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('批量处理成功')
  }).catch(() => {})
}

// 确认异常
const confirmAnomaly = (row: any) => {
  ElMessageBox.confirm('确认该异常数据？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('确认成功')
    loadAnomalies()
  }).catch(() => {})
}

// 修复异常
const fixAnomaly = (row: any) => {
  ElMessageBox.confirm('使用自动修复建议修复该异常？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('修复成功')
    loadAnomalies()
  }).catch(() => {})
}

// 忽略异常
const ignoreAnomaly = (row: any) => {
  ElMessageBox.prompt('请输入忽略原因', '忽略异常', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入原因'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('已忽略')
    loadAnomalies()
  }).catch(() => {})
}

// 查看详情
const viewDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>异常 ID：</strong>${row.id}</p>
      <p><strong>异常类型：</strong>${row.anomalyType}</p>
      <p><strong>数据表：</strong>${row.tableName}</p>
      <p><strong>字段：</strong>${row.field}</p>
      <p><strong>异常值：</strong>${row.anomalyValue}</p>
      <p><strong>基线值：</strong>${row.baselineValue}</p>
      <p><strong>偏差率：</strong>${row.deviationRate}%</p>
      <p><strong>影响范围：</strong>${row.impactScope}</p>
      <p><strong>严重程度：</strong>${row.severity}</p>
      <p><strong>状态：</strong>${getStatusText(row.status)}</p>
      <p><strong>检测时间：</strong>${row.detectTime}</p>
    </div>
  `, '异常详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

onMounted(() => {
  loadStats()
  loadAnomalies()
  nextTick(() => {
    initTypeChart()
    initSeverityChart()
  })
})
</script>

<style scoped lang="scss">
.anomaly-detection-container {
  padding: 20px;
  
  .stats-cards {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      
      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 15px;
        
        .el-icon {
          font-size: 30px;
          color: white;
        }
      }
      
      .stat-content {
        flex: 1;
        
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #303133;
        }
        
        .stat-label {
          font-size: 14px;
          color: #909399;
          margin-top: 5px;
        }
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart {
      height: 300px;
      width: 100%;
    }
  }
  
  .anomaly-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .card-title {
        font-size: 16px;
        font-weight: bold;
      }
      
      .card-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
    }
    
    .anomaly-detail {
      padding: 20px;
      
      h4 {
        margin-bottom: 15px;
        color: #303133;
      }
    }
    
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
