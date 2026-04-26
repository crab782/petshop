<script setup lang="ts">
defineOptions({
  name: 'Distribution'
})

import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getDistributions,
  createDistribution,
  updateDistribution,
  deleteDistribution,
  activateDistribution,
  deactivateDistribution,
  getDistributionOrders,
  getWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  getDistributionTree,
  type Distribution,
  type DistributionOrder,
  type Withdrawal,
  type DistributionTreeNode
} from '@/api/platform-operations'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  Check,
  Close,
  View,
  Money
} from '@element-plus/icons-vue'

const loading = ref(false)
const distributorList = ref<Distribution[]>([])
const selectedDistributors = ref<Distribution[]>([])

const searchForm = ref({
  keyword: '',
  status: '',
  level: null as number | null
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const orderDialogVisible = ref(false)
const withdrawalDialogVisible = ref(false)
const treeDialogVisible = ref(false)
const dialogTitle = computed(() => isEdit.value ? '编辑分销商' : '添加分销商')
const isEdit = ref(false)

const distributorForm = ref<Partial<Distribution>>({
  userId: undefined,
  level: 1,
  commissionRate: 0,
  status: 'active'
})

const distributionOrders = ref<DistributionOrder[]>([])
const withdrawals = ref<Withdrawal[]>([])
const withdrawalPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})
const distributionTree = ref<DistributionTreeNode | null>(null)
const selectedDistributor = ref<Distribution | null>(null)
const currentWithdrawal = ref<Withdrawal | null>(null)
const rejectReason = ref('')

const statusMap: Record<string, { label: string; type: string }> = {
  active: { label: '激活', type: 'success' },
  inactive: { label: '停用', type: 'info' }
}

const levelMap: Record<number, string> = {
  1: '一级分销商',
  2: '二级分销商',
  3: '三级分销商'
}

