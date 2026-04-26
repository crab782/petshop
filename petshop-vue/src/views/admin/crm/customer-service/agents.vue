<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { CustomerServiceAgent, AgentQueryParams } from '@/api/admin/crm/customer-service'
import {
  getAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  updateAgentStatus
} from '@/api/admin/crm/customer-service'

const loading = ref(false)
const agents = ref<CustomerServiceAgent[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentAgent = ref<CustomerServiceAgent | null>(null)

const queryParams = reactive<AgentQueryParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: '',
  role: ''
})

const agentForm = reactive({
  username: '',
  password: '',
  realName: '',
  email: '',
  phone: '',
  role: 'agent',
  departmentId: undefined as number | undefined,
  skills: [] as string[],
  maxConcurrentTickets: 10
})

const statusMap: Record<string, { text: string; type: string }> = {
  active: { text: '在职', type: 'success' },
  inactive: { text: '停用', type: 'info' },
  leave: { text: '离职', type: 'danger' }
}

const roleMap: Record<string, { text: string; type: string }> = {
  agent: { text: '客服', type: '' },
  supervisor: { text: '主管', type: 'warning' },
  manager: { text: '经理', type: 'danger' }
}

const skillOptions = [
  '售前咨询',
  '售后支持',
  '投诉处理',
  '技术支持',
  '退款处理',
  '英语服务',
  'VIP 服务'
]

const fetchAgents = async () => {
  loading.value = true
  try {
    const response = await getAgents(queryParams)
    agents.value = response.data.data
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取客服列表失败')
    console.error('Error fetching agents:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchAgents()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.status = ''
  queryParams.role = ''
  queryParams.page = 1
  fetchAgents()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  fetchAgents()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.pageSize = pageSize
  queryParams.page = 1
  fetchAgents()
}

const handleAdd = () => {
  editMode.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (agent: CustomerServiceAgent) => {
  editMode.value = true
  currentAgent.value = agent
  agentForm.username = agent.username
  agentForm.realName = agent.realName
  agentForm.email = agent.email || ''
  agentForm.phone = agent.phone || ''
  agentForm.role = agent.role
  agentForm.departmentId = agent.departmentId
  agentForm.skills = agent.skills || []
  agentForm.maxConcurrentTickets = agent.maxConcurrentTickets || 10
  dialogVisible.value = true
}

const handleStatusChange = async (agent: CustomerServiceAgent, status: string) => {
  try {
    await ElMessageBox.confirm(`确定要将 ${agent.realName} 的状态改为${statusMap[status].text}吗？`, '提示', {
      type: 'warning'
    })

    await updateAgentStatus(agent.id, status)
    ElMessage.success('状态更新成功')
    fetchAgents()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
      console.error('Error updating agent status:', error)
    }
  }
}

const handleDelete = async (agent: CustomerServiceAgent) => {
  try {
    await ElMessageBox.confirm(`确定要删除客服 ${agent.realName} 吗？此操作不可恢复。`, '警告', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })

    await deleteAgent(agent.id)
    ElMessage.success('删除成功')
    fetchAgents()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting agent:', error)
    }
  }
}

