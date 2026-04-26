<template>
  <div class="alert-actions">
    <el-card class="header-card">
      <div class="header-content">
        <div class="title-section">
          <h2>预警处理记录</h2>
        </div>
        <div class="action-section">
          <el-button type="primary" @click="exportData">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
        </div>
      </div>
    </el-card>

    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="处理类型">
          <el-select
            v-model="filterForm.actionType"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="手动处理" value="manual" />
            <el-option label="自动处理" value="auto" />
            <el-option label="忽略" value="ignore" />
            <el-option label="升级处理" value="escalate" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleFilter">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetFilter">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16" class="stats-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon manual">
              <el-icon><Edit /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">手动处理</div>
              <div class="stat-value">{{ stats.manualCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon auto">
              <el-icon><Cpu /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">自动处理</div>
              <div class="stat-value">{{ stats.autoCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon resolved">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">已解决</div>
              <div class="stat-value">{{ stats.resolvedCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon escalated">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">升级处理</div>
              <div class="stat-value">{{ stats.escalatedCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card">
      <el-table
        :data="actionList"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="alertTitle" label="预警标题" min-width="200" />
        <el-table-column prop="actionType" label="处理类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getActionTypeTag(row.actionType)" size="small">
              {{ getActionTypeText(row.actionType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target" label="处理对象" min-width="150" />
        <el-table-column prop="result" label="处理结果" min-width="200">
          <template #default="{ row }">
            <el-tag :type="getResultTag(row.result)" size="small">
              {{ getResultText(row.result) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作人" width="120" />
        <el-table-column prop="actionTime" label="处理时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.actionTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">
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
        @size-change="fetchActions"
        @current-change="fetchActions"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="detailVisible" title="处理详情" width="700px">
      <el-descriptions :column="2" border v-if="selectedAction">
        <el-descriptions-item label="预警 ID">{{ selectedAction.alertId }}</el-descriptions-item>
        <el-descriptions-item label="处理 ID">{{ selectedAction.id }}</el-descriptions-item>
        <el-descriptions-item label="预警标题" :span="2">{{ selectedAction.alertTitle }}</el-descriptions-item>
        <el-descriptions-item label="预警类型">{{ selectedAction.alertType }}</el-descriptions-item>
        <el-descriptions-item label="预警级别">
          <el-tag :type="getLevelTag(selectedAction.alertLevel)" size="small">
            {{ getLevelText(selectedAction.alertLevel) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理类型">
          <el-tag :type="getActionTypeTag(selectedAction.actionType)" size="small">
            {{ getActionTypeText(selectedAction.actionType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理对象">{{ selectedAction.target }}</el-descriptions-item>
        <el-descriptions-item label="处理结果">
          <el-tag :type="getResultTag(selectedAction.result)" size="small">
            {{ getResultText(selectedAction.result) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作人">{{ selectedAction.operatorName }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ formatTime(selectedAction.actionTime) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ selectedAction.notes || '-' }}</el-descriptions-item>
      </el-descriptions>

      <div ref="chartRef" class="chart-container" style="margin-top: 20px"></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Search, Refresh, Edit, Cpu, CircleCheck, Warning } from 'element-plus/es/components'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

interface ActionItem {
  id: number
  alertId: number
  alertTitle: string
  alertType: string
  alertLevel: string
  actionType: string
  target: string
  result: string
  operatorName: string
  actionTime: string
  notes?: string
}

interface FilterForm {
  actionType: string
  dateRange: [Date, Date] | null
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

interface Stats {
  manualCount: number
  autoCount: number
  resolvedCount: number
  escalatedCount: number
}

const loading = ref(false)
const actionList = ref<ActionItem[]>([])
const detailVisible = ref(false)
const selectedAction = ref<ActionItem | null>(null)
const chartRef = ref<HTMLElement>()
let chart: ECharts | null = null

const filterForm = reactive<FilterForm>({
  actionType: '',
  dateRange: null
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 20,
  total: 0
})

const stats = reactive<Stats>({
  manualCount: 0,
  autoCount: 0,
  resolvedCount: 0,
  escalatedCount: 0
})

const getActionTypeTag = (type: string) => {
  const tagMap: Record<string, any> = {
    manual: 'primary',
    auto: 'success',
    ignore: 'info',
    escalate: 'warning'
  }
  return tagMap[type] || 'info'
}

const getActionTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    manual: '手动处理',
    auto: '自动处理',
    ignore: '忽略',
    escalate: '升级处理'
  }
  return textMap[type] || type
}

const getResultTag = (result: string) => {
  const tagMap: Record<string, any> = {
    success: 'success',
    failed: 'danger',
    partial: 'warning',
    pending: 'info'
  }
  return tagMap[result] || 'info'
}

const getResultText = (result: string) => {
  const textMap: Record<string, string> = {
    success: '处理成功',
    failed: '处理失败',
    partial: '部分成功',
    pending: '待处理'
  }
  return textMap[result] || result
}

const getLevelTag = (level: string) => {
  const tagMap: Record<string, any> = {
    low: 'info',
    medium: 'warning',
    high: 'error',
    critical: 'danger'
  }
  return tagMap[level] || 'info'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const generateMockData = (): ActionItem[] => {
  const actionTypes = ['manual', 'auto', 'ignore', 'escalate']
  const results = ['success', 'failed', 'partial', 'pending']
  const levels = ['low', 'medium', 'high', 'critical']
  const targets = ['订单系统', '支付系统', '库存系统', '用户系统', '商家系统']
  
  return Array.from({ length: pagination.pageSize }, (_, i) => {
    const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)]
    return {
      id: (pagination.page - 1) * pagination.pageSize + i + 1,
      alertId: Math.floor(Math.random() * 1000) + 1,
      alertTitle: `预警标题${Math.floor(Math.random() * 100) + 1}`,
      alertType: 'revenue',
      alertLevel: levels[Math.floor(Math.random() * levels.length)],
      actionType: actionType,
      target: targets[Math.floor(Math.random() * targets.length)],
      result: results[Math.floor(Math.random() * results.length)],
      operatorName: actionType === 'auto' ? '系统' : `管理员${Math.floor(Math.random() * 10) + 1}`,
      actionTime: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString(),
      notes: '处理备注信息'
    }
  })
}

const fetchActions = async () => {
  loading.value = true
  try {
    const mockData = generateMockData()
    actionList.value = mockData
    pagination.total = 100
    
    stats.manualCount = Math.floor(Math.random() * 50)
    stats.autoCount = Math.floor(Math.random() * 50)
    stats.resolvedCount = Math.floor(Math.random() * 80)
    stats.escalatedCount = Math.floor(Math.random() * 20)
  } catch (error) {
    ElMessage.error('加载处理记录失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  pagination.page = 1
  fetchActions()
}

const resetFilter = () => {
  filterForm.actionType = ''
  filterForm.dateRange = null
  pagination.page = 1
  fetchActions()
}

const viewDetail = (row: ActionItem) => {
  selectedAction.value = { ...row }
  detailVisible.value = true
  
  setTimeout(() => {
    initChart()
  }, 100)
}

const initChart = () => {
  if (!chartRef.value) return
  
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  
  const option = {
    title: {
      text: '处理效果趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['成功数', '失败数'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '成功数',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 100))
      },
      {
        name: '失败数',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 20))
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart?.resize()
  })
}

const exportData = () => {
  ElMessage.success('开始导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

onMounted(() => {
  fetchActions()
})
</script>

<style scoped lang="scss">
.alert-actions {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .title-section {
        h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }
      }
    }
  }
  
  .filter-card {
    margin-bottom: 20px;
  }
  
  .stats-row {
    margin-bottom: 20px;
    
    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .stat-icon {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          color: white;
          
          &.manual {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          
          &.auto {
            background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
          }
          
          &.resolved {
            background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          }
          
          &.escalated {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          }
        }
        
        .stat-info {
          flex: 1;
          
          .stat-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 8px;
          }
          
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #333;
          }
        }
      }
    }
  }
  
  .table-card {
    .chart-container {
      height: 300px;
      width: 100%;
    }
  }
}
</style>
