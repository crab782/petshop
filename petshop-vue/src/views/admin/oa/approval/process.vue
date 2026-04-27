<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View, Setting, Check, Close, ArrowUp, ArrowDown } from '@element-plus/icons-vue'

const router = useRouter()

const loading = ref(false)
const processList = ref<any[]>([])
const searchQuery = ref('')
const selectedProcesses = ref<any[]>([])
const filterStatus = ref<'all' | 'enabled' | 'disabled'>('all')
const filterType = ref<string>('all')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredProcesses = ref<any[]>([])

const showProcessDialog = ref(false)
const showNodeDialog = ref(false)
const isEditProcess = ref(false)
const currentProcess = ref<any>({
  id: null,
  processName: '',
  processCode: '',
  processType: 'other',
  description: '',
  icon: '',
  status: 'enabled',
  approvalMode: 'serial',
  timeoutHours: 72,
  timeoutAction: 'remind',
  allowRevoke: true,
  allowDelegate: true,
  visibleScope: 'all'
})

const currentNode = ref<any>({
  id: null,
  processId: null,
  nodeName: '',
  nodeType: 'approver',
  nodeOrder: 1,
  approvalLevel: 1,
  approverType: 'specified_person',
  approverIds: [] as number[],
  approverNames: [] as string[],
  roleIds: [],
  departmentIds: [],
  needAllAgree: true,
  autoPassCondition: 'all_agree',
  timeoutHours: null as number | null,
  reminderHours: 24,
  status: 'enabled'
})

const processNodes = ref<any[]>([])

const processTypes = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '报销审批' },
  { value: 'purchase', label: '采购审批' },
  { value: 'contract', label: '合同审批' },
  { value: 'overtime', label: '加班审批' },
  { value: 'trip', label: '出差审批' },
  { value: 'other', label: '其他审批' }
]

const approvalModes = [
  { value: 'serial', label: '串行审批' },
  { value: 'parallel', label: '并行审批' },
  { value: 'hybrid', label: '混合审批' }
]

const timeoutActions = [
  { value: 'auto_pass', label: '自动通过' },
  { value: 'auto_reject', label: '自动拒绝' },
  { value: 'remind', label: '提醒' }
]

const approverTypes = [
  { value: 'specified_person', label: '指定人员' },
  { value: 'specified_role', label: '指定角色' },
  { value: 'department_head', label: '部门负责人' },
  { value: 'admin', label: '管理员' }
]

const filteredProcessesList = computed(() => {
  let result = processList.value
  
  if (filterStatus.value !== 'all') {
    result = result.filter(p => p.status === filterStatus.value)
  }
  
  if (filterType.value !== 'all') {
    result = result.filter(p => p.processType === filterType.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(p =>
      p.processName.toLowerCase().includes(query) ||
      p.processCode.toLowerCase().includes(query)
    )
  }
  
  return result
})

const handleSearch = () => {
  filteredProcesses.value = filteredProcessesList.value
  pagination.value.total = filteredProcesses.value.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterStatus.value = 'all'
  filterType.value = 'all'
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: any[]) => {
  selectedProcesses.value = selection
}

const handleAddProcess = () => {
  isEditProcess.value = false
  currentProcess.value = {
    id: null,
    processName: '',
    processCode: '',
    processType: 'other',
    description: '',
    icon: '',
    status: 'enabled',
    approvalMode: 'serial',
    timeoutHours: 72,
    timeoutAction: 'remind',
    allowRevoke: true,
    allowDelegate: true,
    visibleScope: 'all'
  }
  processNodes.value = []
  showProcessDialog.value = true
}

const handleEditProcess = (row: any) => {
  isEditProcess.value = true
  currentProcess.value = { ...row }
  loadProcessNodes(row.id)
  showProcessDialog.value = true
}

const handleViewProcess = (row: any) => {
  router.push({ path: `/admin/oa/process/${row.id}/detail` })
}

const handleDeleteProcess = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除审批流程 "${row.processName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/oa/approval-processes/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadProcesses()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting process:', error)
    }
  }
}

