<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard, ElTable, ElTableColumn, ElButton, ElForm, ElFormItem, ElInput,
  ElMessage, ElPagination, ElSelect, ElOption, ElTag, ElDatePicker,
  ElRow, ElCol, ElSpace, ElEmpty, ElDialog
} from 'element-plus'
import {
  Search, Refresh, View, Edit, Close, Check, Download
} from '@element-plus/icons-vue'
import {
  getServiceRequests, updateServiceRequest, type ServiceRequest, type ServiceRequestListParams
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'

const router = useRouter()

const serviceRequests = ref<ServiceRequest[]>([])
const selectedRows = ref<ServiceRequest[]>([])
const dialogVisible = ref(false)
const assignDialogVisible = ref(false)
const selectedRequest = ref<ServiceRequest | null>(null)
const handlerSelect = ref<number>()

const queryParams = ref<ServiceRequestListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: undefined,
  priority: undefined,
  startDate: undefined,
  endDate: undefined
})

const { loading, error, execute } = useAsync(getServiceRequests)
const pagination = usePagination(1, 10)

const typeMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  complaint: { text: '投诉', type: 'danger' },
  suggestion: { text: '建议', type: 'primary' },
  consultation: { text: '咨询', type: 'info' },
  after_sales: { text: '售后', type: 'warning' }
}

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  pending: { text: '待处理', type: 'warning' },
  processing: { text: '处理中', type: 'primary' },
  resolved: { text: '已解决', type: 'success' },
  closed: { text: '已关闭', type: 'info' }
}

const priorityMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: 'primary' },
  high: { text: '高', type: 'warning' },
  urgent: { text: '紧急', type: 'danger' }
}

const stats = ref({
  pending: 0,
  processing: 0,
  resolved: 0,
  closed: 0
})

const fetchServiceRequests = async () => {
  const params: ServiceRequestListParams = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    keyword: queryParams.value.keyword || undefined,
    type: queryParams.value.type,
    status: queryParams.value.status,
    priority: queryParams.value.priority,
    startDate: queryParams.value.startDate,
    endDate: queryParams.value.endDate
  }

  const result = await execute(params)
  if (result) {
    serviceRequests.value = result.data || []
    pagination.setTotal(result.total || 0)
    calculateStats()
  }

  if (error.value) {
    ElMessage.error('获取服务请求列表失败')
  }
}

const calculateStats = () => {
  stats.value = {
    pending: serviceRequests.value.filter(r => r.status === 'pending').length,
    processing: serviceRequests.value.filter(r => r.status === 'processing').length,
    resolved: serviceRequests.value.filter(r => r.status === 'resolved').length,
    closed: serviceRequests.value.filter(r => r.status === 'closed').length
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchServiceRequests()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: undefined,
    status: undefined,
    priority: undefined,
    startDate: undefined,
    endDate: undefined
  }
  pagination.reset()
  fetchServiceRequests()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchServiceRequests()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchServiceRequests()
}

const handleSelectionChange = (rows: ServiceRequest[]) => {
  selectedRows.value = rows
}

const handleView = (row: ServiceRequest) => {
  router.push(`/merchant/crm/service/requests/${row.id}`)
}

const handleAssign = (row: ServiceRequest) => {
  selectedRequest.value = row
  handlerSelect.value = row.handlerId
  assignDialogVisible.value = true
}

const handleProcess = async (row: ServiceRequest) => {
  try {
    await updateServiceRequest(row.id, {
      status: 'processing',
      handlerId: row.handlerId
    })
    ElMessage.success('已开始处理')
    fetchServiceRequests()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleClose = async (row: ServiceRequest) => {
  try {
    await updateServiceRequest(row.id, { status: 'closed' })
    ElMessage.success('已关闭')
    fetchServiceRequests()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleAssignConfirm = async () => {
  if (!selectedRequest.value) return
  
  try {
    await updateServiceRequest(selectedRequest.value.id, {
      handlerId: handlerSelect.value,
      status: 'processing'
    })
    ElMessage.success('分配成功')
    assignDialogVisible.value = false
    fetchServiceRequests()
  } catch (error) {
    ElMessage.error('分配失败')
  }
}

const handleExport = () => {
  ElMessage.success('导出功能开发中')
}

onMounted(() => {
  fetchServiceRequests()
})
</script>

<template>
  <div class="service-requests-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">服务请求管理</span>
          <el-button type="success" :icon="Download" @click="handleExport">
            导出 Excel
          </el-button>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">待处理</div>
            <div class="stat-value warning">{{ stats.pending }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">处理中</div>
            <div class="stat-value primary">{{ stats.processing }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已解决</div>
            <div class="stat-value success">{{ stats.resolved }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已关闭</div>
            <div class="stat-value info">{{ stats.closed }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="queryParams" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="queryParams.keyword"
            placeholder="请求编号/客户名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="请求类型">
          <el-select v-model="queryParams.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="投诉" value="complaint" />
            <el-option label="建议" value="suggestion" />
            <el-option label="咨询" value="consultation" />
            <el-option label="售后" value="after_sales" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 100px">
            <el-option label="待处理" value="pending" />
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
        :data="serviceRequests"
        @selection-change="handleSelectionChange"
        stripe
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="请求编号" width="100" />
        <el-table-column prop="customerName" label="客户" width="120" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeMap[row.type]?.type">
              {{ typeMap[row.type]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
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
        <el-table-column prop="createTime" label="创建时间" width="160" />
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
                type="warning"
                size="small"
                :icon="Edit"
                @click="handleAssign(row)"
              >
                分配
              </el-button>
              <el-button
                v-if="row.status === 'pending' || row.status === 'processing'"
                type="success"
                size="small"
                :icon="Check"
                @click="handleProcess(row)"
              >
                处理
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
      v-model="assignDialogVisible"
      title="分配处理人"
      width="400px"
    >
      <el-form>
        <el-form-item label="选择处理人">
          <el-select v-model="handlerSelect" placeholder="请选择处理人" style="width: 100%">
            <el-option label="张三" :value="1" />
            <el-option label="李四" :value="2" />
            <el-option label="王五" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAssignConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-requests-page {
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

.stat-value.info {
  color: #909399;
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
</style>
