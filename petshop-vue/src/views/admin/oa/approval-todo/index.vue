<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Check, Close, View } from '@element-plus/icons-vue'

interface ApprovalTask {
  id: number
  title: string
  applicant: string
  department: string
  type: string
  priority: 'low' | 'medium' | 'high'
  submitTime: string
  deadline: string
  currentStep: string
  status: 'pending' | 'processing'
}

const loading = ref(false)
const searchForm = ref({
  title: '',
  type: '',
  priority: '',
  status: ''
})

const tableData = ref<ApprovalTask[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const approvalTypes = [
  { label: '请假审批', value: 'leave' },
  { label: '报销审批', value: 'reimbursement' },
  { label: '采购审批', value: 'purchase' },
  { label: '合同审批', value: 'contract' },
  { label: '用印审批', value: 'seal' },
  { label: '出差审批', value: 'business_trip' }
]

const priorityMap: Record<string, any> = {
  low: { type: 'info', text: '低' },
  medium: { type: 'warning', text: '中' },
  high: { type: 'danger', text: '高' }
}

const statusMap: Record<string, any> = {
  pending: { type: 'warning', text: '待处理' },
  processing: { type: 'primary', text: '处理中' }
}

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        title: '张三的请假申请',
        applicant: '张三',
        department: '技术部',
        type: 'leave',
        priority: 'medium',
        submitTime: '2024-03-25 10:30:00',
        deadline: '2024-03-27 18:00:00',
        currentStep: '部门经理审批',
        status: 'pending'
      },
      {
        id: 2,
        title: '李四的报销申请',
        applicant: '李四',
        department: '市场部',
        type: 'reimbursement',
        priority: 'high',
        submitTime: '2024-03-25 14:20:00',
        deadline: '2024-03-26 18:00:00',
        currentStep: '财务审批',
        status: 'processing'
      },
      {
        id: 3,
        title: '王五的采购申请',
        applicant: '王五',
        department: '行政部',
        type: 'purchase',
        priority: 'low',
        submitTime: '2024-03-24 09:15:00',
        deadline: '2024-03-28 18:00:00',
        currentStep: '总经理审批',
        status: 'pending'
      }
    ]
    pagination.value.total = tableData.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    title: '',
    type: '',
    priority: '',
    status: ''
  }
  loadTableData()
}

const handleApprove = (row: ApprovalTask) => {
  console.log('批准:', row)
}

const handleReject = (row: ApprovalTask) => {
  console.log('拒绝:', row)
}

const handleView = (row: ApprovalTask) => {
  console.log('查看:', row)
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="approval-todo-container">
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="标题">
          <el-input v-model="searchForm.title" placeholder="请输入标题" clearable />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option
              v-for="item in approvalTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="请选择优先级" clearable>
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Search" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>我的待办审批</span>
          <el-tag type="danger">待处理：{{ tableData.filter(t => t.status === 'pending').length }}</el-tag>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe highlight-current-row>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="department" label="部门" width="100" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            {{ approvalTypes.find(t => t.value === row.type)?.label || row.type }}
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="priorityMap[row.priority]?.type" size="small">
              {{ priorityMap[row.priority]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="currentStep" label="当前步骤" min-width="150" />
        <el-table-column prop="deadline" label="截止时间" width="160">
          <template #default="{ row }">
            <span :class="{ 'text-danger': new Date(row.deadline) < new Date() }">
              {{ row.deadline }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text @click="handleView(row)">查看</el-button>
            <el-button type="success" :icon="Check" size="small" text @click="handleApprove(row)">批准</el-button>
            <el-button type="danger" :icon="Close" size="small" text @click="handleReject(row)">拒绝</el-button>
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
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.approval-todo-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
