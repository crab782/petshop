<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Document, Refresh } from '@element-plus/icons-vue'
import type { CollectionRecord } from '@/api/bi/collection'
import { getCollectionRecords, getCollectionStatistics, exportCollectionRecords } from '@/api/bi/collection'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const recordList = ref<CollectionRecord[]>([])
const detailVisible = ref(false)
const currentRecord = ref<Partial<CollectionRecord>>({})

const searchForm = reactive({
  taskId: '',
  dataSourceId: '',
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
  totalTasks: 0,
  completedTasks: 0,
  failedTasks: 0,
  totalRecordsCollected: 0,
  avgDuration: 0,
  successRate: 0,
  byDataSource: [] as any[],
  byDay: [] as any[]
})

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const loadRecords = async () => {
  loading.value = true
  try {
    const res = await getCollectionRecords({
      taskId: searchForm.taskId ? Number(searchForm.taskId) : undefined,
      dataSourceId: searchForm.dataSourceId ? Number(searchForm.dataSourceId) : undefined,
      status: searchForm.status as any || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    recordList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载采集记录失败')
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getCollectionStatistics({
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    })
    statistics.value = res
    renderChart()
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

const renderChart = () => {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '采集趋势统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['采集任务数', '采集记录数', '成功率 (%)'],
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
    yAxis: [
      {
        type: 'value',
        name: '数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '成功率 (%)',
        position: 'right',
        max: 100
      }
    ],
    series: [
      {
        name: '采集任务数',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.tasksCount) || [],
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '采集记录数',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.recordsCollected) || [],
        itemStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '成功率 (%)',
        type: 'line',
        yAxisIndex: 1,
        data: statistics.value.byDay?.map(item => item.successRate) || [],
        itemStyle: {
          color: '#E6A23C'
        },
        smooth: true
      }
    ]
  }

  chartInstance.setOption(option)
}

const handleExport = async () => {
  try {
    const res = await exportCollectionRecords({
      taskId: searchForm.taskId ? Number(searchForm.taskId) : undefined,
      dataSourceId: searchForm.dataSourceId ? Number(searchForm.dataSourceId) : undefined,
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

const handleViewDetail = (row: CollectionRecord) => {
  currentRecord.value = row
  detailVisible.value = true
}

const getStatusTagType = (status: string) => {
  const types: Record<string, any> = {
    success: 'success',
    partial: 'warning',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    success: '成功',
    partial: '部分成功',
    failed: '失败'
  }
  return texts[status] || status
}

const handleReset = () => {
  Object.assign(searchForm, {
    taskId: '',
    dataSourceId: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  loadRecords()
  loadStatistics()
}

onMounted(() => {
  loadRecords()
  loadStatistics()
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})
</script>

<template>
  <div class="bi-collection-logs">
    <h2 class="page-title">采集日志</h2>

    <el-card shadow="hover" class="mb-4">
      <el-row :gutter="16">
        <el-col :span="4">
          <el-statistic title="总任务数" :value="statistics.totalTasks" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="完成任务数" :value="statistics.completedTasks" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="失败任务数" :value="statistics.failedTasks" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="总采集记录数" :value="statistics.totalRecordsCollected" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="平均耗时 (秒)" :value="statistics.avgDuration" :precision="2" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="成功率" :value="statistics.successRate" :precision="2" suffix="%" />
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="mb-4">
      <div ref="chartRef" style="height: 400px; width: 100%"></div>
    </el-card>

    <el-card shadow="hover">
      <div class="toolbar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="任务 ID">
            <el-input v-model="searchForm.taskId" placeholder="请输入任务 ID" clearable />
          </el-form-item>
          <el-form-item label="数据源 ID">
            <el-input v-model="searchForm.dataSourceId" placeholder="请输入数据源 ID" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择" clearable>
              <el-option label="成功" value="success" />
              <el-option label="部分成功" value="partial" />
              <el-option label="失败" value="failed" />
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
            <el-button type="primary" @click="loadRecords">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="actions">
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
          <el-button @click="loadRecords">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="recordList" v-loading="loading" style="width: 100%; margin-top: 16px">
        <el-table-column prop="id" label="记录 ID" width="80" />
        <el-table-column prop="taskName" label="任务名称" />
        <el-table-column prop="dataSourceName" label="数据源" />
        <el-table-column prop="recordsCollected" label="采集记录数" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" />
        <el-table-column prop="endTime" label="结束时间" />
        <el-table-column prop="duration" label="耗时 (秒)" />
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
        @size-change="loadRecords"
        @current-change="loadRecords"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="detailVisible" title="采集记录详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录 ID">{{ currentRecord.id }}</el-descriptions-item>
        <el-descriptions-item label="任务 ID">{{ currentRecord.taskId }}</el-descriptions-item>
        <el-descriptions-item label="任务名称">{{ currentRecord.taskName }}</el-descriptions-item>
        <el-descriptions-item label="数据源">{{ currentRecord.dataSourceName }}</el-descriptions-item>
        <el-descriptions-item label="采集记录数">{{ currentRecord.recordsCollected }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentRecord.status || '')">
            {{ getStatusText(currentRecord.status || '') }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ currentRecord.startTime }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ currentRecord.endTime }}</el-descriptions-item>
        <el-descriptions-item label="耗时 (秒)">{{ currentRecord.duration }}</el-descriptions-item>
        <el-descriptions-item label="错误信息" :span="2" v-if="currentRecord.errorMessage">
          {{ currentRecord.errorMessage }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.bi-collection-logs {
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
