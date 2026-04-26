<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getTodoList,
  approve,
  reject,
  getInstanceRecords,
  type ApprovalTodo,
  type ApprovalRecord,
  type TodoQuery
} from '@/api/admin/oa'
import { Search, Refresh, View, Check, Close } from '@element-plus/icons-vue'

const loading = ref(false)
const todoList = ref<ApprovalTodo[]>([])
const searchQuery = ref('')
const processTypeFilter = ref('')
const priorityFilter = ref('')
const selectedRow = ref<ApprovalTodo | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const approvalDialogVisible = ref(false)
const currentTodo = ref<ApprovalTodo | null>(null)
const approvalAction = ref<'approve' | 'reject'>('approve')
const approvalOpinion = ref('')
const approvalRecords = ref<ApprovalRecord[]>([])

const typeMap: Record<string, { label: string; type: string }> = {
  leave: { label: '请假', type: 'success' },
  expense: { label: '报销', type: 'primary' },
  purchase: { label: '采购', type: 'warning' },
  contract: { label: '合同', type: 'danger' },
  overtime: { label: '加班', type: 'info' },
  trip: { label: '出差', type: '' },
  other: { label: '其他', type: 'info' }
}

const priorityMap: Record<string, { label: string; type: string }> = {
  low: { label: '低', type: 'info' },
  medium: { label: '中', type: '' },
  high: { label: '高', type: 'warning' },
  urgent: { label: '紧急', type: 'danger' }
}

const filteredTodos = computed(() => {
  let result = todoList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.processName.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query) ||
      item.reason.toLowerCase().includes(query)
    )
  }

  if (processTypeFilter.value) {
    result = result.filter(item => item.processName.includes(typeMap[processTypeFilter.value]?.label || ''))
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  return result
})

const paginatedTodos = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredTodos.value.slice(start, end)
})

