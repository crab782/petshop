<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getQualityMonitors,
  getQualityStatistics,
  getQualityAlerts,
  type QualityMonitor
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  Refresh,
  Download,
  TrendCharts,
  Warning,
  Star,
  Calendar,
  Timer
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const monitorList = ref<QualityMonitor[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const merchantFilter = ref('')
const dateRange = ref<[Date, Date] | null>(null)

const statistics = ref({
  avgRating: 0,
  totalOrders: 0,
  completionRate: 0,
  complaintCount: 0,
  responseTimeAvg: 0
})

const alerts = ref<QualityMonitor[]>([])
const chartRef = ref<HTMLElement | null>(null)
let qualityChart: echarts.ECharts | null = null

const handleSearch = () => {
  loadQualityMonitors()
}

const handleReset = () => {
  searchQuery.value = ''
  merchantFilter.value = ''
  dateRange.value = null
  loadQualityMonitors()
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
  // TODO: 实现导出功能
}

const initChart = () => {
  if (!chartRef.value) return

  qualityChart = echarts.init(chartRef.value)

  const option: EChartsOption = {
    title: {
      text: '服务质量趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['平均评分', '完成率', '投诉数'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: [
      {
        type: 'value',
        name: '评分',
        min: 0,
        max: 5,
        position: 'left'
      },
      {
        type: 'value',
        name: '完成率 (%)',
        min: 0,
        max: 100,
        position: 'right'
      }
    ],
    series: [
      {
        name: '平均评分',
        type: 'line',
        smooth: true,
        data: [4.2, 4.5, 4.3, 4.6, 4.4, 4.7, 4.5],
        itemStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '完成率',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: [92, 95, 93, 96, 94, 97, 95],
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '投诉数',
        type: 'line',
        smooth: true,
        data: [2, 1, 3, 1, 2, 0, 1],
        itemStyle: {
          color: '#F56C6C'
        }
      }
    ]
  }

  qualityChart.setOption(option)

  window.addEventListener('resize', () => {
    qualityChart?.resize()
  })
}

const loadQualityMonitors = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (merchantFilter.value) {
      params.merchantId = merchantFilter.value
    }

    if (dateRange.value) {
      params.startDate = dateRange.value[0].toISOString()
      params.endDate = dateRange.value[1].toISOString()
    }

    const res = await getQualityMonitors(params)
    if (res.code === 200 && res.data) {
      monitorList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
    loadAlerts()
  } catch (error) {
    ElMessage.error('加载质量监控数据失败')
    console.error('Error loading quality monitors:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const params: any = {}
    if (merchantFilter.value) {
      params.merchantId = merchantFilter.value
    }
    if (dateRange.value) {
      params.startDate = dateRange.value[0].toISOString()
      params.endDate = dateRange.value[1].toISOString()
    }

    const res = await getQualityStatistics(params)
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const loadAlerts = async () => {
  try {
    const res = await getQualityAlerts({
      page: 1,
      pageSize: 5
    })
    if (res.code === 200 && res.data) {
      alerts.value = res.data
    }
  } catch (error) {
    console.error('Error loading alerts:', error)
  }
}

const getRatingStars = (rating: number) => {
  return Math.round(rating)
}

const getCompletionRateColor = (rate: number) => {
  if (rate >= 95) return '#67C23A'
  if (rate >= 85) return '#E6A23C'
  return '#F56C6C'
}

const getRatingColor = (rating: number) => {
  if (rating >= 4.5) return '#67C23A'
  if (rating >= 3.5) return '#E6A23C'
  return '#F56C6C'
}

onMounted(() => {
  loadQualityMonitors()
  initChart()
})

onBeforeUnmount(() => {
  qualityChart?.dispose()
})
</script>

<template>
  <div class="quality-monitor">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>服务质量监控</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <el-icon :size="30"><Star /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">平均评分</div>
            <div class="stat-value">{{ statistics.avgRating.toFixed(2) }}</div>
            <div class="stat-detail">
              <el-rate
                v-model="statistics.avgRating"
                disabled
                :size="12"
                style="margin-top: 5px"
              />
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon :size="30"><Calendar /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">总订单数</div>
            <div class="stat-value">{{ statistics.totalOrders }}</div>
            <div class="stat-detail">统计周期内</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <el-icon :size="30"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">完成率</div>
            <div class="stat-value" :style="{ color: getCompletionRateColor(statistics.completionRate) }">
              {{ statistics.completionRate }}%
            </div>
            <el-progress
              :percentage="statistics.completionRate"
              :color="getCompletionRateColor(statistics.completionRate)"
              :stroke-width="6"
              style="margin-top: 8px"
            />
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card warning-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <el-icon :size="30"><Warning /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">投诉数量</div>
            <div class="stat-value">{{ statistics.complaintCount }}</div>
            <div class="stat-detail">
              <span v-if="statistics.complaintCount > 0" style="color: #F56C6C">
                需要关注
              </span>
              <span v-else style="color: #67C23A">
                无投诉
              </span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>质量趋势图</span>
            </div>
          </template>
          <div ref="chartRef" class="quality-chart" style="height: 400px;"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><Warning /></el-icon>
              <span>异常预警</span>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="alert in alerts"
              :key="alert.id"
              :timestamp="alert.monitorDate"
              placement="top"
              type="danger"
            >
              <el-card shadow="hover">
                <h4>{{ alert.merchantName }}</h4>
                <p>评分：{{ alert.avgRating }}</p>
                <p>投诉：{{ alert.complaintCount }} 起</p>
                <p>完成率：{{ alert.completionRate }}%</p>
              </el-card>
            </el-timeline-item>
            <el-timeline-item
              v-if="alerts.length === 0"
              type="success"
              timestamp="当前"
            >
              <el-result icon="success" title="无异常" sub-title="所有商家服务质量正常" />
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="商家筛选">
          <el-select
            v-model="merchantFilter"
            placeholder="全部商家"
            clearable
            filterable
            style="width: 200px"
          >
            <el-option label="商家 A" value="1" />
            <el-option label="商家 B" value="2" />
            <el-option label="商家 C" value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon> 导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <el-icon><Timer /></el-icon>
          <span>实时监控数据</span>
          <el-tag type="success" effect="plain" style="margin-left: auto">
            <el-icon class="is-loading"><Refresh /></el-icon>
            实时更新
          </el-tag>
        </div>
      </template>

      <el-table
        :data="monitorList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="监控 ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="serviceName" label="服务名称" min-width="150" />
        
        <el-table-column label="平均评分" width="150">
          <template #default="{ row }">
            <div class="rating-cell">
              <span :style="{ color: getRatingColor(row.avgRating || 0), fontWeight: 'bold' }">
                {{ row.avgRating }}
              </span>
              <el-rate
                v-model="row.avgRating"
                disabled
                :size="14"
                style="margin-left: 8px"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="totalOrders" label="订单总数" width="100" />
        
        <el-table-column label="完成率" width="120">
          <template #default="{ row }">
            <el-tag
              :color="getCompletionRateColor(row.completionRate || 0)"
              effect="dark"
              size="small"
            >
              {{ row.completionRate }}%
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="complaintCount" label="投诉数" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.complaintCount > 0 ? 'danger' : 'success'"
              size="small"
            >
              {{ row.complaintCount }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="responseTimeAvg" label="平均响应 (分钟)" width="120" />
        <el-table-column prop="monitorDate" label="监控日期" width="120" />
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="setPage"
          @size-change="setPageSize"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.quality-monitor {
  padding: 20px;

  .el-breadcrumb {
    margin-bottom: 20px;
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      border-radius: 8px;

      .stat-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        margin-right: 15px;
        color: white;
      }

      .stat-content {
        flex: 1;

        .stat-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 5px;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;
        }

        .stat-detail {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .warning-card .stat-value {
      color: #F56C6C;
    }
  }

  .chart-row {
    margin-bottom: 20px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: bold;
      font-size: 16px;
    }

    .quality-chart {
      width: 100%;
    }
  }

  .search-card {
    margin-top: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    margin-top: 20px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: bold;
      font-size: 16px;
    }

    .rating-cell {
      display: flex;
      align-items: center;
    }

    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
