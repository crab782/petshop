<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, View } from '@element-plus/icons-vue'

interface ApprovalRecord {
  id: number
  title: string
  applicant: string
  department: string
  type: string
  result: 'approved' | 'rejected'
  handleTime: string
  opinion: string
  currentStep: string
}

const loading = ref(false)
const searchForm = ref({
  title: '',
  type: '',
  result: '',
  dateRange: []
})

const tableData = ref<ApprovalRecord[]>([])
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

const resultMap: Record<string, any> = {
  approved: { type: 'success', text: '已批准' },
  rejected: { type: 'danger', text: '已拒绝' }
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
        result: 'approved',
        handleTime: '2024-03-20 15:30:00',
        opinion: '同意',
        currentStep: '部门经理审批'
      },
      {
        id: 2,
        title: '李四的报销申请',
        applicant: '李四',
        department: '市场部',
        type: 'reimbursement',
        result: 'approved',
        handleTime: '2024-03-19 10:20:00',
        opinion: '已审核通过',
        currentStep: '财务审批'
      },
      {
        id: 3,
        title: '王五的采购申请',
        applicant: '王五',
        department: '行政部',
        type: 'purchase',
        result: 'rejected',
        handleTime: '2024-03-18 16:15:00',
        opinion: '预算不足，请重新申请',
        currentStep: '总经理审批'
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
    result: '',
    dateRange: []
  }
  loadTableData()
}

const handleView = (row: ApprovalRecord) => {
  console.log('查看:', row)
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="approval-done-container">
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
        <el-form-item label="结果">
          <el-select v-model="searchForm.result" placeholder="请选择结果" clearable>
            <el-option label="已批准" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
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
          <span>已办审批记录</span>
          <div>
            <el-tag type="success" class="mr-2">已批准：{{ tableData.filter(t => t.result === 'approved').length }}</el-tag>
            <el-tag type="danger">已拒绝：{{ tableData.filter(t => t.result === 'rejected').length }}</el-tag>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="department" label="部门" width="100" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            {{ approvalTypes.find(t => t.value === row.type)?.label || row.type }}
          </template>
        </el-table-column>
        <el-table-column prop="result" label="审批结果" width="100">
          <template #default="{ row }">
            <el-tag :type="resultMap[row.result]?.type">
              {{ resultMap[row.result]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="currentStep" label="处理步骤" min-width="150" />
        <el-table-column prop="opinion" label="审批意见" min-width="200" show-overflow-tooltip />
        <el-table-column prop="handleTime" label="处理时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text @click="handleView(row)">查看</el-button>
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
.approval-done-container {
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
