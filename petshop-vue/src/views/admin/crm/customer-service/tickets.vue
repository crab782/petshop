<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type {
  CustomerServiceTicket,
  TicketQueryParams,
  PaginationResponse
} from '@/api/admin/crm/customer-service'
import {
  getTickets,
  getTicketStats,
  assignTicket,
  updateTicketStatus,
  exportTickets
} from '@/api/admin/crm/customer-service'
import { useCustomerServiceStore } from '@/stores/crm/customer-service'

const router = useRouter()
const customerServiceStore = useCustomerServiceStore()

const loading = ref(false)
const exportLoading = ref(false)
const tickets = ref<CustomerServiceTicket[]>([])
const total = ref(0)
const stats = ref<any>({})

const queryParams = reactive<TicketQueryParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: '',
  type: '',
  priority: ''
})

const dialogVisible = ref(false)
const currentTicket = ref<CustomerServiceTicket | null>(null)
const assignForm = reactive({
  agentId: 0,
  note: ''
})
const processForm = reactive({
  status: '',
  note: ''
})

const statusMap: Record<string, { text: string; type: string }> = {
  pending: { text: '待处理', type: 'warning' },
  assigned: { text: '已分配', type: 'info' },
  processing: { text: '处理中', type: 'primary' },
  resolved: { text: '已解决', type: 'success' },
  closed: { text: '已关闭', type: 'info' }
}

const priorityMap: Record<string, { text: string; type: string }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: 'warning' },
  high: { text: '高', type: 'danger' },
  urgent: { text: '紧急', type: 'danger' }
}

const typeMap: Record<string, { text: string; type: string }> = {
  consultation: { text: '咨询', type: '' },
  complaint: { text: '投诉', type: 'danger' },
  suggestion: { text: '建议', type: 'success' },
  refund: { text: '退款', type: 'warning' },
  other: { text: '其他', type: 'info' }
}

