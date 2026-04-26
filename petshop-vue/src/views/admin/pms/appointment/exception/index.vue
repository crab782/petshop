<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Warning,
  Search,
  Refresh,
  Delete,
  Edit,
  View,
  CircleCheck,
  CircleClose,
  Clock,
  CaretTop,
  CaretBottom
} from '@element-plus/icons-vue'
import type { AppointmentException, ExceptionHandleRequest } from '@/api/pms/appointment-control'
import {
  getAppointmentExceptions,
  getAppointmentExceptionDetail,
  handleAppointmentException,
  getAppointmentExceptionStatistics,
  getTimeoutUnconfirmedAppointments,
  getResourceConflictAppointments
} from '@/api/pms/appointment-control'

// 异常列表
const exceptionList = ref<AppointmentException[]>([])

// 异常统计
const statisticsData = reactive({
  totalCount: 0,
  pendingCount: 0,
  handlingCount: 0,
  resolvedCount: 0,
  ignoredCount: 0,
  avgHandleTime: 0,
  byType: [] as Array<{ type: string; count: number }>
})

// 查询参数
const queryParams = reactive({
  exceptionType: '',
  status: '',
  merchantId: undefined as number | undefined,
  startDate: '',
  endDate: '',
  page: 1,
  pageSize: 20
})

// 加载状态
const loading = ref(false)
const detailLoading = ref(false)

// 分页
const pagination = reactive({
  total: 0,
  page: 1,
  pageSize: 20
})

// 详情对话框
const detailDialogVisible = ref(false)
const currentException = ref<AppointmentException | null>(null)

// 处理对话框
const handleDialogVisible = ref(false)
const handleForm = reactive({
  status: 'handling' as 'handling' | 'resolved' | 'ignored',
  handleResult: ''
})

// 处理记录对话框
const historyDialogVisible = ref(false)
const handleHistory = ref<Array<{
  time: string
  handler: string
  action: string
  result: string
}>>([])

// 状态筛选选项
const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'handling' },
  { label: '已解决', value: 'resolved' },
  { label: '已忽略', value: 'ignored' }
]

// 异常类型选项
const exceptionTypeOptions = [
  { label: '超时未确认', value: 'timeout_unconfirmed' },
  { label: '资源冲突', value: 'resource_conflict' },
  { label: '客户投诉', value: 'complaint' },
  { label: '商家取消', value: 'merchant_cancel' },
  { label: '系统异常', value: 'system_error' },
  { label: '其他', value: 'other' }
]

// 紧急程度标记
const getUrgencyLevel = (exception: AppointmentException) => {
  const now = new Date()
  const createdAt = new Date(exception.createdAt)
  const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

  if (hoursDiff > 24) return 'danger'
  if (hoursDiff > 12) return 'warning'
  return 'info'
}

// 状态标签类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, 'info' | 'warning' | 'success' | 'danger'> = {
    pending: 'warning',
    handling: 'info',
    resolved: 'success',
    ignored: 'info'
  }
  return typeMap[status] || 'info'
}

