<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption, ElPagination, ElDialog, ElForm, ElFormItem, ElSwitch, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, User, Warning } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getMaliciousOrderList, confirmMaliciousOrder, rejectMaliciousOrder, type MaliciousOrderRecord } from '@/api/risk/transaction-control'

const loading = ref(false)
const dialogVisible = ref(false)
const blacklistDialogVisible = ref(false)
const currentOrder = ref<MaliciousOrderRecord | null>(null)
const handleForm = ref({
  handleResult: ''
})

const searchForm = ref({
  keyword: '',
  maliciousType: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = ref({
  page: 0,
  pageSize: 20,
  total: 0
})

const orderList = ref<MaliciousOrderRecord[]>([])
const blacklistUsers = ref<any[]>([])
const behaviorChartRef = ref<HTMLElement | null>(null)
let behaviorChart: echarts.ECharts | null = null

const maliciousTypeOptions = [
  { value: 'fraud', label: '欺诈' },
  { value: 'chargeback', label: '拒付' },
  { value: 'false_complaint', label: '虚假投诉' },
  { value: 'malicious_review', label: '恶意评价' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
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
    pending: '待处理',
    confirmed: '已确认',
    rejected: '已拒绝'
  }
  return texts[status] || '未知'
}

const fetchOrderList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.value.keyword,
      maliciousType: searchForm.value.maliciousType,
      status: searchForm.value.status,
      startDate: searchForm.value.startDate,
      endDate: searchForm.value.endDate
    }
    
    const response = await getMaliciousOrderList(params as any)
    orderList.value = response.data || []
    pagination.value.total = response.data?.length || 0
  } catch (error) {
    ElMessage.error('获取恶意订单列表失败')
    console.error('Error fetching order list:', error)
  } finally {
    loading.value = false
  }
}

const fetchBlacklistUsers = async () => {
  blacklistUsers.value = [
    { id: 1, userName: '张三', userId: 1001, reason: '多次恶意投诉', addTime: '2024-01-15' },
    { id: 2, userName: '李四', userId: 1002, reason: '频繁拒付', addTime: '2024-02-20' },
    { id: 3, userName: '王五', userId: 1003, reason: '刷单行为', addTime: '2024-03-10' }
  ]
}

const initBehaviorChart = () => {
  if (!behaviorChartRef.value) return
  
  if (!behaviorChart) {
    behaviorChart = echarts.init(behaviorChartRef.value)
  }

  const mockData = {
    orderFrequency: Array.from({ length: 7 }, () => Math.floor(Math.random() * 50) + 10),
    cancelRate: Array.from({ length: 7 }, () => Math.random() * 30 + 5),
    complaintRate: Array.from({ length: 7 }, () => Math.random() * 10 + 1)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['下单频率', '取消率 (%)', '投诉率 (%)'],
      top: 0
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
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数',
        position: 'left'
      },
      {
        type: 'value',
        name: '比率 (%)',
        position: 'right'
      }
    ],
    series: [
      {
        name: '下单频率',
        type: 'bar',
        data: mockData.orderFrequency,
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '取消率 (%)',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: mockData.cancelRate,
        itemStyle: { color: '#F56C6C' }
      },
      {
        name: '投诉率 (%)',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: mockData.complaintRate,
        itemStyle: { color: '#E6A23C' }
      }
    ]
  }

  behaviorChart.setOption(option)
}

const handleSearch = () => {
  pagination.value.page = 0
  fetchOrderList()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    maliciousType: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  pagination.value.page = 0
  fetchOrderList()
}

const handlePageChange = (page: number) => {
  pagination.value.page = page - 1
  fetchOrderList()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.value.pageSize = pageSize
  pagination.value.page = 0
  fetchOrderList()
}

const handleViewDetail = (order: MaliciousOrderRecord) => {
  currentOrder.value = order
  handleForm.value = {
    handleResult: ''
  }
  dialogVisible.value = true
  
  nextTick(() => {
    initBehaviorChart()
  })
}

const handleConfirmOrder = async (order: MaliciousOrderRecord) => {
  try {
    await ElMessageBox.confirm(
      '确认该订单为恶意订单？确认后将对用户进行相应处罚。',
      '确认操作',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await confirmMaliciousOrder(order.id, {
      handleResult: '确认为恶意订单'
    })
    ElMessage.success('已确认为恶意订单')
    fetchOrderList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error confirming order:', error)
    }
  }
}

const handleRejectOrder = async (order: MaliciousOrderRecord) => {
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
    
    await rejectMaliciousOrder(order.id, value)
    ElMessage.success('已拒绝该恶意订单认定')
    fetchOrderList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error rejecting order:', error)
    }
  }
}