const fetchTickets = async () => {
  loading.value = true
  try {
    const response = await getTickets(queryParams)
    tickets.value = response.data.data
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取工单列表失败')
    console.error('Error fetching tickets:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const response = await getTicketStats()
    stats.value = response.data
    customerServiceStore.setStats(response.data)
  } catch (error) {
    console.error('Error fetching stats:', error)
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchTickets()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.status = ''
  queryParams.type = ''
  queryParams.priority = ''
  queryParams.page = 1
  fetchTickets()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  fetchTickets()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.pageSize = pageSize
  queryParams.page = 1
  fetchTickets()
}

const handleViewDetail = (ticket: CustomerServiceTicket) => {
  router.push(`/admin/crm/tickets/${ticket.id}`)
}

const handleAssign = (ticket: CustomerServiceTicket) => {
  currentTicket.value = ticket
  assignForm.agentId = 0
  assignForm.note = ''
  dialogVisible.value = true
}

const handleSubmitAssign = async () => {
  if (!assignForm.agentId) {
    ElMessage.warning('请选择客服人员')
    return
  }

  if (!currentTicket.value) return

  try {
    await assignTicket(currentTicket.value.id, assignForm)
    ElMessage.success('工单分配成功')
    dialogVisible.value = false
    fetchTickets()
    fetchStats()
  } catch (error) {
    ElMessage.error('工单分配失败')
    console.error('Error assigning ticket:', error)
  }
}

const handleStatusChange = async (ticket: CustomerServiceTicket, status: string) => {
  try {
    await ElMessageBox.confirm(`确定要将工单状态改为${statusMap[status].text}吗？`, '提示', {
      type: 'warning'
    })

    await updateTicketStatus(ticket.id, { status, note: '手动变更状态' })
    ElMessage.success('状态更新成功')
    fetchTickets()
    fetchStats()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
      console.error('Error updating status:', error)
    }
  }
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const response = await exportTickets(queryParams)
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `工单列表_${new Date().toISOString().split('T')[0]}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
    console.error('Error exporting tickets:', error)
  } finally {
    exportLoading.value = false
  }
}

const handleUnassignedClick = () => {
  queryParams.status = 'pending'
  fetchTickets()
}

onMounted(() => {
  fetchTickets()
  fetchStats()
})
</script>

<template>
  <div class="customer-service-tickets">
    <div class="stats-section">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-blue-500/20">
                <i class="fas fa-ticket-alt text-blue-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalTickets || 0 }}</div>
                <div class="stat-label">总工单数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-orange-500/20">
                <i class="fas fa-clock text-orange-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.pendingTickets || 0 }}</div>
                <div class="stat-label">待处理</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card" @click="handleUnassignedClick" style="cursor: pointer">
            <div class="stat-content">
              <div class="stat-icon bg-red-500/20">
                <i class="fas fa-exclamation-triangle text-red-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.unassignedTickets || 0 }}</div>
                <div class="stat-label">未分配</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-green-500/20">
                <i class="fas fa-smile text-green-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.satisfactionRate || 0 }}%</div>
                <div class="stat-label">满意度</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-card shadow="hover" class="filter-card">
      <div class="filter-section">
        <el-input
          v-model="queryParams.keyword"
          placeholder="搜索工单号、用户信息"
          clearable
          style="width: 300px"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <i class="fas fa-search"></i>
          </template>
        </el-input>

        <el-select v-model="queryParams.status" placeholder="工单状态" clearable style="width: 150px">
          <el-option label="待处理" value="pending" />
          <el-option label="已分配" value="assigned" />
          <el-option label="处理中" value="processing" />
          <el-option label="已解决" value="resolved" />
          <el-option label="已关闭" value="closed" />
        </el-select>

        <el-select v-model="queryParams.type" placeholder="工单类型" clearable style="width: 150px">
          <el-option label="咨询" value="consultation" />
          <el-option label="投诉" value="complaint" />
          <el-option label="建议" value="suggestion" />
          <el-option label="退款" value="refund" />
          <el-option label="其他" value="other" />
        </el-select>

        <el-select v-model="queryParams.priority" placeholder="优先级" clearable style="width: 150px">
          <el-option label="低" value="low" />
          <el-option label="中" value="medium" />
          <el-option label="高" value="high" />
          <el-option label="紧急" value="urgent" />
        </el-select>

        <div class="filter-actions">
          <el-button type="primary" @click="handleSearch">
            <i class="fas fa-search"></i>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <i class="fas fa-redo"></i>
            重置
          </el-button>
          <el-button :loading="exportLoading" @click="handleExport">
            <i class="fas fa-download"></i>
            导出
          </el-button>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="table-section" v-loading="loading">
        <el-table :data="tickets" style="width: 100%" stripe>
          <el-table-column prop="ticketNo" label="工单号" width="140" />
          <el-table-column prop="userName" label="用户" width="120" />
          <el-table-column prop="subject" label="主题" min-width="200" />
          <el-table-column label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="typeMap[row.type]?.type" size="small">
                {{ typeMap[row.type]?.text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="100">
            <template #default="{ row }">
              <el-tag :type="priorityMap[row.priority]?.type" size="small">
                {{ priorityMap[row.priority]?.text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusMap[row.status]?.type" size="small">
                {{ statusMap[row.status]?.text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="agentName" label="客服" width="100">
            <template #default="{ row }">
              {{ row.agentName || '未分配' }}
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="160">
            <template #default="{ row }">
              {{ new Date(row.createdAt).toLocaleString('zh-CN') }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleViewDetail(row)">
                详情
              </el-button>
              <el-button
                v-if="row.status === 'pending'"
                type="success"
                link
                size="small"
                @click="handleAssign(row)"
              >
                分配
              </el-button>
              <el-dropdown trigger="click" @command="(command) => handleStatusChange(row, command)">
                <el-button type="primary" link size="small">
                  更多<i class="fas fa-caret-down"></i>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="processing" :disabled="row.status !== 'assigned'">
                      开始处理
                    </el-dropdown-item>
                    <el-dropdown-item command="resolved" :disabled="row.status !== 'processing'">
                      标记解决
                    </el-dropdown-item>
                    <el-dropdown-item command="closed" :disabled="!['resolved', 'processing'].includes(row.status)">
                      关闭工单
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-section">
          <el-pagination
            v-model:current-page="queryParams.page"
            v-model:page-size="queryParams.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handlePageSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" title="分配工单" width="500px">
      <el-form :model="assignForm" label-width="80px">
        <el-form-item label="客服人员" required>
          <el-select v-model="assignForm.agentId" placeholder="请选择客服人员" style="width: 100%">
            <el-option label="客服 A" :value="1" />
            <el-option label="客服 B" :value="2" />
            <el-option label="客服 C" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="assignForm.note" type="textarea" :rows="3" placeholder="分配说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitAssign">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.customer-service-tickets {
  padding: 20px;
}

.stats-section {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.filter-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.filter-section {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.filter-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.table-card {
  border-radius: 8px;
}

.table-section {
  min-height: 400px;
}

.pagination-section {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 600;
}

:deep(.el-tag) {
  border-radius: 4px;
}
</style>
