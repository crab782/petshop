<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard, ElTable, ElTableColumn, ElButton, ElForm, ElFormItem, ElInput,
  ElMessage, ElPagination, ElSelect, ElOption, ElTag, ElDatePicker,
  ElRow, ElCol, ElSpace, ElEmpty, ElDialog, ElDescriptions, ElDescriptionsItem,
  ElTimeline, ElTimelineItem, ElSteps, ElStep, ElProgress, ElRate
} from 'element-plus'
import {
  Search, Refresh, View, Check, Close, Download, TrendCharts
} from '@element-plus/icons-vue'
import {
  getServiceRequests, updateServiceRequest, type ServiceRequest, type ServiceRequestListParams
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'

const router = useRouter()

const complaints = ref<ServiceRequest[]>([])
const selectedRows = ref<ServiceRequest[]>([])
const dialogVisible = ref(false)
const selectedComplaint = ref<ServiceRequest | null>(null)
const processFormVisible = ref(false)
const processContent = ref('')

const queryParams = ref<ServiceRequestListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: 'complaint',
  status: undefined,
  priority: undefined,
  startDate: undefined,
  endDate: undefined
})

const { loading, error, execute } = useAsync(() => 
  getServiceRequests({ ...queryParams.value, type: 'complaint' })
)
const pagination = usePagination(1, 10)

const stats = ref({
  total: 0,
  pending: 0,
  processing: 0,
  resolved: 0,
  closed: 0,
  avgSatisfaction: 0
})

const priorityMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: 'primary' },
  high: { text: '高', type: 'warning' },
  urgent: { text: '紧急', type: 'danger' }
}

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  pending: { text: '待受理', type: 'warning' },
  processing: { text: '处理中', type: 'primary' },
  resolved: { text: '已解决', type: 'success' },
  closed: { text: '已关闭', type: 'info' }
}

const statusSteps: Record<string, number> = {
  pending: 1,
  processing: 2,
  resolved: 3,
  closed: 4
}

const fetchComplaints = async () => {
  const params: ServiceRequestListParams = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    keyword: queryParams.value.keyword || undefined,
    type: 'complaint',
    status: queryParams.value.status,
    priority: queryParams.value.priority,
    startDate: queryParams.value.startDate,
    endDate: queryParams.value.endDate
  }

  const result = await execute(params)
  if (result) {
    complaints.value = result.data || []
    pagination.setTotal(result.total || 0)
    calculateStats()
  }

  if (error.value) {
    ElMessage.error('获取投诉列表失败')
  }
}

const calculateStats = () => {
  const list = complaints.value
  const resolvedWithSatisfaction = list.filter(r => r.status === 'resolved' && r.satisfaction)
  
  stats.value = {
    total: list.length,
    pending: list.filter(r => r.status === 'pending').length,
    processing: list.filter(r => r.status === 'processing').length,
    resolved: list.filter(r => r.status === 'resolved').length,
    closed: list.filter(r => r.status === 'closed').length,
    avgSatisfaction: resolvedWithSatisfaction.length > 0
      ? resolvedWithSatisfaction.reduce((sum, r) => sum + (r.satisfaction || 0), 0) / resolvedWithSatisfaction.length
      : 0
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchComplaints()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: 'complaint',
    status: undefined,
    priority: undefined,
    startDate: undefined,
    endDate: undefined
  }
  pagination.reset()
  fetchComplaints()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchComplaints()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchComplaints()
}

const handleSelectionChange = (rows: ServiceRequest[]) => {
  selectedRows.value = rows
}

const handleView = (row: ServiceRequest) => {
  selectedComplaint.value = row
  processFormVisible.value = false
  dialogVisible.value = true
}

