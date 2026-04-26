<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption, ElPagination, ElDialog, ElCheckbox, ElCheckboxGroup, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Connection } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getBrushOrderList, confirmBrushOrder, rejectBrushOrder, type BrushOrderRecord } from '@/api/risk/transaction-control'

const loading = ref(false)
const dialogVisible = ref(false)
const currentRecord = ref<BrushOrderRecord | null>(null)
const rejectReason = ref('')
const selectedRecords = ref<number[]>([])

const searchForm = ref({
  keyword: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = ref({
  page: 0,
  pageSize: 20,
  total: 0
})

const brushOrderList = ref<BrushOrderRecord[]>([])
const timeChartRef = ref<HTMLElement | null>(null)
const amountChartRef = ref<HTMLElement | null>(null)
let timeChart: echarts.ECharts | null = null
let amountChart: echarts.ECharts | null = null

const statusOptions = [
  { value: 'pending', label: '待审核' },
  { value: 'confirmed', label: '已确认' },
  { value: 'rejected', label: '已拒绝' }
]

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    confirmed: 'danger',
    rejected: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    confirmed: '已确认',
    rejected: '已拒绝'
  }
  return texts[status] || '未知'
}

const fetchBrushOrderList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.value.keyword,
      status: searchForm.value.status,
      startDate: searchForm.value.startDate,
      endDate: searchForm.value.endDate
    }
    
    const response = await getBrushOrderList(params as any)
    brushOrderList.value = response.data || []
    pagination.value.total = response.data?.length || 0
  } catch (error) {
    ElMessage.error('获取刷单检测列表失败')
    console.error('Error fetching brush order list:', error)
  } finally {
    loading.value = false
  }
}

const initTimeChart = () => {
  if (!timeChartRef.value) return
  
  if (!timeChart) {
    timeChart = echarts.init(timeChartRef.value)
  }

  const mockTimeData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, '0')}:00`,
    count: Math.floor(Math.random() * 100) + 20
  }))

  const option: EChartsOption = {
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
      data: mockTimeData.map(item => item.hour)
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '刷单数量',
        type: 'bar',
        data: mockTimeData.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }

  timeChart.setOption(option)
}

const initAmountChart = () => {
  if (!amountChartRef.value) return
  
  if (!amountChart) {
    amountChart = echarts.init(amountChartRef.value)
  }

  const mockAmountData = [
    { range: '0-50 元', count: 45 },
    { range: '50-100 元', count: 82 },
    { range: '100-200 元', count: 120 },
    { range: '200-500 元', count: 65 },
    { range: '500-1000 元', count: 30 },
    { range: '1000 元以上', count: 15 }
  ]

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '金额分布',
        type: 'pie',
        radius: '60%',
        data: mockAmountData.map(item => ({
          value: item.count,
          name: item.range,
          itemStyle: {
            color: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272'][mockAmountData.indexOf(item)]
          }
        })),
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

  amountChart.setOption(option)
}

const handleSearch = () => {
  pagination.value.page = 0
  fetchBrushOrderList()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  pagination.value.page = 0
  fetchBrushOrderList()
}

const handlePageChange = (page: number) => {
  pagination.value.page = page - 1
  fetchBrushOrderList()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.value.pageSize = pageSize
  pagination.value.page = 0
  fetchBrushOrderList()
}

const handleSelectionChange = (selection: any[]) => {
  selectedRecords.value = selection.map(item => item.id)
}

const handleViewDetail = (record: BrushOrderRecord) => {
  currentRecord.value = record
  rejectReason.value = ''
  dialogVisible.value = true
  
  nextTick(() => {
    initTimeChart()
    initAmountChart()
  })
}

const handleConfirmBrushOrder = async (record: BrushOrderRecord) => {
  try {
    await ElMessageBox.confirm(
      '确认该订单为刷单行为？确认后将对商家和用户进行处罚。',
      '确认操作',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await confirmBrushOrder(record.id)
    ElMessage.success('已确认为刷单')
    fetchBrushOrderList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error confirming brush order:', error)
    }
  }
}

const handleRejectBrushOrder = async (record: BrushOrderRecord) => {
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入拒绝原因',
      '拒绝确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        inputPattern: /.+/,
        inputErrorMessage: '请输入拒绝原因'
      }
    )
    
    await rejectBrushOrder(record.id, value)
    ElMessage.success('已拒绝刷单认定')
    fetchBrushOrderList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error rejecting brush order:', error)
    }
  }
}

const handleBatchConfirm = async () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请选择要确认的记录')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确认选中的 ${selectedRecords.value.length} 条记录为刷单行为？`,
      '批量确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    for (const id of selectedRecords.value) {
      await confirmBrushOrder(id)
    }
    
    ElMessage.success(`已确认 ${selectedRecords.value.length} 条刷单记录`)
    selectedRecords.value = []
    fetchBrushOrderList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleBatchReject = async () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请选择要拒绝的记录')
    return
  }

  try {
    const { value } = await ElMessageBox.prompt(
      '请输入拒绝原因',
      '批量拒绝',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        inputPattern: /.+/,
        inputErrorMessage: '请输入拒绝原因'
      }
    )
    
    for (const id of selectedRecords.value) {
      await rejectBrushOrder(id, value)
    }
    
    ElMessage.success(`已拒绝 ${selectedRecords.value.length} 条刷单记录`)
    selectedRecords.value = []
    fetchBrushOrderList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleSubmitReject = async () => {
  if (!currentRecord.value) return
  
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请输入拒绝原因')
    return
  }

  try {
    await rejectBrushOrder(currentRecord.value.id, rejectReason.value)
    ElMessage.success('已拒绝刷单认定')
    dialogVisible.value = false
    fetchBrushOrderList()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error rejecting brush order:', error)
  }
}

