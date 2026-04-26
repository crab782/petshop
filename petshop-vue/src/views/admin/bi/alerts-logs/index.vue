<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Refresh, Document } from '@element-plus/icons-vue'
import type { AlertHistory } from '@/api/bi/alerts'
import { getAlertHistory, getAlertStatistics, exportAlerts } from '@/api/bi/alerts'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const historyList = ref<AlertHistory[]>([])
const detailVisible = ref(false)
const currentAlert = ref<Partial<AlertHistory>>({})

const searchForm = reactive({
  alertId: '',
  level: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const statistics = ref({
  totalAlerts: 0,
  activeAlerts: 0,
  acknowledgedAlerts: 0,
  resolvedAlerts: 0,
  avgAcknowledgementTime: 0,
  avgResolutionTime: 0,
  byLevel: [] as any[],
  byType: [] as any[],
  byCategory: [] as any[],
  byStatus: [] as any[],
  byDay: [] as any[],
  topAlerts: [] as any[]
})

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const loadHistory = async () => {
  loading.value = true
  try {
    // 这里应该调用获取告警历史的 API
    // 暂时使用告警列表 API 替代
    const res = await getAlertStatistics({
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    })
    statistics.value = res
    
    // 模拟告警历史数据
    historyList.value = []
    pagination.total = 0
    
    renderChart()
  } catch (error) {
    ElMessage.error('加载告警历史失败')
  } finally {
    loading.value = false
  }
}

const renderChart = () => {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '告警趋势统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['触发', '确认', '解决'],
      top: '30px'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: statistics.value.byDay?.map(item => item.date) || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '触发',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.triggered) || [],
        itemStyle: {
          color: '#F56C6C'
        }
      },
      {
        name: '确认',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.acknowledged) || [],
        itemStyle: {
          color: '#E6A23C'
        }
      },
      {
        name: '解决',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.resolved) || [],
        itemStyle: {
          color: '#67C23A'
        }
      }
    ]
  }

  chartInstance.setOption(option)
}

const handleExport = async () => {
  try {
    const res = await exportAlerts({
      level: searchForm.level || undefined,
      status: searchForm.status || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      format: 'excel'
    })
    
    if (res.downloadUrl) {
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      link.click()
      ElMessage.success('导出成功')
    }
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleViewDetail = (row: AlertHistory) => {
  currentAlert.value = row
  detailVisible.value = true
}

const getLevelTagType = (level: string) => {
  const types: Record<string, any> = {
    critical: 'danger',
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[level] || 'info'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    critical: '严重',
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[level] || level
}

const getActionTagType = (action: string) => {
  const types: Record<string, any> = {
    triggered: 'danger',
    acknowledged: 'warning',
    resolved: 'success',
    suppressed: 'info',
    escalated: 'danger'
  }
  return types[action] || 'info'
}

const getActionText = (action: string) => {
  const texts: Record<string, string> = {
    triggered: '触发',
    acknowledged: '确认',
    resolved: '解决',
    suppressed: '抑制',
    escalated: '升级'
  }
  return texts[action] || action
}

const handleReset = () => {
  Object.assign(searchForm, {
    alertId: '',
    level: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  loadHistory()
}

onMounted(() => {
  loadHistory()
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})
</script>

<template>
  <div class="bi-alerts-logs">
    <h2 class="page-title">告警日志</h2>

    <el-card shadow="hover" class="mb-4">
      <el-row :gutter="16">
        <el-col :span="4">
          <el-statistic title="总告警数" :value="statistics.totalAlerts" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="活跃告警" :value="statistics.activeAlerts" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已确认" :value="statistics.acknowledgedAlerts" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已解决" :value="statistics.resolvedAlerts" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="平均确认时间 (分钟)" :value="statistics.avgAcknowledgementTime" :precision="2" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="平均解决时间 (分钟)" :value="statistics.avgResolutionTime" :precision="2" />
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="mb-4">
      <div ref="chartRef" style="height: 400px; width: 100%"></div>
    </el-card>

    <el-card shadow="hover">
      <div class="toolbar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="告警 ID">
            <el-input v-model="searchForm.alertId" placeholder="请输入告警 ID" clearable />
          </el-form-item>
          <el-form-item label="级别">
            <el-select v-model="searchForm.level" placeholder="请选择" clearable>
              <el-option label="严重" value="critical" />
              <el-option label="高" value="high" />
              <el-option label="中" value="medium" />
              <el-option label="低" value="low" />
            </el-select>
          </el-form-item>
          <el-form-item label="处理状态">
            <el-select v-model="searchForm.status" placeholder="请选择" clearable>
              <el-option label="未处理" value="unhandled" />
              <el-option label="已处理" value="handled" />
              <el-option label="已忽略" value="ignored" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.startDate"
              type="date"
              placeholder="开始日期"
              value-format="YYYY-MM-DD"
              style="width: 180px"
            />
            <span class="mx-2">至</span>
            <el-date-picker
              v-model="searchForm.endDate"
              type="date"
              placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadHistory">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="actions">
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
          <el-button @click="loadHistory">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="historyList" v-loading="loading" style="width: 100%; margin-top: 16px">
        <el-table-column prop="id" label="日志 ID" width="80" />
        <el-table-column prop="alertTitle" label="告警标题" />
        <el-table-column prop="level" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作" width="100">
          <template #default="{ row }">
            <el-tag :type="getActionTagType(row.action)">
              {{ getActionText(row.action) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="performedByName" label="操作人" />
        <el-table-column prop="notes" label="备注" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="操作时间" width="180" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">
              <el-icon><Document /></el-icon>
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadHistory"
        @current-change="loadHistory"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="detailVisible" title="告警日志详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日志 ID">{{ currentAlert.id }}</el-descriptions-item>
        <el-descriptions-item label="告警 ID">{{ currentAlert.alertId }}</el-descriptions-item>
        <el-descriptions-item label="告警标题">{{ currentAlert.alertTitle }}</el-descriptions-item>
        <el-descriptions-item label="告警类型">{{ currentAlert.alertType }}</el-descriptions-item>
        <el-descriptions-item label="级别">
          <el-tag :type="getLevelTagType(currentAlert.level || '')">
            {{ getLevelText(currentAlert.level || '') }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作">
          <el-tag :type="getActionTagType(currentAlert.action || '')">
            {{ getActionText(currentAlert.action || '') }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentAlert.performedByName }}</el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ currentAlert.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentAlert.notes }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.bi-alerts-logs {
  padding: 0;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #333;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 16px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.actions {
  display: flex;
  gap: 12px;
}

.mb-4 {
  margin-bottom: 16px;
}

.mx-2 {
  margin: 0 8px;
}
</style>