const handleAddToBlacklist = async () => {
  if (!currentOrder.value) return
  
  try {
    await ElMessageBox.confirm(
      `确定将用户 "${currentOrder.value.userName}" 加入黑名单？`,
      '添加黑名单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('已添加至黑名单')
    fetchBlacklistUsers()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleRemoveFromBlacklist = async (user: any) => {
  try {
    await ElMessageBox.confirm(
      `确定将用户 "${user.userName}" 从黑名单移除？`,
      '移除黑名单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('已从黑名单移除')
    fetchBlacklistUsers()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleSubmitHandle = async () => {
  if (!currentOrder.value) return
  
  if (!handleForm.value.handleResult.trim()) {
    ElMessage.warning('请填写处理结果')
    return
  }

  try {
    await confirmMaliciousOrder(currentOrder.value.id, handleForm.value)
    ElMessage.success('处理成功')
    dialogVisible.value = false
    fetchOrderList()
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('Error handling order:', error)
  }
}

const handleDialogClose = () => {
  currentOrder.value = null
  handleForm.value = {
    handleResult: ''
  }
}

onMounted(() => {
  fetchOrderList()
  fetchBlacklistUsers()
  
  window.addEventListener('resize', () => {
    behaviorChart?.resize()
  })
})
</script>

<template>
  <div class="malicious-order-page">
    <el-card shadow="hover" class="search-card">
      <div class="search-form">
        <div class="search-row">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索订单号、用户"
            prefix-icon="Search"
            clearable
            style="width: 300px"
            @keyup.enter="handleSearch"
          />
          <el-select
            v-model="searchForm.maliciousType"
            placeholder="恶意类型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in maliciousTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-select
            v-model="searchForm.status"
            placeholder="处理状态"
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
            <el-button type="success" :icon="Refresh" @click="fetchOrderList">
              刷新
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">恶意订单列表</h2>
          <div class="header-actions">
            <el-tag type="info">
              共 {{ pagination.total }} 条记录
            </el-tag>
            <el-button type="warning" :icon="User" @click="blacklistDialogVisible = true">
              黑名单管理
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="orderList"
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column prop="merchantName" label="商家" width="150" />
        <el-table-column prop="maliciousType" label="恶意类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="danger">
              {{ maliciousTypeOptions.find(opt => opt.value === row.maliciousType)?.label || row.maliciousType }}
            </el-tag>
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
        <el-table-column label="操作" width="220" fixed="right">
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
              @click="handleConfirmOrder(row)"
            >
              标记
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="info"
              link
              size="small"
              @click="handleRejectOrder(row)"
            >
              排除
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
      title="恶意订单详情"
      width="900px"
      @close="handleDialogClose"
    >
      <div v-if="currentOrder" class="order-detail">
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="订单编号">
            {{ currentOrder.orderNo }}
          </el-descriptions-item>
          <el-descriptions-item label="记录 ID">
            {{ currentOrder.id }}
          </el-descriptions-item>
          <el-descriptions-item label="用户">
            {{ currentOrder.userName }}
          </el-descriptions-item>
          <el-descriptions-item label="商家">
            {{ currentOrder.merchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="恶意类型">
            <el-tag size="small" type="danger">
              {{ maliciousTypeOptions.find(opt => opt.value === currentOrder.maliciousType)?.label || currentOrder.maliciousType }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentOrder.status)" size="small">
              {{ getStatusText(currentOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="发现时间" :span="2">
            {{ currentOrder.createTime }}
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">
            {{ currentOrder.description || '暂无描述' }}
          </el-descriptions-item>
          <el-descriptions-item label="证据" :span="2">
            {{ currentOrder.evidence || '暂无证据' }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="behavior-section">
          <h3>用户行为分析</h3>
          <div ref="behaviorChartRef" style="height: 300px;"></div>
        </div>

        <div class="handle-section" v-if="currentOrder.status === 'pending'">
          <h3>处理操作</h3>
          <el-form :model="handleForm" label-width="100px">
            <el-form-item label="处理结果" required>
              <el-input
                v-model="handleForm.handleResult"
                type="textarea"
                :rows="3"
                placeholder="请输入处理结果说明"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmitHandle">
                提交处理
              </el-button>
              <el-button type="warning" @click="handleAddToBlacklist">
                加入黑名单
              </el-button>
              <el-button @click="dialogVisible = false">
                取消
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>

    <el-dialog
      v-model="blacklistDialogVisible"
      title="黑名单管理"
      width="800px"
    >
      <div class="blacklist-content">
        <div class="blacklist-header">
          <el-alert
            title="黑名单用户将受到下单限制、优先审核等管控措施"
            type="warning"
            :closable="false"
            show-icon
          />
        </div>
        
        <el-table :data="blacklistUsers" style="width: 100%; margin-top: 16px;">
          <el-table-column prop="userId" label="用户 ID" width="100" />
          <el-table-column prop="userName" label="用户名" width="120" />
          <el-table-column prop="reason" label="列入原因" min-width="200" />
          <el-table-column prop="addTime" label="添加时间" width="160" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button
                type="danger"
                link
                size="small"
                @click="handleRemoveFromBlacklist(row)"
              >
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.malicious-order-page {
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

.order-detail {
  padding: 16px 0;
}

.behavior-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.behavior-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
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

.blacklist-content {
  padding: 8px 0;
}

.blacklist-header {
  margin-bottom: 16px;
}
</style>