const handleDialogClose = () => {
  currentRecord.value = null
  rejectReason.value = ''
}

onMounted(() => {
  fetchBrushOrderList()
  
  window.addEventListener('resize', () => {
    timeChart?.resize()
    amountChart?.resize()
  })
})
</script>

<template>
  <div class="brush-order-page">
    <el-card shadow="hover" class="search-card">
      <div class="search-form">
        <div class="search-row">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索订单号、用户、商家"
            prefix-icon="Search"
            clearable
            style="width: 300px"
            @keyup.enter="handleSearch"
          />
          <el-select
            v-model="searchForm.status"
            placeholder="审核状态"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </div>
        <div class="search-row">
          <el-input
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 180px"
          />
          <span class="date-separator">至</span>
          <el-input
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 180px"
          />
          <div class="search-actions">
            <el-button type="primary" :icon="Search" @click="handleSearch">
              搜索
            </el-button>
            <el-button :icon="Refresh" @click="handleReset">
              重置
            </el-button>
            <el-button type="success" :icon="Refresh" @click="fetchBrushOrderList">
              刷新
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">刷单嫌疑列表</h2>
          <div class="header-actions">
            <el-tag type="info">
              共 {{ pagination.total }} 条记录
            </el-tag>
            <el-button
              type="success"
              :icon="Connection"
              :disabled="selectedRecords.length === 0"
              @click="handleBatchConfirm"
            >
              批量确认 ({{ selectedRecords.length }})
            </el-button>
            <el-button
              type="info"
              :disabled="selectedRecords.length === 0"
              @click="handleBatchReject"
            >
              批量拒绝 ({{ selectedRecords.length }})
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="brushOrderList"
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column prop="merchantName" label="商家" width="150" />
        <el-table-column prop="detectReason" label="检测原因" min-width="180" show-overflow-tooltip />
        <el-table-column label="风险评分" width="100">
          <template #default="{ row }">
            <span
              :style="{ color: row.detectScore >= 80 ? '#F56C6C' : row.detectScore >= 60 ? '#E6A23C' : '#409EFF', fontWeight: 'bold' }"
            >
              {{ row.detectScore }}分
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发现时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              link
              size="small"
              @click="handleConfirmBrushOrder(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="info"
              link
              size="small"
              @click="handleRejectBrushOrder(row)"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="刷单嫌疑详情"
      width="1000px"
      @close="handleDialogClose"
    >
      <div v-if="currentRecord" class="record-detail">
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="订单编号">
            {{ currentRecord.orderNo }}
          </el-descriptions-item>
          <el-descriptions-item label="记录 ID">
            {{ currentRecord.id }}
          </el-descriptions-item>
          <el-descriptions-item label="用户">
            {{ currentRecord.userName }}
          </el-descriptions-item>
          <el-descriptions-item label="商家">
            {{ currentRecord.merchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="风险评分">
            <span :style="{ color: currentRecord.detectScore >= 80 ? '#F56C6C' : '#E6A23C', fontWeight: 'bold' }">
              {{ currentRecord.detectScore }}分
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentRecord.status)" size="small">
              {{ getStatusText(currentRecord.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="检测原因" :span="2">
            {{ currentRecord.detectReason || '暂无描述' }}
          </el-descriptions-item>
          <el-descriptions-item label="证据" :span="2">
            {{ currentRecord.evidence || '暂无证据' }}
          </el-descriptions-item>
          <el-descriptions-item label="发现时间" :span="2">
            {{ currentRecord.createTime }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="analysis-section">
          <h3>关联账号分析</h3>
          <el-descriptions :column="3" border size="small">
            <el-descriptions-item label="同一设备账号数">
              <el-tag type="warning">5 个</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="同一 IP 账号数">
              <el-tag type="warning">3 个</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="同一收货地址账号数">
              <el-tag type="danger">8 个</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="chart-section">
          <el-row :gutter="16">
            <el-col :span="12">
              <div class="chart-item">
                <h4>时间分布</h4>
                <div ref="timeChartRef" style="height: 250px;"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-item">
                <h4>金额分布</h4>
                <div ref="amountChartRef" style="height: 250px;"></div>
              </div>
            </el-col>
          </el-row>
        </div>

        <div class="handle-section" v-if="currentRecord.status === 'pending'">
          <h3>处理操作</h3>
          <el-form label-width="100px">
            <el-form-item>
              <el-button type="success" @click="handleConfirmBrushOrder(currentRecord)">
                确认为刷单
              </el-button>
              <el-button type="info" @click="dialogVisible = false">
                拒绝认定
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.brush-order-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card {
  border-radius: 8px;
  overflow: hidden;
}

.search-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-row {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.date-separator {
  color: #999999;
  font-size: 14px;
}

.search-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.record-detail {
  padding: 16px 0;
}

.analysis-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.analysis-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
}

.chart-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.chart-item {
  padding: 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 16px;
}

.chart-item h4 {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 12px 0;
}

.handle-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.handle-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
}
</style>
