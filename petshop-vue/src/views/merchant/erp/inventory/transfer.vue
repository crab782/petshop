<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElButton, ElTag, ElDialog, ElForm, ElFormItem, ElSelect, ElOption, ElInputNumber, ElMessage, ElSteps, ElStep } from 'element-plus'
import { Plus, View, Check } from '@element-plus/icons-vue'

interface TransferOrder {
  id: string
  fromWarehouse: string
  toWarehouse: string
  status: 'pending' | 'approved' | 'in_transfer' | 'completed' | 'rejected'
  createTime: string
  operator: string
  totalItems: number
}

const orders = ref<TransferOrder[]>([])
const createDialogVisible = ref(false)
const approveDialogVisible = ref(false)
const selectedOrder = ref<TransferOrder | null>(null)

const createForm = ref({
  fromWarehouse: '',
  toWarehouse: '',
  products: [] as Array<{ id: number; name: string; quantity: number }>
})

const { loading } = ref({ loading: false })

const statusMap: Record<string, any> = {
  pending: { label: '待审批', type: 'warning' },
  approved: { label: '已审批', type: 'success' },
  in_transfer: { label: '调拨中', type: 'primary' },
  completed: { label: '已完成', type: 'info' },
  rejected: { label: '已拒绝', type: 'danger' }
}

const fetchOrders = async () => {
  orders.value = Array.from({ length: 10 }, (_, i) => ({
    id: `DB${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
    fromWarehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    toWarehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    status: ['pending', 'approved', 'in_transfer', 'completed', 'rejected'][Math.floor(Math.random() * 5)] as any,
    createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    totalItems: Math.floor(Math.random() * 20) + 1
  }))
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleApprove = (row: TransferOrder, approve: boolean) => {
  ElMessage.success(approve ? '审批通过' : '已拒绝')
  fetchOrders()
}

const handleSubmitCreate = () => {
  ElMessage.success('调拨申请提交成功')
  createDialogVisible.value = false
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="inventory-transfer">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">库存调拨</span>
          <el-button type="primary" :icon="Plus" @click="handleCreate">创建调拨申请</el-button>
        </div>
      </template>

      <el-table :data="orders" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="调拨单号" width="180" />
        <el-table-column prop="fromWarehouse" label="调出仓库" width="120" />
        <el-table-column prop="toWarehouse" label="调入仓库" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="120" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column label="商品数量" width="100">
          <template #default="{ row }">
            {{ row.totalItems }} 项
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleApprove(row, true)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              @click="handleApprove(row, false)"
            >
              拒绝
            </el-button>
            <el-button
              type="info"
              size="small"
              :icon="View"
              @click="selectedOrder = row"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="创建调拨申请" width="700px">
      <el-form :model="createForm" label-width="120px">
        <el-form-item label="调出仓库" required>
          <el-select v-model="createForm.fromWarehouse" placeholder="请选择调出仓库" style="width: 100%">
            <el-option label="主仓库" value="main" />
            <el-option label="分仓库 A" value="sub_a" />
            <el-option label="分仓库 B" value="sub_b" />
          </el-select>
        </el-form-item>
        <el-form-item label="调入仓库" required>
          <el-select v-model="createForm.toWarehouse" placeholder="请选择调入仓库" style="width: 100%">
            <el-option label="主仓库" value="main" />
            <el-option label="分仓库 A" value="sub_a" />
            <el-option label="分仓库 B" value="sub_b" />
          </el-select>
        </el-form-item>
        <el-form-item label="调拨商品" required>
          <el-table :data="createForm.products" style="width: 100%">
            <el-table-column prop="name" label="商品名称" />
            <el-table-column label="调拨数量" width="150">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" style="width: 120px" />
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" style="margin-top: 10px">添加商品</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCreate">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.inventory-transfer {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
</style>
