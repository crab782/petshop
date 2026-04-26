<template>
  <div class="access-monitor-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalAccess }}</div>
              <div class="stat-label">总访问次数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.normalAccess }}</div>
              <div class="stat-label">正常访问</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.abnormalAccess }}</div>
              <div class="stat-label">异常访问</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><Lock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.blockedAccess }}</div>
              <div class="stat-label">已拦截访问</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 访问趋势图表 -->
    <el-card class="chart-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">访问趋势</span>
          <el-radio-group v-model="trendPeriod" size="small" @change="loadTrendData">
            <el-radio-button label="today">今日</el-radio-button>
            <el-radio-button label="week">近 7 天</el-radio-button>
            <el-radio-button label="month">近 30 天</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div ref="trendChartRef" class="trend-chart"></div>
    </el-card>

    <!-- 数据访问日志 -->
    <el-card class="log-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">数据访问日志</span>
          <div class="card-actions">
            <el-select v-model="filter.dataType" placeholder="数据分类" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="用户数据" value="user" />
              <el-option label="订单数据" value="order" />
              <el-option label="财务数据" value="finance" />
              <el-option label="商家数据" value="merchant" />
            </el-select>
            <el-select v-model="filter.accessType" placeholder="访问类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="查询" value="query" />
              <el-option label="新增" value="create" />
              <el-option label="修改" value="update" />
              <el-option label="删除" value="delete" />
              <el-option label="导出" value="export" />
            </el-select>
            <el-date-picker
              v-model="filter.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="margin-right: 10px;"
              @change="loadAccessLogs"
            />
            <el-button type="primary" @click="loadAccessLogs">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="success" @click="exportLogs">
              <el-icon><Download /></el-icon>
              导出日志
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="accessLogs"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="user" label="用户" width="120" />
        <el-table-column prop="operation" label="操作" width="100">
          <template #default="{ row }">
            <el-tag :type="getAccessType(row.accessType)">
              {{ row.accessType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="dataType" label="数据类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getDataTypeTag(row.dataType)">
              {{ row.dataType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="dataDescription" label="数据描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="time" label="访问时间" width="180" />
        <el-table-column prop="ip" label="IP 地址" width="140" />
        <el-table-column prop="location" label="访问地点" width="120" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="异常标记" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.isAbnormal" type="warning">
              <el-icon><Warning /></el-icon>
              异常
            </el-tag>
            <span v-else>-</span>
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
          @size-change="loadAccessLogs"
          @current-change="loadAccessLogs"
        />
      </div>
    </el-card>

    <!-- 异常访问检测 -->
    <el-card class="anomaly-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">异常访问检测</span>
          <el-button type="warning" size="small" @click="handleAbnormalAccess">
            <el-icon><Bell /></el-icon>
            处理异常
          </el-button>
        </div>
      </template>

      <el-table :data="abnormalAccessList" border stripe>
        <el-table-column prop="user" label="用户" width="120" />
        <el-table-column prop="anomalyType" label="异常类型" width="150">
          <template #default="{ row }">
            <el-tag :type="getAnomalyTypeTag(row.anomalyType)">
              {{ row.anomalyType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="异常描述" min-width="200" />
        <el-table-column prop="accessCount" label="访问次数" width="100" />
        <el-table-column prop="time" label="检测时间" width="180" />
        <el-table-column prop="severity" label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTag(row.severity)">
              {{ row.severity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button type="warning" link size="small" @click="handleAbnormal(row)">
              处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Document, CircleCheck, Warning, Lock, Search, Download, Bell } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'

// 统计信息
const stats = ref({
  totalAccess: 0,
  normalAccess: 0,
  abnormalAccess: 0,
  blockedAccess: 0
})

// 趋势图表周期
const trendPeriod = ref('week')
const trendChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null

// 筛选条件
const filter = reactive({
  dataType: '',
  accessType: '',
  dateRange: [] as Date[]
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 访问日志
const accessLogs = ref([])
const abnormalAccessList = ref([])
const loading = ref(false)

// 获取访问类型标签颜色
const getAccessType = (type: string) => {
  const typeMap: Record<string, string> = {
    query: 'info',
    create: 'success',
    update: 'warning',
    delete: 'danger',
    export: 'warning'
  }
  return typeMap[type] || 'info'
}

// 获取数据类型标签颜色
const getDataTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    user: '',
    order: 'success',
    finance: 'warning',
    merchant: 'danger'
  }
  return typeMap[type] || 'info'
}

// 获取异常类型标签颜色
const getAnomalyTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    '高频访问': 'warning',
    '非工作时间访问': 'danger',
    '敏感数据访问': 'danger',
    '批量导出': 'warning'
  }
  return typeMap[type] || 'info'
}

// 获取严重程度标签颜色
const getSeverityTag = (severity: string) => {
  const severityMap: Record<string, string> = {
    '低': 'info',
    '中': 'warning',
    '高': 'danger',
    '严重': 'danger'
  }
  return severityMap[severity] || 'info'
}

// 加载统计数据
const loadStats = async () => {
  try {
    // TODO: 调用 API
    stats.value = {
      totalAccess: 15680,
      normalAccess: 14890,
      abnormalAccess: 680,
      blockedAccess: 110
    }
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 初始化趋势图表
const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['正常访问', '异常访问', '已拦截']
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
      data: []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '正常访问',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#67C23A' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.01)' }
          ])
        }
      },
      {
        name: '异常访问',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#E6A23C' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.01)' }
          ])
        }
      },
      {
        name: '已拦截',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#F56C6C' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 108, 108, 0.3)' },
            { offset: 1, color: 'rgba(245, 108, 108, 0.01)' }
          ])
        }
      }
    ]
  }
  
  trendChart.setOption(option)
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
  })
}