const loadTodos = async () => {
  loading.value = true
  try {
    const params: TodoQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (processTypeFilter.value) params.processType = processTypeFilter.value
    if (priorityFilter.value) params.priority = priorityFilter.value

    const response = await getTodoList(params)
    todoList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载待办审批失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTodos()
}

const handleReset = () => {
  searchQuery.value = ''
  processTypeFilter.value = ''
  priorityFilter.value = ''
  pagination.value.current = 1
  loadTodos()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTodos()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTodos()
}

const handleViewDetail = async (row: ApprovalTodo) => {
  currentTodo.value = row
  try {
    const records = await getInstanceRecords(row.instanceId)
    approvalRecords.value = records
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载审批记录失败')
  }
}

const handleApprove = (row: ApprovalTodo) => {
  currentTodo.value = row
  approvalAction.value = 'approve'
  approvalOpinion.value = ''
  approvalDialogVisible.value = true
}

const handleReject = (row: ApprovalTodo) => {
  currentTodo.value = row
  approvalAction.value = 'reject'
  approvalOpinion.value = ''
  approvalDialogVisible.value = true
}

const submitApproval = async () => {
  if (!currentTodo.value) return

  try {
    if (approvalAction.value === 'reject' && !approvalOpinion.value.trim()) {
      ElMessage.warning('请输入拒绝原因')
      return
    }

    if (approvalAction.value === 'approve') {
      await approve(currentTodo.value.instanceId, 0, { opinion: approvalOpinion.value })
      ElMessage.success('审批通过')
    } else {
      await reject(currentTodo.value.instanceId, 0, { opinion: approvalOpinion.value })
      ElMessage.success('已拒绝')
    }

    approvalDialogVisible.value = false
    loadTodos()
  } catch (error) {
    ElMessage.error('审批操作失败')
  }
}

onMounted(() => {
  loadTodos()
})
</script>

<template>
  <div class="approval-todo">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>我的待办审批</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入流程名称、申请人或事由"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="流程类型">
          <el-select
            v-model="processTypeFilter"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="全部类型" value="" />
            <el-option label="请假" value="leave" />
            <el-option label="报销" value="expense" />
            <el-option label="采购" value="purchase" />
            <el-option label="合同" value="contract" />
            <el-option label="加班" value="overtime" />
            <el-option label="出差" value="trip" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="紧急程度">
          <el-select
            v-model="priorityFilter"
            placeholder="全部程度"
            clearable
            style="width: 120px"
          >
            <el-option label="全部程度" value="" />
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedTodos"
        v-loading="loading"
        stripe
        style="width: 100%"
        highlight-current-row
      >
        <el-table-column prop="id" label="待办 ID" width="80" />
        <el-table-column prop="processName" label="流程名称" min-width="150" />
        <el-table-column prop="applicantName" label="申请人" width="120" />
        <el-table-column prop="applicantDepartment" label="部门" width="120" />
        <el-table-column prop="reason" label="事由" min-width="200" />
        <el-table-column prop="priority" label="紧急程度" width="100">
          <template #default="{ row }">
            <el-tag :type="priorityMap[row.priority]?.type || 'info'" size="small">
              {{ priorityMap[row.priority]?.label || row.priority }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="deadline" label="截止时间" width="180" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(row)"
            >
              <el-icon><View /></el-icon> 详情
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="handleApprove(row)"
            >
              <el-icon><Check /></el-icon> 通过
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleReject(row)"
            >
              <el-icon><Close /></el-icon> 拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="审批详情"
      width="800px"
    >
      <el-descriptions v-if="currentTodo" :column="2" border>
        <el-descriptions-item label="流程名称">{{ currentTodo.processName }}</el-descriptions-item>
        <el-descriptions-item label="申请人">{{ currentTodo.applicantName }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ currentTodo.applicantDepartment || '-' }}</el-descriptions-item>
        <el-descriptions-item label="紧急程度">
          <el-tag :type="priorityMap[currentTodo.priority]?.type || 'info'" size="small">
            {{ priorityMap[currentTodo.priority]?.label || currentTodo.priority }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ currentTodo.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="截止时间" :span="2">{{ currentTodo.deadline || '-' }}</el-descriptions-item>
        <el-descriptions-item label="事由" :span="2">{{ currentTodo.reason }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>审批记录</el-divider>
      <el-timeline v-if="approvalRecords.length > 0">
        <el-timeline-item
          v-for="(record, index) in approvalRecords"
          :key="record.id"
          :timestamp="record.operatedAt"
          placement="top"
          :type="record.action === 'approve' ? 'success' : record.action === 'reject' ? 'danger' : 'info'"
        >
          <el-card>
            <p><strong>{{ record.nodeName }}</strong> - {{ record.operatorName }}</p>
            <p>{{ record.action === 'approve' ? '同意' : record.action === 'reject' ? '拒绝' : '转交' }}</p>
            <p v-if="record.opinion">意见：{{ record.opinion }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无审批记录" />
    </el-dialog>

    <!-- 审批操作对话框 -->
    <el-dialog
      v-model="approvalDialogVisible"
      :title="approvalAction === 'approve' ? '审批通过' : '审批拒绝'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-alert
        :title="approvalAction === 'approve' ? '确认要通过此审批吗？' : '确认要拒绝此审批吗？'"
        :type="approvalAction === 'approve' ? 'success' : 'warning'"
        show-icon
        :closable="false"
      />
      <el-form :model="{ opinion: approvalOpinion }" label-width="80px" style="margin-top: 20px">
        <el-form-item :label="approvalAction === 'approve' ? '审批意见' : '拒绝原因'" required>
          <el-input
            v-model="approvalOpinion"
            type="textarea"
            :placeholder="approvalAction === 'approve' ? '请输入审批意见（可选）' : '请输入拒绝原因'"
            :rows="4"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approvalDialogVisible = false">取消</el-button>
        <el-button
          :type="approvalAction === 'approve' ? 'success' : 'danger'"
          @click="submitApproval"
        >
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.approval-todo {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