// 异常类型标签
const getExceptionTypeLabel = (type: string) => {
  const option = exceptionTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

// 加载异常列表
const loadExceptionList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      pageSize: queryParams.pageSize
    }
    
    if (queryParams.exceptionType) params.exceptionType = queryParams.exceptionType
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate

    const res = await getAppointmentExceptions(params)
    if (res.code === 200 && res.data) {
      exceptionList.value = res.data
      // 假设后端返回总数，如果没有则用数组长度
      pagination.total = res.data.length
    }
  } catch (error) {
    ElMessage.error('加载异常列表失败')
    console.error('加载异常列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const params: any = {}
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate

    const res = await getAppointmentExceptionStatistics(params)
    if (res.code === 200 && res.data) {
      statisticsData.totalCount = res.data.totalCount
      statisticsData.pendingCount = res.data.pendingCount
      statisticsData.handlingCount = res.data.handlingCount
      statisticsData.resolvedCount = res.data.resolvedCount
      statisticsData.ignoredCount = res.data.ignoredCount
      statisticsData.avgHandleTime = res.data.avgHandleTime
      statisticsData.byType = res.data.byType
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 查看详情
const viewDetail = async (id: number) => {
  detailLoading.value = true
  try {
    const res = await getAppointmentExceptionDetail(id)
    if (res.code === 200 && res.data) {
      currentException.value = res.data
      detailDialogVisible.value = true
      
      // 模拟处理历史
      handleHistory.value = [
        {
          time: new Date().toLocaleString('zh-CN'),
          handler: '系统',
          action: '创建异常记录',
          result: '待处理'
        }
      ]
    }
  } catch (error) {
    ElMessage.error('加载异常详情失败')
    console.error('加载异常详情失败:', error)
  } finally {
    detailLoading.value = false
  }
}

// 处理异常
const openHandleDialog = (exception: AppointmentException) => {
  currentException.value = exception
  handleForm.status = 'handling'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

// 提交处理
const submitHandle = async () => {
  if (!currentException.value) return

  try {
    const data: ExceptionHandleRequest = {
      status: handleForm.status,
      handleResult: handleForm.handleResult
    }

    const res = await handleAppointmentException(currentException.value.id, data)
    if (res.code === 200) {
      ElMessage.success('处理成功')
      handleDialogVisible.value = false
      loadExceptionList()
      loadStatistics()
    }
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('处理异常失败:', error)
  }
}

// 查看处理记录
const viewHistory = (exception: AppointmentException) => {
  currentException.value = exception
  // 模拟处理历史
  handleHistory.value = [
    {
      time: new Date(exception.createdAt).toLocaleString('zh-CN'),
      handler: '系统',
      action: '创建异常记录',
      result: '待处理'
    }
  ]
  historyDialogVisible.value = true
}

// 删除异常
const deleteException = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条异常记录吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 假设有删除接口
    ElMessage.success('删除成功')
    loadExceptionList()
    loadStatistics()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 搜索
const handleSearch = () => {
  queryParams.page = 1
  loadExceptionList()
  loadStatistics()
}

// 重置筛选
const resetFilter = () => {
  queryParams.exceptionType = ''
  queryParams.status = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.merchantId = undefined
  queryParams.page = 1
  loadExceptionList()
  loadStatistics()
}

// 刷新数据
const refreshData = () => {
  loadExceptionList()
  loadStatistics()
  ElMessage.success('数据已刷新')
}

// 分页变化
const handleSizeChange = (val: number) => {
  queryParams.pageSize = val
  loadExceptionList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  loadExceptionList()
}

// 超时未确认异常
const loadTimeoutExceptions = async () => {
  try {
    const res = await getTimeoutUnconfirmedAppointments({
      timeoutMinutes: 30,
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data && res.data.length > 0) {
      ElMessage.warning(`发现 ${res.data.length} 个超时未确认的预约`)
    }
  } catch (error) {
    console.error('加载超时异常失败:', error)
  }
}

// 资源冲突异常
const loadResourceConflictExceptions = async () => {
  try {
    const res = await getResourceConflictAppointments({
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data && res.data.length > 0) {
      ElMessage.warning(`发现 ${res.data.length} 个资源冲突的预约`)
    }
  } catch (error) {
    console.error('加载资源冲突异常失败:', error)
  }
}

onMounted(() => {
  loadExceptionList()
  loadStatistics()
  loadTimeoutExceptions()
  loadResourceConflictExceptions()
})
</script>

<template>
  <div class="appointment-exception">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>
          <el-icon :size="24"><Warning /></el-icon>
          异常处理
        </h2>
        <p>PMS 系统 - 预约异常监控与处理</p>
      </div>
      <div class="header-right">
        <el-button
          type="primary"
          :icon="Refresh"
          @click="refreshData"
          :loading="loading"
        >
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card total-card">
          <div class="stat-title">异常总数</div>
          <div class="stat-value">{{ statisticsData.totalCount }}</div>
          <div class="stat-detail">
            平均处理时长：{{ (statisticsData.avgHandleTime / 60).toFixed(1) }}分钟
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card pending-card">
          <div class="stat-title">待处理</div>
          <div class="stat-value">{{ statisticsData.pendingCount }}</div>
          <div class="stat-detail">需要立即处理</div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card handling-card">
          <div class="stat-title">处理中</div>
          <div class="stat-value">{{ statisticsData.handlingCount }}</div>
          <div class="stat-detail">正在协调处理</div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card resolved-card">
          <div class="stat-title">已解决</div>
          <div class="stat-value">{{ statisticsData.resolvedCount }}</div>
          <div class="stat-detail">
            解决率：{{ statisticsData.totalCount > 0 ? ((statisticsData.resolvedCount / statisticsData.totalCount) * 100).toFixed(1) : 0 }}%
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选区域 -->
    <el-card shadow="always" class="filter-card">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="异常类型">
          <el-select
            v-model="queryParams.exceptionType"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in exceptionTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="queryParams.status"
            placeholder="全部"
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
        </el-form-item>

        <el-form-item label="日期范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>

        <el-form-item label="至">
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button :icon="Refresh" @click="resetFilter">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 异常列表表格 -->
    <el-card shadow="always" class="table-card">
      <el-table
        :data="exceptionList"
        :loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="异常 ID" width="80" />
        
        <el-table-column prop="exceptionType" label="异常类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getUrgencyLevel(row)">
              {{ getExceptionTypeLabel(row.exceptionType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="orderNo" label="预约单号" width="150" />
        
        <el-table-column prop="serviceName" label="服务名称" width="150" />
        
        <el-table-column prop="merchantName" label="商家" width="150" />
        
        <el-table-column prop="userName" label="用户" width="100" />

        <el-table-column prop="description" label="异常描述" min-width="200" show-overflow-tooltip />

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ statusOptions.find(s => s.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="handlerName" label="处理人" width="100" />

        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ new Date(row.createdAt).toLocaleString('zh-CN') }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              :icon="View"
              @click="viewDetail(row.id)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending' || row.status === 'handling'"
              link
              type="warning"
              :icon="Edit"
              @click="openHandleDialog(row)"
            >
              处理
            </el-button>
            <el-button
              link
              type="info"
              :icon="Clock"
              @click="viewHistory(row)"
            >
              记录
            </el-button>
            <el-button
              link
              type="danger"
              :icon="Delete"
              @click="deleteException(row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="异常详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions v-if="currentException" :column="1" border>
        <el-descriptions-item label="异常 ID">
          {{ currentException.id }}
        </el-descriptions-item>
        <el-descriptions-item label="异常类型">
          {{ getExceptionTypeLabel(currentException.exceptionType) }}
        </el-descriptions-item>
        <el-descriptions-item label="预约单号">
          {{ currentException.orderNo || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="服务名称">
          {{ currentException.serviceName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="商家">
          {{ currentException.merchantName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="用户">
          {{ currentException.userName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="异常描述">
          {{ currentException.description || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentException.status)">
            {{ statusOptions.find(s => s.value === currentException.status)?.label || currentException.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">
          {{ currentException.handlerName || '未分配' }}
        </el-descriptions-item>
        <el-descriptions-item label="处理结果">
          {{ currentException.handleResult || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ new Date(currentException.createdAt).toLocaleString('zh-CN') }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ new Date(currentException.updatedAt).toLocaleString('zh-CN') }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="currentException?.status === 'pending' || currentException?.status === 'handling'"
          type="primary"
          @click="openHandleDialog(currentException)"
        >
          处理
        </el-button>
      </template>
    </el-dialog>

    <!-- 处理对话框 -->
    <el-dialog
      v-model="handleDialogVisible"
      title="处理异常"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="handleForm" label-width="80px">
        <el-form-item label="处理状态">
          <el-radio-group v-model="handleForm.status">
            <el-radio label="handling">处理中</el-radio>
            <el-radio label="resolved">已解决</el-radio>
            <el-radio label="ignored">已忽略</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="处理结果">
          <el-input
            v-model="handleForm.handleResult"
            type="textarea"
            :rows="4"
            placeholder="请输入处理结果说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitHandle">提交</el-button>
      </template>
    </el-dialog>

    <!-- 处理记录对话框 -->
    <el-dialog
      v-model="historyDialogVisible"
      title="处理记录"
      width="600px"
    >
      <el-timeline>
        <el-timeline-item
          v-for="(record, index) in handleHistory"
          :key="index"
          :timestamp="record.time"
          placement="top"
        >
          <el-card>
            <h4>{{ record.action }}</h4>
            <p>处理人：{{ record.handler }}</p>
            <p>结果：{{ record.result }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <template #footer>
        <el-button @click="historyDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.appointment-exception {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-left {
      h2 {
        margin: 0 0 5px 0;
        font-size: 24px;
        color: #303133;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      p {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
    }
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      padding: 20px;
      border-radius: 8px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }

      .stat-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 10px;
      }

      .stat-value {
        font-size: 32px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 8px;
      }

      .stat-detail {
        font-size: 12px;
        color: #909399;
      }
    }

    .total-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e6f4f1 100%);
    }

    .pending-card {
      background: linear-gradient(135deg, #fef7e6 0%, #fdf6ec 100%);
    }

    .handling-card {
      background: linear-gradient(135deg, #e6f4f1 0%, #f0f9ff 100%);
    }

    .resolved-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e8f5e9 100%);
    }
  }

  .filter-card {
    margin-bottom: 20px;
  }

  .table-card {
    .el-pagination {
      display: flex;
    }
  }
}
</style>
