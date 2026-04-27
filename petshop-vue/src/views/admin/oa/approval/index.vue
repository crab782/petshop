<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Edit, Delete, Check, Close } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const approvalList = ref<any[]>([])
const searchQuery = ref('')
const selectedApprovals = ref<any[]>([])

// 筛选选项
const filterType = ref<'all' | 'pending' | 'approved' | 'rejected' | 'my-initiated'>('all')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredApprovals = ref<any[]>([])

// 状态标签映射
const statusMap: Record<string, { type: string, label: string }> = {
  pending: { type: 'warning', label: '待审批' },
  approving: { type: 'primary', label: '审批中' },
  approved: { type: 'success', label: '已通过' },
  rejected: { type: 'danger', label: '已拒绝' },
  revoked: { type: 'info', label: '已撤回' },
  cancelled: { type: 'info', label: '已取消' }
}

// 优先级标签映射
const priorityMap: Record<string, { type: string, label: string }> = {
  low: { type: 'info', label: '低' },
  normal: { type: '', label: '普通' },
  urgent: { type: 'warning', label: '紧急' },
  very_urgent: { type: 'danger', label: '非常紧急' }
}

const handleSearch = () => {
  let result = approvalList.value
  
  // 按筛选类型过滤
  if (filterType.value === 'my-initiated') {
    result = result.filter(item => item.isInitiator)
  } else if (filterType.value === 'pending') {
    result = result.filter(item => ['pending', 'approving'].includes(item.status))
  } else if (filterType.value === 'approved') {
    result = result.filter(item => item.status === 'approved')
  } else if (filterType.value === 'rejected') {
    result = result.filter(item => item.status === 'rejected')
  }
  
  // 按关键词搜索
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query) ||
      item.processName.toLowerCase().includes(query)
    )
  }
  
  filteredApprovals.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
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
  selectedApprovals.value = selection
}

const handleView = (row: any) => {
  router.push({ path: `/admin/oa/approval/${row.id}/detail` })
}

const handleApprove = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要通过审批 "${row.title}" 吗？`,
      '审批确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/oa/approvals/${row.id}/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ opinion: '同意' })
    })
    
    if (!response.ok) throw new Error('审批失败')
    
    ElMessage.success('审批通过')
    loadApprovals()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('审批失败')
      console.error('Error approving:', error)
    }
  }
}

const handleReject = async (row: any) => {
  try {
    const reason = await ElMessageBox.prompt('请输入拒绝原因', '拒绝审批', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入拒绝原因',
      type: 'warning'
    })
    
    const response = await fetch(`/api/admin/oa/approvals/${row.id}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ reason: reason.value })
    })
    
    if (!response.ok) throw new Error('拒绝失败')
    
    ElMessage.success('已拒绝')
    loadApprovals()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('拒绝失败')
      console.error('Error rejecting:', error)
    }
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除审批 "${row.title}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/oa/approvals/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadApprovals()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting:', error)
    }
  }
}

const loadApprovals = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/oa/approvals')
    if (!response.ok) throw new Error('获取审批列表失败')
    const approvals = await response.json()
    approvalList.value = approvals.map((item: any) => ({
      id: item.id,
      instanceNo: item.instanceNo,
      title: item.title,
      processName: item.processName,
      processCode: item.processCode,
      applicantName: item.applicantName,
      applicantDepartment: item.applicantDepartment,
      status: item.status,
      priority: item.priority,
      expectedAmount: item.expectedAmount,
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('zh-CN') : '',
      isInitiator: false
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载审批列表失败')
    console.error('Error loading approvals:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadApprovals()
})
</script>

<template>
  <div class="approval-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item>审批管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="筛选类型">
          <el-radio-group v-model="filterType" @change="handleSearch">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="pending">待处理</el-radio-button>
            <el-radio-button label="approved">已通过</el-radio-button>
            <el-radio-button label="rejected">已拒绝</el-radio-button>
            <el-radio-button label="my-initiated">我发起的</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入审批标题、申请人或流程名称"
            clearable
            style="width: 300px"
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
      <div class="batch-actions">
        <span class="selected-info">已选择 {{ selectedApprovals.length }} 项</span>
        <el-button
          type="success"
          size="small"
          :disabled="selectedApprovals.length === 0"
        >
          批量通过
        </el-button>
        <el-button
          type="danger"
          size="small"
          :disabled="selectedApprovals.length === 0"
        >
          批量拒绝
        </el-button>
      </div>

      <el-table
        :data="filteredApprovals.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="instanceNo" label="审批编号" width="180" />
        <el-table-column prop="title" label="审批标题" min-width="200" />
        <el-table-column prop="processName" label="流程类型" width="150" />
        <el-table-column prop="applicantName" label="申请人" width="100" />
        <el-table-column prop="applicantDepartment" label="部门" width="120" />
        <el-table-column prop="expectedAmount" label="金额" width="100">
          <template #default="{ row }">
            {{ row.expectedAmount ? `¥${row.expectedAmount.toFixed(2)}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.priority" :type="priorityMap[row.priority]?.type" size="small">
              {{ priorityMap[row.priority]?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small">
              {{ statusMap[row.status]?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleView(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="['pending', 'approving'].includes(row.status)"
              type="success"
              size="small"
              :icon="Check"
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button
              v-if="['pending', 'approving'].includes(row.status)"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleReject(row)"
            >
              拒绝
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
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
  </div>
</template>

<style scoped>
.approval-management {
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

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-info {
  color: #909399;
  font-size: 14px;
  margin-right: 8px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
