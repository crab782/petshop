<template>
  <div class="exception-container">
    <!-- 统计概览 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalExceptions }}</div>
              <div class="stat-label">异常总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingExceptions }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon processing">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.processingExceptions }}</div>
              <div class="stat-label">处理中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon resolved">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.resolvedExceptions }}</div>
              <div class="stat-label">已解决</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 异常统计图表 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>异常类型分布</span>
            </div>
          </template>
          <div ref="typeChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>异常状态统计</span>
            </div>
          </template>
          <div ref="statusChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选区域 -->
    <el-card shadow="always" class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="异常类型">
          <el-select
            v-model="filterForm.exceptionType"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="服务质量" value="service_quality" />
            <el-option label="客户投诉" value="complaint" />
            <el-option label="安全问题" value="safety" />
            <el-option label="卫生问题" value="hygiene" />
            <el-option label="价格纠纷" value="price" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="商家">
          <el-select
            v-model="filterForm.merchantId"
            placeholder="选择商家"
            clearable
            filterable
            style="width: 200px"
          >
            <el-option
              v-for="merchant in merchants"
              :key="merchant.id"
              :label="merchant.name"
              :value="merchant.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="filterForm.status"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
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
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 异常列表 -->
    <el-card shadow="always" class="table-section">
      <template #header>
        <div class="card-header">
          <span>质量异常列表</span>
          <el-button type="warning" @click="handleBatchNotify">
            <el-icon><Bell /></el-icon>
            批量预警
          </el-button>
        </div>
      </template>
      <el-table
        v-loading="loading"
        :data="exceptionList"
        border
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="异常 ID" width="90" sortable />
        <el-table-column prop="exceptionType" label="异常类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getExceptionTypeTag(row.exceptionType)">
              {{ getExceptionTypeLabel(row.exceptionType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="merchantName" label="商家" width="180" />
        <el-table-column prop="description" label="异常描述" min-width="250" show-overflow-tooltip />
        <el-table-column prop="level" label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)" size="small">
              {{ getLevelLabel(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="120" />
        <el-table-column prop="createdAt" label="发生时间" width="160" sortable>
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button
              link
              type="success"
              @click="handleProcess(row)"
              v-if="row.status === 'pending' || row.status === 'processing'"
            >
              处理
            </el-button>
            <el-button link type="warning" @click="handleNotify(row)">
              预警
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 异常详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="异常详情"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-tabs v-if="currentException">
        <el-tab-pane label="基本信息">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="异常 ID">
              {{ currentException.id }}
            </el-descriptions-item>
            <el-descriptions-item label="异常类型">
              <el-tag :type="getExceptionTypeTag(currentException.exceptionType)">
                {{ getExceptionTypeLabel(currentException.exceptionType) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="商家">
              {{ currentException.merchantName }}
            </el-descriptions-item>
            <el-descriptions-item label="严重程度">
              <el-tag :type="getLevelType(currentException.level)">
                {{ getLevelLabel(currentException.level) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentException.status)">
                {{ getStatusLabel(currentException.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="发生时间">
              {{ formatDate(currentException.createdAt) }}
            </el-descriptions-item>
            <el-descriptions-item label="处理人">
              {{ currentException.handler || '未分配' }}
            </el-descriptions-item>
            <el-descriptions-item label="影响范围">
              {{ currentException.impactScope }}
            </el-descriptions-item>
            <el-descriptions-item label="异常描述" :span="2">
              {{ currentException.description }}
            </el-descriptions-item>
            <el-descriptions-item label="证据材料" :span="2" v-if="currentException.evidence && currentException.evidence.length > 0">
              <el-image
                v-for="(image, index) in currentException.evidence"
                :key="index"
                :src="image"
                :preview-src-list="currentException.evidence"
                :initial-index="index"
                fit="cover"
                style="width: 100px; height: 100px; margin-right: 10px"
              />
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="处理记录">
          <el-timeline>
            <el-timeline-item
              v-for="(record, index) in currentException.processRecords"
              :key="index"
              :timestamp="formatDate(record.createdAt)"
              placement="top"
            >
              <el-card>
                <h4>{{ record.action }}</h4>
                <p>处理人：{{ record.handler }}</p>
                <p>处理说明：{{ record.description }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 处理弹窗 -->
    <el-dialog
      v-model="processDialogVisible"
      title="处理异常"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="processForm" label-width="100px">
        <el-form-item label="处理状态">
          <el-select v-model="processForm.status" style="width: 100%">
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理说明">
          <el-input
            v-model="processForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入处理说明"
          />
        </el-form-item>
        <el-form-item label="处理结果">
          <el-input
            v-model="processForm.result"
            type="textarea"
            :rows="3"
            placeholder="请输入处理结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitProcess" :loading="submitting">
          提交
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Bell,
  Clock,
  CircleCheck,
  Search,
  Refresh
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getExceptionStats,
  getExceptionList,
  getMerchants,
  processException,
  notifyException
} from '@/api/pms/quality-control'

// 类型定义
interface ExceptionStats {
  totalExceptions: number
  pendingExceptions: number
  processingExceptions: number
  resolvedExceptions: number
}

interface ExceptionItem {
  id: number
  exceptionType: string
  merchantName: string
  description: string
  level: 'low' | 'medium' | 'high' | 'critical'
  status: 'pending' | 'processing' | 'resolved'
  handler: string
  createdAt: string
  impactScope: string
  evidence?: string[]
  processRecords: any[]
}

interface Merchant {
  id: number
  name: string
}

interface FilterForm {
  exceptionType: string | null
  merchantId: number | null
  status: string | null
  dateRange: [Date, Date] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface ProcessForm {
  status: string
  description: string
  result: string
}

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const stats = reactive<ExceptionStats>({
  totalExceptions: 0,
  pendingExceptions: 0,
  processingExceptions: 0,
  resolvedExceptions: 0
})
const exceptionList = ref<ExceptionItem[]>([])
const merchants = ref<Merchant[]>([])
const detailDialogVisible = ref(false)
const processDialogVisible = ref(false)
const currentException = ref<ExceptionItem | null>(null)
const selectedExceptions = ref<number[]>([])

const filterForm = reactive<FilterForm>({
  exceptionType: null,
  merchantId: null,
  status: null,
  dateRange: null
})

const processForm = reactive<ProcessForm>({
  status: 'processing',
  description: '',
  result: ''
})

const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 图表实例
let typeChartRef: ECharts | null = null
let statusChartRef: ECharts | null = null

// 图表 DOM 引用
const typeChart = ref<HTMLElement | null>(null)
const statusChart = ref<HTMLElement | null>(null)

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取异常类型标签
const getExceptionTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    service_quality: '服务质量',
    complaint: '客户投诉',
    safety: '安全问题',
    hygiene: '卫生问题',
    price: '价格纠纷',
    other: '其他'
  }
  return labelMap[type] || type
}

// 获取异常类型标签颜色
const getExceptionTypeTag = (type: string) => {
  const typeMap: Record<string, any> = {
    service_quality: 'warning',
    complaint: 'danger',
    safety: 'danger',
    hygiene: 'warning',
    price: 'info',
    other: 'info'
  }
  return typeMap[type] || 'info'
}

// 获取严重程度标签
const getLevelLabel = (level: string) => {
  const labelMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return labelMap[level] || level
}

// 获取严重程度标签颜色
const getLevelType = (level: string) => {
  const typeMap: Record<string, any> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return typeMap[level] || 'info'
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决'
  }
  return labelMap[status] || status
}

// 获取状态标签颜色
const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    pending: 'warning',
    processing: 'primary',
    resolved: 'success'
  }
  return typeMap[status] || 'info'
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getExceptionStats({
      exceptionType: filterForm.exceptionType || undefined,
      merchantId: filterForm.merchantId || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    })
    stats.totalExceptions = data.totalExceptions
    stats.pendingExceptions = data.pendingExceptions
    stats.processingExceptions = data.processingExceptions
    stats.resolvedExceptions = data.resolvedExceptions
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 加载异常列表
const loadExceptionList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      exceptionType: filterForm.exceptionType || undefined,
      merchantId: filterForm.merchantId || undefined,
      status: filterForm.status || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    }
    const data = await getExceptionList(params)
    exceptionList.value = data.list
    pagination.total = data.total
  } catch (error) {
    ElMessage.error('加载异常列表失败')
  } finally {
    loading.value = false
  }
}

// 加载商家列表
const loadMerchants = async () => {
  try {
    merchants.value = await getMerchants()
  } catch (error) {
    ElMessage.error('加载商家列表失败')
  }
}

// 初始化类型分布图表
const initTypeChart = () => {
  if (!typeChart.value) return
  
  typeChartRef = echarts.init(typeChart.value)
  
  const option = {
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
          { value: 30, name: '服务质量', itemStyle: { color: '#e6a23c' } },
          { value: 25, name: '客户投诉', itemStyle: { color: '#f56c6c' } },
          { value: 15, name: '安全问题', itemStyle: { color: '#f56c6c' } },
          { value: 20, name: '卫生问题', itemStyle: { color: '#e6a23c' } },
          { value: 10, name: '价格纠纷', itemStyle: { color: '#909399' } },
          { value: 5, name: '其他', itemStyle: { color: '#409eff' } }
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
  
  typeChartRef.setOption(option)
}

// 初始化状态统计图表
const initStatusChart = () => {
  if (!statusChart.value) return
  
  statusChartRef = echarts.init(statusChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['待处理', '处理中', '已解决']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['本周', '上周', '前周']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '待处理',
        type: 'bar',
        stack: 'total',
        data: [12, 15, 10],
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '处理中',
        type: 'bar',
        stack: 'total',
        data: [8, 10, 12],
        itemStyle: { color: '#409eff' }
      },
      {
        name: '已解决',
        type: 'bar',
        stack: 'total',
        data: [25, 30, 28],
        itemStyle: { color: '#67c23a' }
      }
    ]
  }
  
  statusChartRef.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadExceptionList()
  loadStats()
}

// 处理重置
const handleReset = () => {
  filterForm.exceptionType = null
  filterForm.merchantId = null
  filterForm.status = null
  filterForm.dateRange = null
  pagination.currentPage = 1
  loadExceptionList()
  loadStats()
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedExceptions.value = selection.map(item => item.id)
}

// 处理查看详情
const handleViewDetail = (exception: ExceptionItem) => {
  currentException.value = exception
  detailDialogVisible.value = true
}

// 处理处理异常
const handleProcess = (exception: ExceptionItem) => {
  currentException.value = exception
  processForm.status = 'processing'
  processForm.description = ''
  processForm.result = ''
  processDialogVisible.value = true
}

// 提交处理
const handleSubmitProcess = async () => {
  if (!processForm.description) {
    ElMessage.warning('请输入处理说明')
    return
  }
  
  submitting.value = true
  try {
    await processException({
      exceptionId: currentException.value?.id,
      status: processForm.status,
      description: processForm.description,
      result: processForm.result
    })
    
    ElMessage.success('处理成功')
    processDialogVisible.value = false
    loadExceptionList()
    loadStats()
  } catch (error) {
    ElMessage.error('处理失败')
  } finally {
    submitting.value = false
  }
}

// 处理预警
const handleNotify = async (exception: ExceptionItem) => {
  try {
    await ElMessageBox.confirm(`确定要向商家 "${exception.merchantName}" 发送预警通知吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await notifyException({
      exceptionId: exception.id
    })
    
    ElMessage.success('预警通知已发送')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('发送预警失败')
    }
  }
}

// 处理批量预警
const handleBatchNotify = async () => {
  if (selectedExceptions.value.length === 0) {
    ElMessage.warning('请先选择要预警的异常')
    return
  }
  
  try {
    await ElMessageBox.confirm(`确定要向 ${selectedExceptions.value.length} 个异常涉及的商家发送预警通知吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await notifyException({
      exceptionIds: selectedExceptions.value
    })
    
    ElMessage.success('批量预警通知已发送')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('发送预警失败')
    }
  }
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadExceptionList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadExceptionList()
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  typeChartRef?.resize()
  statusChartRef?.resize()
}

// 生命周期钩子
onMounted(() => {
  loadStats()
  loadExceptionList()
  loadMerchants()
  
  // 延迟初始化图表
  setTimeout(() => {
    initTypeChart()
    initStatusChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.exception-container {
  padding: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.processing {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.resolved {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  text-align: right;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.charts-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
}

.table-section {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