const handleSaveProcess = async () => {
  try {
    if (!currentProcess.value.processName || !currentProcess.value.processCode) {
      ElMessage.warning('请填写流程名称和流程编码')
      return
    }
    
    const method = isEditProcess.value ? 'PUT' : 'POST'
    const url = isEditProcess.value 
      ? `/api/admin/oa/approval-processes/${currentProcess.value.id}`
      : '/api/admin/oa/approval-processes'
    
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(currentProcess.value)
    })
    
    if (!response.ok) throw new Error('保存失败')
    
    ElMessage.success(isEditProcess.value ? '更新成功' : '创建成功')
    showProcessDialog.value = false
    loadProcesses()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving process:', error)
  }
}

const handleAddNode = () => {
  currentNode.value = {
    id: null,
    processId: currentProcess.value.id,
    nodeName: '',
    nodeType: 'approver',
    nodeOrder: processNodes.value.length + 1,
    approvalLevel: 1,
    approverType: 'specified_person',
    approverIds: [],
    approverNames: [],
    roleIds: [],
    departmentIds: [],
    needAllAgree: true,
    autoPassCondition: 'all_agree',
    timeoutHours: null,
    reminderHours: 24,
    status: 'enabled'
  }
  showNodeDialog.value = true
}

const handleEditNode = (node: any) => {
  currentNode.value = { ...node }
  showNodeDialog.value = true
}

const handleDeleteNode = async (node: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除节点 "${node.nodeName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (node.id) {
      const response = await fetch(`/api/admin/oa/approval-nodes/${node.id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('删除失败')
    }
    
    processNodes.value = processNodes.value.filter(n => n.id !== node.id && n.tempId !== node.tempId)
    ElMessage.success('删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting node:', error)
    }
  }
}

const handleSaveNode = async () => {
  if (!currentNode.value.nodeName) {
    ElMessage.warning('请填写节点名称')
    return
  }
  
  if (currentNode.value.id) {
    const index = processNodes.value.findIndex(n => n.id === currentNode.value.id)
    if (index !== -1) {
      processNodes.value[index] = { ...currentNode.value }
    }
  } else {
    currentNode.value.tempId = Date.now()
    processNodes.value.push({ ...currentNode.value })
  }
  
  processNodes.value.sort((a, b) => a.nodeOrder - b.nodeOrder)
  showNodeDialog.value = false
}

const handleMoveUp = (index: number) => {
  if (index > 0) {
    const temp = processNodes.value[index]
    processNodes.value[index] = processNodes.value[index - 1]
    processNodes.value[index - 1] = temp
    updateNodeOrders()
  }
}

const handleMoveDown = (index: number) => {
  if (index < processNodes.value.length - 1) {
    const temp = processNodes.value[index]
    processNodes.value[index] = processNodes.value[index + 1]
    processNodes.value[index + 1] = temp
    updateNodeOrders()
  }
}

const updateNodeOrders = () => {
  processNodes.value.forEach((node, index) => {
    node.nodeOrder = index + 1
  })
}

const loadProcesses = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/oa/approval-processes')
    if (!response.ok) throw new Error('获取流程列表失败')
    const processes = await response.json()
    processList.value = processes.map((p: any) => ({
      id: p.id,
      processName: p.processName,
      processCode: p.processCode,
      processType: p.processType,
      description: p.description,
      icon: p.icon,
      status: p.status,
      approvalMode: p.approvalMode,
      timeoutHours: p.timeoutHours,
      timeoutAction: p.timeoutAction,
      allowRevoke: p.allowRevoke,
      allowDelegate: p.allowDelegate,
      visibleScope: p.visibleScope,
      nodeCount: p.nodes?.length || 0,
      createdAt: p.createdAt ? new Date(p.createdAt).toLocaleString('zh-CN') : '',
      updatedAt: p.updatedAt ? new Date(p.updatedAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载流程列表失败')
    console.error('Error loading processes:', error)
  } finally {
    loading.value = false
  }
}

const loadProcessNodes = async (processId: number) => {
  try {
    const response = await fetch(`/api/admin/oa/approval-processes/${processId}/nodes`)
    if (response.ok) {
      const nodes = await response.json()
      processNodes.value = nodes.map((n: any) => ({
        id: n.id,
        nodeName: n.nodeName,
        nodeType: n.nodeType,
        nodeOrder: n.nodeOrder,
        approvalLevel: n.approvalLevel,
        approverType: n.approverType,
        approverIds: n.approverIds || [],
        approverNames: n.approverNames || [],
        roleIds: n.roleIds || [],
        departmentIds: n.departmentIds || [],
        needAllAgree: n.needAllAgree,
        autoPassCondition: n.autoPassCondition,
        timeoutHours: n.timeoutHours,
        reminderHours: n.reminderHours,
        status: n.status
      }))
    }
  } catch (error) {
    console.error('Error loading nodes:', error)
  }
}

const toggleProcessStatus = async (row: any) => {
  try {
    const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
    const response = await fetch(`/api/admin/oa/approval-processes/${row.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    })
    
    if (!response.ok) throw new Error('更新状态失败')
    
    ElMessage.success(newStatus === 'enabled' ? '已启用' : '已禁用')
    row.status = newStatus
  } catch (error) {
    ElMessage.error('更新状态失败')
    console.error('Error toggling status:', error)
  }
}

