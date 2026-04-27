<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Plus, Edit, Delete, View } from '@element-plus/icons-vue'

interface ApprovalProcess {
  id: number
  name: string
  type: string
  status: 'active' | 'inactive'
  steps: number
  description: string
  created_at: string
}

const loading = ref(false)
const searchForm = ref({
  name: '',
  type: '',
  status: ''
})

const tableData = ref<ApprovalProcess[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const editMode = ref(false)
const currentForm = ref({
  name: '',
  type: '',
  status: 'active',
  description: '',
  steps: 1
})

const processTypes = [
  { label: '请假审批', value: 'leave' },
  { label: '报销审批', value: 'reimbursement' },
  { label: '采购审批', value: 'purchase' },
  { label: '合同审批', value: 'contract' },
  { label: '用印审批', value: 'seal' },
  { label: '出差审批', value: 'business_trip' }
]

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        name: '员工请假审批流程',
        type: 'leave',
        status: 'active',
        steps: 3,
        description: '适用于员工请假申请',
        created_at: '2024-01-15 10:30:00'
      },
      {
        id: 2,
        name: '费用报销审批流程',
        type: 'reimbursement',
        status: 'active',
        steps: 4,
        description: '适用于各类费用报销',
        created_at: '2024-01-20 14:20:00'
      },
      {
        id: 3,
        name: '采购申请审批流程',
        type: 'purchase',
        status: 'active',
        steps: 5,
        description: '适用于物资采购申请',
        created_at: '2024-02-01 09:15:00'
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
    name: '',
    type: '',
    status: ''
  }
  loadTableData()
}

const handleAdd = () => {
  editMode.value = false
  currentForm.value = {
    name: '',
    type: '',
    status: 'active',
    description: '',
    steps: 1
  }
  dialogVisible.value = true
}

const handleEdit = (row: ApprovalProcess) => {
  editMode.value = true
  currentForm.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row: ApprovalProcess) => {
  // 删除逻辑
  console.log('删除:', row)
}

const handleSubmit = () => {
  dialogVisible.value = false
  loadTableData()
}

const getStatusTag = (status: string) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusText = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="approval-process-container">
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="流程名称">
          <el-input v-model="searchForm.name" placeholder="请输入流程名称" clearable />
        </el-form-item>
        <el-form-item label="流程类型">
          <el-select v-model="searchForm.type" placeholder="请选择流程类型" clearable>
            <el-option
              v-for="item in processTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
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
          <span>审批流程列表</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">新增流程</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="流程名称" min-width="200" />
        <el-table-column prop="type" label="流程类型" width="120">
          <template #default="{ row }">
            {{ processTypes.find(t => t.value === row.type)?.label || row.type }}
          </template>
        </el-table-column>
        <el-table-column prop="steps" label="审批步骤" width="100" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text>查看</el-button>
            <el-button type="primary" :icon="Edit" size="small" text @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" :icon="Delete" size="small" text @click="handleDelete(row)">删除</el-button>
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

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑审批流程' : '新增审批流程'"
      width="600px"
    >
      <el-form :model="currentForm" label-width="100px">
        <el-form-item label="流程名称" required>
          <el-input v-model="currentForm.name" placeholder="请输入流程名称" />
        </el-form-item>
        <el-form-item label="流程类型" required>
          <el-select v-model="currentForm.type" placeholder="请选择流程类型">
            <el-option
              v-for="item in processTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" required>
          <el-radio-group v-model="currentForm.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批步骤" required>
          <el-input-number v-model="currentForm.steps" :min="1" :max="10" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="currentForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入流程描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.approval-process-container {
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