const filteredDistributors = computed(() => {
  let result = [...distributorList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(d =>
      d.username.toLowerCase().includes(query)
    )
  }

  if (searchForm.value.status) {
    result = result.filter(d => d.status === searchForm.value.status)
  }

  if (searchForm.value.level !== null && searchForm.value.level !== undefined) {
    result = result.filter(d => d.level === searchForm.value.level)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const fetchDistributors = async () => {
  loading.value = true
  try {
    const response = await getDistributions({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status,
      level: searchForm.value.level || undefined
    })
    if (response.code === 200 && response.data) {
      distributorList.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    ElMessage.error('获取分销商列表失败')
    console.error('Error fetching distributors:', error)
  } finally {
    loading.value = false
  }
}

const fetchWithdrawals = async () => {
  try {
    const response = await getWithdrawals({
      page: withdrawalPagination.value.current,
      size: withdrawalPagination.value.pageSize,
      status: 'pending'
    })
    if (response.code === 200 && response.data) {
      withdrawals.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    console.error('Error fetching withdrawals:', error)
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchDistributors()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: '',
    level: null
  }
  pagination.value.current = 1
  fetchDistributors()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  fetchDistributors()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  fetchDistributors()
}

const handleAdd = () => {
  isEdit.value = false
  distributorForm.value = {
    userId: undefined,
    level: 1,
    commissionRate: 0,
    status: 'active'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Distribution) => {
  isEdit.value = true
  distributorForm.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value && distributorForm.value.id) {
      await updateDistribution(distributorForm.value.id, distributorForm.value)
      ElMessage.success('更新成功')
    } else {
      await createDistribution(distributorForm.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    fetchDistributors()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
    console.error('Error submitting distributor:', error)
  }
}

const handleDelete = async (row: Distribution) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分销商"${row.username}"吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    if (row.id) {
      await deleteDistribution(row.id)
      ElMessage.success('删除成功')
      fetchDistributors()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting distributor:', error)
    }
  }
}

const handleActivate = async (row: Distribution) => {
  try {
    if (row.id) {
      await activateDistribution(row.id)
      ElMessage.success('激活成功')
      fetchDistributors()
    }
  } catch (error) {
    ElMessage.error('激活失败')
    console.error('Error activating distributor:', error)
  }
}

const handleDeactivate = async (row: Distribution) => {
  try {
    if (row.id) {
      await deactivateDistribution(row.id)
      ElMessage.success('停用成功')
      fetchDistributors()
    }
  } catch (error) {
    ElMessage.error('停用失败')
    console.error('Error deactivating distributor:', error)
  }
}

const handleViewOrders = async (row: Distribution) => {
  try {
    if (row.id) {
      const response = await getDistributionOrders(row.id)
      if (response.code === 200 && response.data) {
        distributionOrders.value = Array.isArray(response.data) ? response.data : []
        orderDialogVisible.value = true
      }
    }
  } catch (error) {
    ElMessage.error('获取订单列表失败')
    console.error('Error fetching orders:', error)
  }
}

const handleViewWithdrawals = async () => {
  await fetchWithdrawals()
  withdrawalDialogVisible.value = true
}

const handleApproveWithdrawal = async (row: Withdrawal) => {
  try {
    await ElMessageBox.confirm(
      `确定要批准提现申请吗？`,
      '批准确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    if (row.id) {
      await approveWithdrawal(row.id)
      ElMessage.success('批准成功')
      fetchWithdrawals()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error approving withdrawal:', error)
    }
  }
}

const handleRejectWithdrawal = (row: Withdrawal) => {
  currentWithdrawal.value = row
  rejectReason.value = ''
  withdrawalDialogVisible.value = false
}

const confirmRejectWithdrawal = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  try {
    if (currentWithdrawal.value?.id) {
      await rejectWithdrawal(currentWithdrawal.value.id, { reason: rejectReason.value })
      ElMessage.success('已拒绝')
      withdrawalDialogVisible.value = false
      fetchWithdrawals()
    }
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error rejecting withdrawal:', error)
  }
}

const handleViewTree = async (row: Distribution) => {
  try {
    if (row.userId) {
      const response = await getDistributionTree(row.userId)
      if (response.code === 200 && response.data) {
        distributionTree.value = response.data
        selectedDistributor.value = row
        treeDialogVisible.value = true
      }
    }
  } catch (error) {
    ElMessage.error('获取分销树失败')
    console.error('Error fetching distribution tree:', error)
  }
}

const renderTree = (node: DistributionTreeNode, level: number = 0): any => {
  return {
    label: `${node.username} (L${node.level}) - ¥${node.totalEarnings?.toFixed(2)} - ${node.directInvites}人`,
    children: node.children?.map(child => renderTree(child, level + 1))
  }
}

const treeData = computed(() => {
  if (!distributionTree.value) return []
  return [renderTree(distributionTree.value)]
})

onMounted(() => {
  fetchDistributors()
})
</script>

<template>
  <div class="distribution-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>营销运营</el-breadcrumb-item>
      <el-breadcrumb-item>分销管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入用户名"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择"
            clearable
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="激活" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="等级">
          <el-select
            v-model="searchForm.level"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option label="全部" :value="null" />
            <el-option label="一级分销商" :value="1" />
            <el-option label="二级分销商" :value="2" />
            <el-option label="三级分销商" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="warning" @click="handleViewWithdrawals">
            <el-icon><Money /></el-icon> 提现审核
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="table-header">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 添加分销商
        </el-button>
      </div>

      <el-table
        :data="filteredDistributors"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userId" label="用户 ID" width="100" />
        <el-table-column prop="username" label="用户名" min-width="150" />
        <el-table-column prop="level" label="等级" width="120">
          <template #default="{ row }">
            <el-tag :type="row.level === 1 ? 'success' : row.level === 2 ? 'warning' : 'danger'" size="small">
              {{ levelMap[row.level] || `L${row.level}` }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="commissionRate" label="佣金比例" width="100">
          <template #default="{ row }">
            {{ (row.commissionRate * 100).toFixed(2) }}%
          </template>
        </el-table-column>
        <el-table-column prop="totalEarnings" label="总收益" width="100">
          <template #default="{ row }">
            ¥{{ row.totalEarnings?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="withdrawnAmount" label="已提现" width="100">
          <template #default="{ row }">
            ¥{{ row.withdrawnAmount?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="pendingAmount" label="待提现" width="100">
          <template #default="{ row }">
            ¥{{ row.pendingAmount?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type || 'info'" size="small">
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="340" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'inactive'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleActivate(row)"
            >
              激活
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="warning"
              size="small"
              :icon="Close"
              @click="handleDeactivate(row)"
            >
              停用
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewOrders(row)"
            >
              订单
            </el-button>
            <el-button
              type="primary"
              size="small"
              @click="handleViewTree(row)"
            >
              分销树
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
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form
        :model="distributorForm"
        label-width="100px"
        :rules="{
          userId: [{ required: true, message: '请输入用户 ID', trigger: 'blur' }],
          level: [{ required: true, message: '请选择等级', trigger: 'change' }],
          commissionRate: [{ required: true, message: '请输入佣金比例', trigger: 'blur' }]
        }"
      >
        <el-form-item label="用户 ID" prop="userId">
          <el-input-number
            v-model="distributorForm.userId"
            :min="0"
            style="width: 100%"
            placeholder="请输入用户 ID"
          />
        </el-form-item>
        <el-form-item label="等级" prop="level">
          <el-select v-model="distributorForm.level" placeholder="请选择等级" style="width: 100%">
            <el-option label="一级分销商" :value="1" />
            <el-option label="二级分销商" :value="2" />
            <el-option label="三级分销商" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="佣金比例" prop="commissionRate">
          <el-input-number
            v-model="distributorForm.commissionRate"
            :min="0"
            :max="1"
            :step="0.01"
            :precision="2"
            style="width: 100%"
          />
          <div class="form-tip">范围：0-1，例如 0.1 表示 10%</div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="distributorForm.status">
            <el-radio label="active">激活</el-radio>
            <el-radio label="inactive">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="orderDialogVisible" title="分销订单" width="800px">
      <el-table :data="distributionOrders" stripe>
        <el-table-column prop="id" label="订单 ID" width="100" />
        <el-table-column prop="orderId" label="商品订单 ID" width="120" />
        <el-table-column prop="distributorId" label="分销商 ID" width="100" />
        <el-table-column prop="amount" label="订单金额" width="100">
          <template #default="{ row }">
            ¥{{ row.amount?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="commission" label="佣金" width="100">
          <template #default="{ row }">
            ¥{{ row.commission?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'confirmed' ? 'success' : 'info'" size="small">
              {{ row.status === 'confirmed' ? '已确认' : row.status === 'paid' ? '已支付' : '待确认' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
      </el-table>
      <template #footer>
        <el-button @click="orderDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="withdrawalDialogVisible" title="提现审核" width="800px">
      <el-table :data="withdrawals" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="amount" label="提现金额" width="100">
          <template #default="{ row }">
            <span class="price">¥{{ row.amount?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="bankAccount" label="银行账号" width="150">
          <template #default="{ row }">
            {{ row.bankAccount || row.alipayAccount || row.wechatAccount || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'pending' ? 'warning' : 'info'" size="small">
              {{ row.status === 'pending' ? '待审核' : row.status === 'approved' ? '已批准' : '已拒绝' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleApproveWithdrawal(row)"
            >
              批准
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleRejectWithdrawal(row)"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="withdrawalDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="treeDialogVisible" title="分销树" width="600px">
      <div v-if="selectedDistributor" class="tree-info">
        <p><strong>当前分销商：</strong>{{ selectedDistributor.username }}</p>
        <p><strong>等级：</strong>{{ levelMap[selectedDistributor.level] }}</p>
        <p><strong>总收益：</strong>¥{{ selectedDistributor.totalEarnings?.toFixed(2) }}</p>
      </div>
      <el-divider />
      <el-tree
        :data="treeData"
        :props="{ label: 'label', children: 'children' }"
        node-key="label"
        default-expand-all
      />
      <template #footer>
        <el-button @click="treeDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rejectReason !== ''" title="拒绝原因" width="400px" @close="rejectReason = ''">
      <el-form label-position="top">
        <el-form-item label="请填写拒绝原因">
          <el-input
            v-model="rejectReason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="withdrawalDialogVisible = true; rejectReason = ''">取消</el-button>
        <el-button type="danger" @click="confirmRejectWithdrawal">确认拒绝</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.distribution-page {
  padding: 0;
}

.filter-card {
  margin-top: 20px;
}

.table-card {
  margin-top: 20px;
}

.table-header {
  margin-bottom: 16px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.price {
  color: #f56c6c;
  font-weight: 500;
}

.tree-info {
  margin-bottom: 16px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.tree-info p {
  margin: 8px 0;
}
</style>