const handleSubmit = async () => {
  if (!agentForm.username || !agentForm.realName) {
    ElMessage.warning('请填写必填项')
    return
  }

  if (!editMode.value && !agentForm.password) {
    ElMessage.warning('请输入密码')
    return
  }

  try {
    if (editMode.value && currentAgent.value) {
      await updateAgent(currentAgent.value.id, agentForm)
      ElMessage.success('更新成功')
    } else {
      await createAgent(agentForm)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchAgents()
  } catch (error) {
    ElMessage.error(editMode.value ? '更新失败' : '创建失败')
    console.error('Error saving agent:', error)
  }
}

const resetForm = () => {
  agentForm.username = ''
  agentForm.password = ''
  agentForm.realName = ''
  agentForm.email = ''
  agentForm.phone = ''
  agentForm.role = 'agent'
  agentForm.departmentId = undefined
  agentForm.skills = []
  agentForm.maxConcurrentTickets = 10
  currentAgent.value = null
}

const handleDialogClose = () => {
  resetForm()
}

onMounted(() => {
  fetchAgents()
})
</script>

<template>
  <div class="customer-service-agents">
    <el-card shadow="hover" class="filter-card">
      <div class="filter-section">
        <el-input
          v-model="queryParams.keyword"
          placeholder="搜索客服姓名、用户名"
          clearable
          style="width: 300px"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <i class="fas fa-search"></i>
          </template>
        </el-input>

        <el-select v-model="queryParams.status" placeholder="客服状态" clearable style="width: 150px">
          <el-option label="在职" value="active" />
          <el-option label="停用" value="inactive" />
          <el-option label="离职" value="leave" />
        </el-select>

        <el-select v-model="queryParams.role" placeholder="角色" clearable style="width: 150px">
          <el-option label="客服" value="agent" />
          <el-option label="主管" value="supervisor" />
          <el-option label="经理" value="manager" />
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
          <el-button type="success" @click="handleAdd">
            <i class="fas fa-plus"></i>
            添加客服
          </el-button>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="table-section" v-loading="loading">
        <el-table :data="agents" style="width: 100%" stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="realName" label="姓名" width="120" />
          <el-table-column prop="username" label="用户名" width="150" />
          <el-table-column prop="email" label="邮箱" width="180" />
          <el-table-column prop="phone" label="电话" width="130" />
          <el-table-column label="角色" width="100">
            <template #default="{ row }">
              <el-tag :type="roleMap[row.role]?.type">
                {{ roleMap[row.role]?.text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusMap[row.status]?.type">
                {{ statusMap[row.status]?.text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="departmentName" label="部门" width="120" />
          <el-table-column label="技能" min-width="200">
            <template #default="{ row }">
              <div class="skills-container">
                <el-tag
                  v-for="skill in (row.skills || []).slice(0, 3)"
                  :key="skill"
                  size="small"
                  style="margin-right: 4px"
                >
                  {{ skill }}
                </el-tag>
                <el-tag
                  v-if="(row.skills || []).length > 3"
                  size="small"
                  type="info"
                >
                  +{{ (row.skills || []).length - 3 }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="currentTickets" label="当前工单" width="100">
            <template #default="{ row }">
              {{ row.currentTickets || 0 }}/{{ row.maxConcurrentTickets || 10 }}
            </template>
          </el-table-column>
          <el-table-column prop="lastLoginAt" label="最后登录" width="160">
            <template #default="{ row }">
              {{ row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString('zh-CN') : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleEdit(row)">
                编辑
              </el-button>
              <el-dropdown trigger="click">
                <el-button type="primary" link size="small">
                  更多<i class="fas fa-caret-down"></i>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      v-if="row.status === 'active'"
                      @click="handleStatusChange(row, 'inactive')"
                    >
                      停用
                    </el-dropdown-item>
                    <el-dropdown-item
                      v-if="row.status !== 'active'"
                      @click="handleStatusChange(row, 'active')"
                    >
                      启用
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="handleDelete(row)">
                      删除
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

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑客服' : '添加客服'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form :model="agentForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名" required>
              <el-input
                v-model="agentForm.username"
                placeholder="请输入用户名"
                :disabled="editMode"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="密码" :required="!editMode">
              <el-input
                v-model="agentForm.password"
                type="password"
                placeholder="请输入密码"
                :disabled="editMode"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" required>
              <el-input v-model="agentForm.realName" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色" required>
              <el-select v-model="agentForm.role" placeholder="请选择角色" style="width: 100%">
                <el-option label="客服" value="agent" />
                <el-option label="主管" value="supervisor" />
                <el-option label="经理" value="manager" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="agentForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电话">
              <el-input v-model="agentForm.phone" placeholder="请输入电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="最大并发工单">
          <el-input-number
            v-model="agentForm.maxConcurrentTickets"
            :min="1"
            :max="50"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="技能标签">
          <el-select
            v-model="agentForm.skills"
            multiple
            placeholder="请选择技能标签"
            style="width: 100%"
          >
            <el-option
              v-for="skill in skillOptions"
              :key="skill"
              :label="skill"
              :value="skill"
            />
          </el-select>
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
.customer-service-agents {
  padding: 20px;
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

.skills-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 600;
}

:deep(.el-tag) {
  border-radius: 4px;
}

:deep(.el-dialog__body) {
  max-height: 600px;
  overflow-y: auto;
}
</style>
