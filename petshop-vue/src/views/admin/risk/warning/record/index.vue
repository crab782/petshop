<template>
  <div class="warning-record-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="预警总数" :value="stats.totalRecords">
            <template #prefix>
              <el-icon color="#409EFF"><Bell /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="待处理" :value="stats.pendingRecords">
            <template #prefix>
              <el-icon color="#E6A23C"><Clock /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="已解决" :value="stats.resolvedRecords">
            <template #prefix>
              <el-icon color="#67C23A"><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="处理率" :value="stats.resolveRate" :precision="2" suffix="%">
            <template #prefix>
              <el-icon color="#909399"><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 顶部操作栏 -->
    <el-card class="toolbar-card">
      <el-form :inline="true" :model="queryForm" class="toolbar-form">
        <el-form-item label="预警名称">
          <el-input
            v-model="queryForm.keyword"
            placeholder="请输入预警名称"
            clearable
            style="width: 200px"
            @clear="handleSearch"
          />
        </el-form-item>
        <el-form-item label="预警类型">
          <el-select v-model="queryForm.warningType" placeholder="全部" clearable style="width: 150px" @change="handleSearch">
            <el-option label="交易预警" value="transaction" />
            <el-option label="内容预警" value="content" />
            <el-option label="资质预警" value="qualification" />
            <el-option label="数据预警" value="data" />
            <el-option label="安全预警" value="security" />
            <el-option label="用户预警" value="user" />
            <el-option label="商家预警" value="merchant" />
            <el-option label="系统预警" value="system" />
          </el-select>
        </el-form-item>
        <el-form-item label="预警级别">
          <el-select v-model="queryForm.warningLevel" placeholder="全部" clearable style="width: 120px" @change="handleSearch">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="严重" value="critical" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="全部" clearable style="width: 120px" @change="handleSearch">
            <el-option label="待处理" value="pending" />
            <el-option label="已通知" value="notified" />
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已忽略" value="ignored" />
          </el-select>
        </el-form-item>
        <el-form-item label="触发时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
            @change="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="toolbar-buttons">
        <el-button @click="handleBatchHandle" :disabled="selectedRows.length === 0">
          <el-icon><Check /></el-icon>
          批量处理
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出记录
        </el-button>
      </div>
    </el-card>

    <!-- 预警记录列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="warningConfigName" label="预警名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="warningType" label="预警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getWarningTypeTag(row.warningType)">
              {{ getWarningTypeText(row.warningType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningLevel" label="预警级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getWarningLevelTag(row.warningLevel)" effect="dark">
              {{ getWarningLevelText(row.warningLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="triggerValue" label="触发值" width="100" align="center">
          <template #default="{ row }">
            {{ row.triggerValue }}
          </template>
        </el-table-column>
        <el-table-column prop="threshold" label="阈值" width="100" align="center">
          <template #default="{ row }">
            {{ row.threshold }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="processorName" label="处理人" width="120" />
        <el-table-column prop="createTime" label="触发时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">详情</el-button>
            <el-button type="success" link @click="handleProcess(row)">处理</el-button>
            <el-button type="warning" link @click="handleIgnore(row)">忽略</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 统计图表 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>预警趋势</span>
          </template>
          <div ref="trendChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>预警级别分布</span>
          </template>
          <div ref="levelChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>预警类型分布</span>
          </template>
          <div ref="typeChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>响应时间统计</span>
          </template>
          <div ref="responseTimeChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 预警详情弹窗 -->
    <el-dialog v-model="detailDialogVisible" title="预警详情" width="800px">
      <el-descriptions v-if="currentRecord" :column="2" border>
        <el-descriptions-item label="预警名称">{{ currentRecord.warningConfigName }}</el-descriptions-item>
        <el-descriptions-item label="预警类型">
          <el-tag :type="getWarningTypeTag(currentRecord.warningType)">
            {{ getWarningTypeText(currentRecord.warningType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="预警级别">
          <el-tag :type="getWarningLevelTag(currentRecord.warningLevel)" effect="dark">
            {{ getWarningLevelText(currentRecord.warningLevel) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentRecord.status)">
            {{ getStatusText(currentRecord.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="触发值">{{ currentRecord.triggerValue }}</el-descriptions-item>
        <el-descriptions-item label="阈值">{{ currentRecord.threshold }}</el-descriptions-item>
        <el-descriptions-item label="触发时间" :span="2">{{ currentRecord.createTime }}</el-descriptions-item>
        <el-descriptions-item label="通知时间" :span="2">{{ currentRecord.notifyTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理人" :span="2">{{ currentRecord.processorName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理结果" :span="2">
          {{ currentRecord.processResult || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="触发数据" :span="2">
          <el-input
            :model-value="formatTriggerData(currentRecord.triggerData)"
            type="textarea"
            :rows="6"
            readonly
          />
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 处理弹窗 -->
    <el-dialog v-model="processDialogVisible" title="处理预警" width="600px">
      <el-form :model="processForm" label-width="100px">
        <el-form-item label="预警名称">
          <el-input :model-value="currentRecord?.warningConfigName" disabled />
        </el-form-item>
        <el-form-item label="处理结果" required>
          <el-input
            v-model="processForm.processResult"
            type="textarea"
            :rows="6"
            placeholder="请输入处理结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="processLoading" @click="handleSubmitProcess">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Bell, Clock, CircleCheck, TrendCharts, Check, Download } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getWarningRecordList,
  handleWarningRecord,
  batchHandleWarningRecords,
  exportWarningRecords,
  getWarningRecordStatistics,
  type WarningRecord
} from '@/api/risk/warning-management'

// 查询表单
const queryForm = reactive({
  keyword: '',
  warningType: '',
  warningLevel: '',
  status: ''
})

// 日期范围
const dateRange = ref<[string, string]>()

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<WarningRecord[]>([])
const loading = ref(false)
const selectedRows = ref<WarningRecord[]>([])

// 统计数据
const stats = reactive({
  totalRecords: 0,
  pendingRecords: 0,
  resolvedRecords: 0,
  resolveRate: 0
})

// 详情弹窗
const detailDialogVisible = ref(false)
const currentRecord = ref<WarningRecord | null>(null)

// 处理弹窗
const processDialogVisible = ref(false)
const processLoading = ref(false)
const processForm = reactive({
  processResult: ''
})

// 图表实例
let trendChart: ECharts | null = null
let levelChart: ECharts | null = null
let typeChart: ECharts | null = null
let responseTimeChart: ECharts | null = null

const trendChartRef = ref<HTMLElement>()
const levelChartRef = ref<HTMLElement>()
const typeChartRef = ref<HTMLElement>()
const responseTimeChartRef = ref<HTMLElement>()

// 获取预警类型标签
const getWarningTypeTag = (type: string) => {
  const tagMap: Record<string, any> = {
    transaction: 'primary',
    content: 'success',
    qualification: 'warning',
    data: 'info',
    security: 'danger',
    user: '',
    merchant: '',
    system: 'danger'
  }
  return tagMap[type] || ''
}

// 获取预警类型文本
const getWarningTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    transaction: '交易预警',
    content: '内容预警',
    qualification: '资质预警',
    data: '数据预警',
    security: '安全预警',
    user: '用户预警',
    merchant: '商家预警',
    system: '系统预警'
  }
  return textMap[type] || type
}

// 获取预警级别标签
const getWarningLevelTag = (level: string) => {
  const tagMap: Record<string, any> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return tagMap[level] || ''
}

// 获取预警级别文本
const getWarningLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

// 获取状态标签
const getStatusTag = (status: string) => {
  const tagMap: Record<string, any> = {
    pending: 'warning',
    notified: 'info',
    processing: 'primary',
    resolved: 'success',
    ignored: 'info'
  }
  return tagMap[status] || ''
}

// 获取状态文本
const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待处理',
    notified: '已通知',
    processing: '处理中',
    resolved: '已解决',
    ignored: '已忽略'
  }
  return textMap[status] || status
}

// 格式化触发数据
const formatTriggerData = (data: string) => {
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      warningType: queryForm.warningType,
      warningLevel: queryForm.warningLevel,
      status: queryForm.status,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    }
    const res = await getWarningRecordList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
    
    // 获取统计数据
    fetchStatistics()
  } catch (error) {
    ElMessage.error('获取记录列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const res = await getWarningRecordStatistics({
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    })
    const statsData = res as any
    stats.totalRecords = statsData.totalRecords
    stats.pendingRecords = statsData.pendingRecords
    stats.resolvedRecords = statsData.resolvedRecords
    stats.resolveRate = statsData.totalRecords > 0 
      ? (statsData.resolvedRecords / statsData.totalRecords * 100) 
      : 0
    
    // 更新图表
    updateCharts(statsData)
  } catch (error) {
    console.error('获取统计数据失败', error)
  }
}

// 更新图表
const updateCharts = (statsData: any) => {
  // 预警趋势图
  if (trendChartRef.value) {
    if (!trendChart) {
      trendChart = echarts.init(trendChartRef.value)
    }
    trendChart.setOption({
      tooltip: {
        trigger: 'axis'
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
        data: statsData.trendData?.map((item: any) => item.date) || []
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '预警数量',
          type: 'line',
          smooth: true,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
            ])
          },
          itemStyle: {
            color: '#409EFF'
          },
          data: statsData.trendData?.map((item: any) => item.count) || []
        }
      ]
    })
  }

  // 预警级别分布饼图
  if (levelChartRef.value) {
    if (!levelChart) {
      levelChart = echarts.init(levelChartRef.value)
    }
    levelChart.setOption({
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '预警级别',
          type: 'pie',
          radius: '50%',
          data: [
            { value: statsData.warningLevelDistribution?.low || 0, name: '低' },
            { value: statsData.warningLevelDistribution?.medium || 0, name: '中' },
            { value: statsData.warningLevelDistribution?.high || 0, name: '高' },
            { value: statsData.warningLevelDistribution?.critical || 0, name: '严重' }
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
    })
  }

  // 预警类型分布饼图
  if (typeChartRef.value) {
    if (!typeChart) {
      typeChart = echarts.init(typeChartRef.value)
    }
    typeChart.setOption({
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '预警类型',
          type: 'pie',
          radius: '50%',
          data: [
            { value: statsData.warningTypeDistribution?.transaction || 0, name: '交易预警' },
            { value: statsData.warningTypeDistribution?.content || 0, name: '内容预警' },
            { value: statsData.warningTypeDistribution?.qualification || 0, name: '资质预警' },
            { value: statsData.warningTypeDistribution?.data || 0, name: '数据预警' },
            { value: statsData.warningTypeDistribution?.security || 0, name: '安全预警' },
            { value: statsData.warningTypeDistribution?.user || 0, name: '用户预警' },
            { value: statsData.warningTypeDistribution?.merchant || 0, name: '商家预警' },
            { value: statsData.warningTypeDistribution?.system || 0, name: '系统预警' }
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
    })
  }

  // 响应时间统计
  if (responseTimeChartRef.value) {
    if (!responseTimeChart) {
      responseTimeChart = echarts.init(responseTimeChartRef.value)
    }
    responseTimeChart.setOption({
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
        data: ['0-5 分钟', '5-15 分钟', '15-30 分钟', '30-60 分钟', '1-2 小时', '2 小时以上']
      },
      yAxis: {
        type: 'value',
        name: '数量'
      },
      series: [
        {
          name: '响应时间分布',
          type: 'bar',
          barWidth: '40%',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          },
          data: [35, 28, 20, 12, 8, 5]
        }
      ]
    })
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  queryForm.keyword = ''
  queryForm.warningType = ''
  queryForm.warningLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

// 选择变化
const handleSelectionChange = (selection: WarningRecord[]) => {
  selectedRows.value = selection
}

// 查看详情
const handleViewDetail = (row: WarningRecord) => {
  currentRecord.value = row
  detailDialogVisible.value = true
}

// 处理预警
const handleProcess = (row: WarningRecord) => {
  currentRecord.value = row
  processForm.processResult = ''
  processDialogVisible.value = true
}

// 提交处理
const handleSubmitProcess = async () => {
  if (!currentRecord.value) return
  
  if (!processForm.processResult.trim()) {
    ElMessage.warning('请输入处理结果')
    return
  }
  
  processLoading.value = true
  try {
    await handleWarningRecord(currentRecord.value.id, {
      status: 'resolved',
      processResult: processForm.processResult
    })
    ElMessage.success('处理成功')
    processDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('处理失败')
  } finally {
    processLoading.value = false
  }
}

// 忽略预警
const handleIgnore = (row: WarningRecord) => {
  ElMessageBox.confirm('确定要忽略该预警吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await handleWarningRecord(row.id, {
        status: 'ignored',
        processResult: '忽略预警'
      })
      ElMessage.success('已忽略')
      fetchData()
    } catch (error) {
      ElMessage.error('操作失败')
    }
  })
}

// 批量处理
const handleBatchHandle = () => {
  ElMessageBox.prompt('请输入处理结果', '批量处理', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '处理结果不能为空'
  }).then(async ({ value }) => {
    processLoading.value = true
    try {
      await batchHandleWarningRecords(
        selectedRows.value.map(item => item.id),
        {
          status: 'resolved',
          processResult: value
        }
      )
      ElMessage.success('批量处理成功')
      fetchData()
    } catch (error) {
      ElMessage.error('批量处理失败')
    } finally {
      processLoading.value = false
    }
  })
}

// 导出
const handleExport = async () => {
  try {
    const params = {
      warningType: queryForm.warningType,
      warningLevel: queryForm.warningLevel,
      status: queryForm.status,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    }
    const blob = await exportWarningRecords(params as any)
    const url = window.URL.createObjectURL(blob as any)
    const link = document.createElement('a')
    link.href = url
    link.download = `预警记录_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  fetchData()
  
  // 窗口大小变化时重新渲染图表
  window.addEventListener('resize', () => {
    trendChart?.resize()
    levelChart?.resize()
    typeChart?.resize()
    responseTimeChart?.resize()
  })
})
</script>

<style scoped lang="scss">
.warning-record-container {
  padding: 20px;

  .stats-cards {
    margin-bottom: 20px;
  }

  .toolbar-card {
    margin-bottom: 20px;

    .toolbar-form {
      margin-bottom: 10px;
    }

    .toolbar-buttons {
      display: flex;
      gap: 10px;
    }
  }

  .table-card {
    margin-bottom: 20px;
  }
}
</style>