// 加载趋势数据
const loadTrendData = async () => {
  try {
    // TODO: 调用 API
    const mockData = {
      today: {
        categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
        normal: [120, 80, 450, 680, 520, 380],
        abnormal: [5, 2, 15, 25, 18, 12],
        blocked: [2, 1, 5, 8, 6, 4]
      },
      week: {
        categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        normal: [2200, 2350, 2280, 2400, 2100, 1800, 1950],
        abnormal: [85, 92, 78, 105, 95, 68, 72],
        blocked: [15, 18, 12, 22, 19, 10, 14]
      },
      month: {
        categories: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
        normal: Array.from({ length: 30 }, () => Math.floor(Math.random() * 1000) + 1500),
        abnormal: Array.from({ length: 30 }, () => Math.floor(Math.random() * 50) + 50),
        blocked: Array.from({ length: 30 }, () => Math.floor(Math.random() * 20) + 5)
      }
    }
    
    const data = mockData[trendPeriod.value as keyof typeof mockData]
    
    trendChart?.setOption({
      xAxis: { data: data.categories },
      series: [
        { data: data.normal },
        { data: data.abnormal },
        { data: data.blocked }
      ]
    })
  } catch (error) {
    ElMessage.error('加载趋势数据失败')
  }
}

// 加载访问日志
const loadAccessLogs = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    accessLogs.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      user: `用户${Math.floor(Math.random() * 1000)}`,
      operation: '数据查询',
      accessType: ['query', 'create', 'update', 'delete', 'export'][Math.floor(Math.random() * 5)],
      dataType: ['user', 'order', 'finance', 'merchant'][Math.floor(Math.random() * 4)],
      dataDescription: `访问${['用户信息', '订单数据', '财务报表', '商家资料'][Math.floor(Math.random() * 4)]}`,
      time: new Date().toLocaleString(),
      ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      location: ['北京', '上海', '广州', '深圳', '杭州'][Math.floor(Math.random() * 5)],
      status: Math.random() > 0.1 ? 'success' : 'failed',
      isAbnormal: Math.random() < 0.05
    }))
    pagination.total = 1000
  } catch (error) {
    ElMessage.error('加载访问日志失败')
  } finally {
    loading.value = false
  }
}

// 导出日志
const exportLogs = async () => {
  try {
    // TODO: 调用 API
    ElMessage.success('导出成功，文件已下载')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

// 处理异常访问
const handleAbnormalAccess = async () => {
  ElMessageBox.confirm('是否批量处理所有异常访问记录？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('处理成功')
  }).catch(() => {})
}

// 查看详情
const viewDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>用户：</strong>${row.user}</p>
      <p><strong>异常类型：</strong>${row.anomalyType}</p>
      <p><strong>异常描述：</strong>${row.description}</p>
      <p><strong>访问次数：</strong>${row.accessCount}</p>
      <p><strong>检测时间：</strong>${row.time}</p>
      <p><strong>严重程度：</strong>${row.severity}</p>
      <p><strong>IP 地址：</strong>${row.ip || '192.168.1.100'}</p>
      <p><strong>访问地点：</strong>${row.location || '未知'}</p>
    </div>
  `, '异常访问详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 处理异常
const handleAbnormal = (row: any) => {
  ElMessageBox.prompt('请输入处理意见', '处理异常访问', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入处理意见'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('处理成功')
  }).catch(() => {})
}

onMounted(() => {
  loadStats()
  loadAccessLogs()
  nextTick(() => {
    initTrendChart()
    loadTrendData()
  })
})
</script>

<style scoped lang="scss">
.access-monitor-container {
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
  
  .chart-card,
  .log-card,
  .anomaly-card {
    margin-bottom: 20px;
    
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
    
    .trend-chart {
      height: 350px;
      width: 100%;
    }
    
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