onMounted(() => {
  loadProcesses()
})
</script>

<template>
  <div class="process-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item>流程配置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="流程类型">
          <el-select v-model="filterType" placeholder="请选择" style="width: 150px" @change="handleSearch">
            <el-option label="全部" value="all" />
            <el-option v-for="type in processTypes" :key="type.value" :label="type.label" :value="type.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterStatus" placeholder="请选择" style="width: 120px" @change="handleSearch">
            <el-option label="全部" value="all" />
            <el-option label="启用" value="enabled" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入流程名称或编码"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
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
      <div class="table-header">
        <el-button type="primary" :icon="Plus" @click="handleAddProcess">
          新建流程
        </el-button>
        <span class="selected-info">已选择 {{ selectedProcesses.length }} 项</span>
      </div>

      <el-table
        :data="filteredProcesses.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="processName" label="流程名称" min-width="150" />
        <el-table-column prop="processCode" label="流程编码" width="150" />
        <el-table-column prop="processType" label="流程类型" width="120">
          <template #default="{ row }">
            {{ processTypes.find(t => t.value === row.processType)?.label || row.processType }}
          </template>
        </el-table-column>
        <el-table-column prop="nodeCount" label="节点数" width="80" />
        <el-table-column prop="approvalMode" label="审批方式" width="100">
          <template #default="{ row }">
            {{ approvalModes.find(m => m.value === row.approvalMode)?.label || row.approvalMode }}
          </template>
        </el-table-column>
        <el-table-column prop="timeoutHours" label="超时时间" width="100">
          <template #default="{ row }">
            {{ row.timeoutHours }}小时
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="enabled"
              inactive-value="disabled"
              @change="toggleProcessStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Setting"
              @click="handleEditProcess(row)"
            >
              配置
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDeleteProcess(row)"
            >
              删除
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

    <!-- 流程配置对话框 -->
    <el-dialog
      v-model="showProcessDialog"
      :title="isEditProcess ? '配置审批流程' : '新建审批流程'"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-form :model="currentProcess" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="流程名称" required>
              <el-input v-model="currentProcess.processName" placeholder="请输入流程名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="流程编码" required>
              <el-input v-model="currentProcess.processCode" placeholder="如：LEAVE_APPROVAL" :disabled="isEditProcess" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="流程类型">
              <el-select v-model="currentProcess.processType" placeholder="请选择" style="width: 100%">
                <el-option v-for="type in processTypes" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审批方式">
              <el-select v-model="currentProcess.approvalMode" placeholder="请选择" style="width: 100%">
                <el-option v-for="mode in approvalModes" :key="mode.value" :label="mode.label" :value="mode.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="流程描述">
              <el-input v-model="currentProcess.description" type="textarea" :rows="2" placeholder="请输入流程描述" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="超时时间">
              <el-input-number v-model="currentProcess.timeoutHours" :min="1" :max="720" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="超时处理">
              <el-select v-model="currentProcess.timeoutAction" placeholder="请选择" style="width: 100%">
                <el-option v-for="action in timeoutActions" :key="action.value" :label="action.label" :value="action.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态">
              <el-switch
                v-model="currentProcess.status"
                active-value="enabled"
                inactive-value="disabled"
                active-text="启用"
                inactive-text="禁用"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="允许撤回">
              <el-switch v-model="currentProcess.allowRevoke" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="允许委托">
              <el-switch v-model="currentProcess.allowDelegate" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 节点配置 -->
        <el-divider content-position="left">审批节点</el-divider>
        
        <div class="nodes-header">
          <el-button type="primary" size="small" :icon="Plus" @click="handleAddNode" :disabled="!isEditProcess && !currentProcess.id">
            添加节点
          </el-button>
          <span v-if="!isEditProcess && !currentProcess.id" class="tips-text">（保存流程后可添加节点）</span>
        </div>

        <el-table :data="processNodes" stripe style="width: 100%; margin-top: 10px;">
          <el-table-column prop="nodeOrder" label="顺序" width="60" />
          <el-table-column prop="nodeName" label="节点名称" min-width="120" />
          <el-table-column prop="nodeType" label="节点类型" width="100">
            <template #default="{ row }">
              {{ row.nodeType === 'approver' ? '审批人' : row.nodeType === 'cc' ? '抄送人' : '发起人' }}
            </template>
          </el-table-column>
          <el-table-column prop="approverType" label="审批人类型" width="120">
            <template #default="{ row }">
              {{ approverTypes.find(t => t.value === row.approverType)?.label || row.approverType }}
            </template>
          </el-table-column>
          <el-table-column prop="approverNames" label="审批人" min-width="150">
            <template #default="{ row }">
              {{ row.approverNames?.join(', ') || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row, $index }">
              <el-button type="text" size="small" @click="handleMoveUp($index)" :disabled="$index === 0">
                <el-icon><ArrowUp /></el-icon>
              </el-button>
              <el-button type="text" size="small" @click="handleMoveDown($index)" :disabled="$index === processNodes.length - 1">
                <el-icon><ArrowDown /></el-icon>
              </el-button>
              <el-button type="text" size="small" @click="handleEditNode(row)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button type="text" size="small" @click="handleDeleteNode(row)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form>

      <template #footer>
        <el-button @click="showProcessDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSaveProcess">保存</el-button>
      </template>
    </el-dialog>

    <!-- 节点配置对话框 -->
    <el-dialog
      v-model="showNodeDialog"
      :title="currentNode.id ? '编辑节点' : '添加节点'"
      width="600px"
    >
      <el-form :model="currentNode" label-width="120px">
        <el-form-item label="节点名称" required>
          <el-input v-model="currentNode.nodeName" placeholder="如：部门经理审批" />
        </el-form-item>
        <el-form-item label="节点类型">
          <el-radio-group v-model="currentNode.nodeType">
            <el-radio label="approver">审批人</el-radio>
            <el-radio label="cc">抄送人</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批人类型">
          <el-select v-model="currentNode.approverType" placeholder="请选择" style="width: 100%" :disabled="currentNode.nodeType === 'cc'">
            <el-option v-for="type in approverTypes" :key="type.value" :label="type.label" :value="type.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="指定审批人" v-if="currentNode.approverType === 'specified_person'">
          <el-select
            v-model="currentNode.approverIds"
            multiple
            placeholder="请选择审批人"
            style="width: 100%"
            :disabled="currentNode.nodeType === 'cc'"
          >
            <el-option label="管理员1" :value="1" />
            <el-option label="管理员2" :value="2" />
            <el-option label="管理员3" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="需要全部同意" v-if="currentNode.approverType === 'specified_person'">
          <el-switch v-model="currentNode.needAllAgree" :disabled="currentNode.nodeType === 'cc'" />
        </el-form-item>
        <el-form-item label="超时时间">
          <el-input-number v-model="currentNode.timeoutHours" :min="1" :max="720" placeholder="小时" style="width: 100%" />
        </el-form-item>
        <el-form-item label="提醒间隔">
          <el-input-number v-model="currentNode.reminderHours" :min="1" :max="168" placeholder="小时" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="currentNode.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showNodeDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSaveNode">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.process-management {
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

.table-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.selected-info {
  color: #909399;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.nodes-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.tips-text {
  color: #909399;
  font-size: 12px;
}
</style>
