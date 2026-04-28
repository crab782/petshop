<template>
  <div class="my-installment-orders">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的分期订单</span>
          <el-select v-model="statusFilter" placeholder="订单状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="pending" />
            <el-option label="进行中" value="active" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </div>
      </template>

      <el-table :data="orders" style="width: 100%" v-loading="loading">
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="订单金额" width="120">
          <template #default="{ row }">
            {{ formatMoney(row.totalAmount) }}
          </template>
        </el-table-column>
        <el-table-column label="贷款金额" width="120">
          <template #default="{ row }">
            {{ formatMoney(row.loanAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="periods" label="分期期数" width="100">
          <template #default="{ row }">
            {{ row.periods }}期
          </template>
        </el-table-column>
        <el-table-column label="每期还款" width="120">
          <template #default="{ row }">
            {{ formatMoney(row.monthlyPayment) }}
          </template>
        </el-table-column>
        <el-table-column label="首期还款日" width="120">
          <template #default="{ row }">
            {{ formatDate(row.firstPaymentDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewDetail(row.id)">
              查看详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              link
              @click="handleCancel(row.id)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyOrders, cancelOrder, type InstallmentOrder } from '@/api/finance/installment'

const router = useRouter()
const orders = ref<InstallmentOrder[]>([])
const statusFilter = ref('')
const loading = ref(false)

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    active: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    active: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const viewDetail = (id: number) => {
  router.push(`/user/finance/installment/order/${id}`)
}

const handleCancel = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要取消该分期订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await cancelOrder(id)
    ElMessage.success('订单已取消')
    loadOrders()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消订单失败')
    }
  }
}

const loadOrders = async () => {
  loading.value = true
  try {
    orders.value = await getMyOrders(statusFilter.value || undefined)
  } catch (error) {
    ElMessage.error('加载订单失败')
  } finally {
    loading.value = false
  }
}

watch(statusFilter, () => {
  loadOrders()
})

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.my-installment-orders {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