const handleAccept = async (row: ServiceRequest) => {
  try {
    await updateServiceRequest(row.id, {
      status: 'processing'
    })
    ElMessage.success('已受理')
    fetchComplaints()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleResolve = async (row: ServiceRequest) => {
  try {
    await updateServiceRequest(row.id, { status: 'resolved' })
    ElMessage.success('已解决')
    fetchComplaints()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleClose = async (row: ServiceRequest) => {
  try {
    await updateServiceRequest(row.id, { status: 'closed' })
    ElMessage.success('已关闭')
    fetchComplaints()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleProcess = (row: ServiceRequest) => {
  selectedComplaint.value = row
  processContent.value = ''
  processFormVisible.value = true
}

const handleSubmitProcess = async () => {
  if (!selectedComplaint.value || !processContent.value.trim()) {
    ElMessage.warning('请输入处理内容')
    return
  }

  try {
    await updateServiceRequest(selectedComplaint.value.id, {
      response: processContent.value,
      responseTime: new Date().toISOString()
    })
    ElMessage.success('处理成功')
    processFormVisible.value = false
    fetchComplaints()
  } catch (error) {
    ElMessage.error('处理失败')
  }
}

const handleExport = () => {
  ElMessage.success('导出功能开发中')
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchComplaints()
})
</script>

<template>
  <div class="complaints-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">投诉处理</span>
          <el-button type="success" :icon="Download" @click="handleExport">
            导出 Excel
          </el-button>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-cards">
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">总投诉数</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">待受理</div>
            <div class="stat-value warning">{{ stats.pending }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">处理中</div>
            <div class="stat-value primary">{{ stats.processing }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已解决</div>
            <div class="stat-value success">{{ stats.resolved }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">平均满意度</div>
            <div class="stat-value warning">{{ stats.avgSatisfaction.toFixed(1) }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="queryParams" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="queryParams.keyword"
            placeholder="投诉编号/客户名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待受理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="queryParams.priority" placeholder="全部" clearable style="width: 100px">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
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
          <span class="mx-2">至</span>
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-space>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-space>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <el-table
        :data="complaints"
        @selection-change="handleSelectionChange"
        stripe
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="投诉编号" width="100" />
        <el-table-column prop="customerName" label="客户" width="120" />
        <el-table-column prop="title" label="投诉主题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="priorityMap[row.priority]?.type" size="small">
              {{ priorityMap[row.priority]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handlerName" label="处理人" width="100" />
        <el-table-column prop="satisfaction" label="满意度" width="100">
          <template #default="{ row }">
            <el-rate v-if="row.satisfaction" v-model="row.satisfaction" disabled size="small" />
            <span v-else class="text-gray-400">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="投诉时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-space>
              <el-button
                type="primary"
                size="small"
                :icon="View"
                @click="handleView(row)"
              >
                详情
              </el-button>
              <el-button
                v-if="row.status === 'pending'"
                type="success"
                size="small"
                :icon="Check"
                @click="handleAccept(row)"
              >
                受理
              </el-button>
              <el-button
                v-if="row.status === 'processing'"
                type="warning"
                size="small"
                @click="handleProcess(row)"
              >
                处理
              </el-button>
              <el-button
                v-if="row.status === 'processing'"
                type="success"
                size="small"
                :icon="Check"
                @click="handleResolve(row)"
              >
                解决
              </el-button>
              <el-button
                v-if="row.status !== 'closed'"
                type="info"
                size="small"
                :icon="Close"
                @click="handleClose(row)"
              >
                关闭
              </el-button>
            </el-space>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page.value"
        v-model:page-size="pagination.pageSize.value"
        :total="pagination.total.value"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="投诉详情"
      width="900px"
    >
      <div v-if="selectedComplaint">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="投诉编号">{{ selectedComplaint.id }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ selectedComplaint.customerName }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="priorityMap[selectedComplaint.priority]?.type">
              {{ priorityMap[selectedComplaint.priority]?.text }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusMap[selectedComplaint.status]?.type">
              {{ statusMap[selectedComplaint.status]?.text }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="标题" :span="2">{{ selectedComplaint.title }}</el-descriptions-item>
          <el-descriptions-item label="内容" :span="2">
            <div class="content-text">{{ selectedComplaint.content }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="处理人">{{ selectedComplaint.handlerName || '未分配' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(selectedComplaint.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="回复内容" :span="2" v-if="selectedComplaint.response">
            {{ selectedComplaint.response }}
          </el-descriptions-item>
          <el-descriptions-item label="满意度" v-if="selectedComplaint.satisfaction">
            <el-rate v-model="selectedComplaint.satisfaction" disabled />
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>处理流程</el-divider>
        <el-steps :active="statusSteps[selectedComplaint.status]" finish-status="success" align-center>
          <el-step title="待受理" description="等待客服受理" />
          <el-step title="处理中" description="客服正在处理" />
          <el-step title="已解决" description="问题已解决" />
          <el-step title="已关闭" description="投诉已关闭" />
        </el-steps>
      </div>
    </el-dialog>

    <el-dialog
      v-model="processFormVisible"
      title="处理投诉"
      width="600px"
    >
      <el-form>
        <el-form-item label="处理内容">
          <el-input
            v-model="processContent"
            type="textarea"
            :rows="6"
            placeholder="请输入处理内容和结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitProcess">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.complaints-page {
  padding: 20px;
}

.title-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.stats-cards {
  margin-bottom: 16px;
}

.stat-card {
  text-align: center;
}

.stat-content {
  padding: 10px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
}

.stat-value.warning {
  color: #e6a23c;
}

.stat-value.primary {
  color: #409eff;
}

.stat-value.success {
  color: #67c23a;
}

.filter-card {
  margin-bottom: 16px;
}

.table-card {
  min-height: 500px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}

.content-text {
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.text-gray-400 {
  color: #909399;
}
</style>
