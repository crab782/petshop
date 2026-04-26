<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getProcessList,
  createProcess,
  updateProcess,
  deleteProcess,
  updateProcessStatus,
  type ApprovalProcess,
  type ApprovalProcessNode,
  type ProcessQuery
} from '@/api/admin/oa'
import { Plus, Edit, Delete, Search, Refresh, Check, Close } from '@element-plus/icons-vue'

const loading = ref(false)
const processList = ref<ApprovalProcess[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const selectedRows = ref<ApprovalProcess[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formData = ref({
  name: '',
  code: '',
  type: '',
  description: '',
  nodes: [] as ApprovalProcessNode[]
})

const typeMap: Record<string, { label: string; type: string }> = {
  leave: { label: '请假', type: 'success' },
  expense: { label: '报销', type: 'primary' },
  purchase: { label: '采购', type: 'warning' },
  contract: { label: '合同', type: 'danger' },
  overtime: { label: '加班', type: 'info' },
  trip: { label: '出差', type: '' },
  other: { label: '其他', type: 'info' }
}

const statusMap: Record<string, { label: string; type: string }> = {
  active: { label: '启用', type: 'success' },
  inactive: { label: '禁用', type: 'info' }
}

const filteredProcesses = computed(() => {
  let result = processList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query)
    )
  }

  if (typeFilter.value) {
    result = result.filter(item => item.type === typeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  return result
})

const paginatedProcesses = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredProcesses.value.slice(start, end)
})

const loadProcesses = async () => {
  loading.value = true
  try {
    const params: ProcessQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (typeFilter.value) params.type = typeFilter.value
    if (statusFilter.value) params.status = statusFilter.value

    const response = await getProcessList(params)
    processList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载流程列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadProcesses()
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
  loadProcesses()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadProcesses()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadProcesses()
}

const handleSelectionChange = (rows: ApprovalProcess[]) => {
  selectedRows.value = rows
}

const handleAdd = () => {
  dialogTitle.value = '新增流程'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    name: '',
    code: '',
    type: '',
    description: '',
    nodes: []
  }
  dialogVisible.value = true
}

const handleEdit = (row: ApprovalProcess) => {
  dialogTitle.value = '编辑流程'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    name: row.name,
    code: row.code,
    type: row.type,
    description: row.description || '',
    nodes: [...row.nodes]
  }
  dialogVisible.value = true
}

const handleDelete = async (row: ApprovalProcess) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除流程 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteProcess(row.id)
    ElMessage.success('删除成功')
    loadProcesses()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleStatusChange = async (row: ApprovalProcess) => {
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'

  try {
    await ElMessageBox.confirm(
      `确定要${action}流程 "${row.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await updateProcessStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadProcesses()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleSave = async () => {
  if (!formData.value.name.trim()) {
    ElMessage.warning('请输入流程名称')
    return
  }
  if (!formData.value.code.trim()) {
    ElMessage.warning('请输入流程编码')
    return
  }
  if (!formData.value.type) {
    ElMessage.warning('请选择流程类型')
    return
  }

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateProcess(currentId.value, formData.value)
      ElMessage.success('更新成功')
    } else {
      await createProcess(formData.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadProcesses()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const addNode = () => {
  formData.value.nodes.push({
    nodeId: Date.now(),
    name: '新节点',
    type: 'approver',
    approverType: 'user',
    approverIds: [],
    sort: formData.value.nodes.length
  })
}

const removeNode = (index: number) => {
  formData.value.nodes.splice(index, 1)
  formData.value.nodes.forEach((node, i) => {
    node.sort = i
  })
}

onMounted(() => {
  loadProcesses()
})
</script>

<template>
  <div class="approval-process-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>审批流程配置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入流程名称或编码"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="流程类型">
          <el-select
            v-model="typeFilter"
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
        <el-form-item label="状态">
          <el-select
            v-model="statusFilter"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="全部状态" value="" />
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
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
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button
              type="primary"
              @click="handleAdd"
              :disabled="selectedRows.length > 0"
            >
              <el-icon><Plus /></el-icon> 新增流程
            </el-button>
          </div>
          <div class="header-right" v-if="selectedRows.length > 0">
            <span class="selected-count">已选择 {{ selectedRows.length }} 项</span>
          </div>
        </div>
      </template>

      <el-table
        :data="paginatedProcesses"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="流程 ID" width="80" />
        <el-table-column prop="name" label="流程名称" min-width="150" />
        <el-table-column prop="code" label="流程编码" width="120" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeMap[row.type]?.type || 'info'" size="small">
              {{ typeMap[row.type]?.label || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="节点数" width="80">
          <template #default="{ row }">
            {{ row.nodes.length }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="statusMap[row.status]?.type || 'info'"
              size="small"
            >
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'inactive'"
              type="success"
              size="small"
              @click="handleStatusChange(row)"
            >
              <el-icon><Check /></el-icon> 启用
            </el-button>
            <el-button
              v-else
              type="warning"
              size="small"
              @click="handleStatusChange(row)"
            >
              <el-icon><Close /></el-icon> 禁用
            </el-button>
            <el-button type="primary" size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon> 删除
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

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form :model="formData" label-width="100px">
        <el-form-item label="流程名称">
          <el-input
            v-model="formData.name"
            placeholder="请输入流程名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="流程编码">
          <el-input
            v-model="formData.code"
            placeholder="请输入流程编码（如：LEAVE_001）"
            maxlength="50"
          />
        </el-form-item>
        <el-form-item label="流程类型">
          <el-select v-model="formData.type" placeholder="请选择流程类型" style="width: 100%">
            <el-option label="请假" value="leave" />
            <el-option label="报销" value="expense" />
            <el-option label="采购" value="purchase" />
            <el-option label="合同" value="contract" />
            <el-option label="加班" value="overtime" />
            <el-option label="出差" value="trip" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="流程描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入流程描述"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="审批节点">
          <div class="node-list">
            <div v-for="(node, index) in formData.nodes" :key="node.nodeId" class="node-item">
              <div class="node-header">
                <span class="node-title">节点 {{ index + 1 }}: {{ node.name }}</span>
                <el-button
                  type="danger"
                  size="small"
                  @click="removeNode(index)"
                  :disabled="formData.nodes.length === 1"
                >
                  删除
                </el-button>
              </div>
              <el-form :inline="true">
                <el-form-item label="节点名称">
                  <el-input v-model="node.name" placeholder="节点名称" style="width: 150px" />
                </el-form-item>
                <el-form-item label="节点类型">
                  <el-select v-model="node.type" placeholder="类型" style="width: 120px">
                    <el-option label="审批人" value="approver" />
                    <el-option label="抄送" value="cc" />
                  </el-select>
                </el-form-item>
                <el-form-item label="审批人类型">
                  <el-select v-model="node.approverType" placeholder="类型" style="width: 120px">
                    <el-option label="用户" value="user" />
                    <el-option label="角色" value="role" />
                    <el-option label="部门" value="department" />
                    <el-option label="主管" value="manager" />
                  </el-select>
                </el-form-item>
              </el-form>
            </div>
            <el-button type="primary" @click="addNode" style="margin-top: 10px">
              <el-icon><Plus /></el-icon> 添加节点
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.approval-process-management {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  gap: 10px;
}

.header-right {
  display: flex;
  align-items: center;
}

.selected-count {
  color: #409eff;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.node-list {
  width: 100%;
}

.node-item {
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
  background-color: #fafafa;
}

.node-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.node-title {
  font-weight: bold;
  color: #303133;
}
</style>
