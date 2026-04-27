<template>
  <div class="payment-status">
    <el-card>
      <div class="status-container">
        <div class="status-icon" :class="statusClass">
          <el-icon :size="64">
            <component :is="statusIcon" />
          </el-icon>
        </div>

        <div class="status-text">
          <h2>{{ statusText }}</h2>
          <p class="status-desc">{{ statusDesc }}</p>
        </div>

        <div class="payment-details" v-if="paymentInfo">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="订单号">
              {{ paymentInfo.orderId }}
            </el-descriptions-item>
            <el-descriptions-item label="交易号">
              {{ paymentInfo.transactionId }}
            </el-descriptions-item>
            <el-descriptions-item label="支付金额">
              ¥{{ paymentInfo.amount.toFixed(2) }}
            </el-descriptions-item>
            <el-descriptions-item label="支付方式">
              {{ paymentInfo.paymentMethod }}
            </el-descriptions-item>
            <el-descriptions-item label="支付时间" v-if="paymentInfo.payTime">
              {{ formatPayTime(paymentInfo.payTime) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="actions">
          <el-button 
            v-if="status === 'success'" 
            type="primary" 
            size="large"
            @click="handleViewOrder"
          >
            查看订单
          </el-button>
          <el-button 
            v-if="status === 'failed' || status === 'cancelled'" 
            type="primary" 
            size="large"
            @click="handleRetry"
          >
            重新支付
          </el-button>
          <el-button 
            v-if="status === 'pending'" 
            size="large"
            @click="handleQueryStatus"
            :loading="querying"
          >
            查询支付状态
          </el-button>
          <el-button 
            size="large"
            @click="handleBackHome"
          >
            返回首页
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  SuccessFilled, 
  CircleCloseFilled, 
  ClockFilled,
  WarningFilled
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

interface PaymentInfo {
  orderId: string
  transactionId?: string
  amount: number
  paymentMethod: string
  payTime?: Date
}

interface Props {
  status: 'pending' | 'success' | 'failed' | 'cancelled'
  paymentInfo?: PaymentInfo
  orderId: string
}

interface Emits {
  (e: 'retry'): void
  (e: 'query'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const router = useRouter()
const querying = ref(false)

const statusClass = computed(() => {
  return {
    pending: 'status-pending',
    success: 'status-success',
    failed: 'status-failed',
    cancelled: 'status-cancelled'
  }[props.status]
})

const statusIcon = computed(() => {
  const icons = {
    pending: ClockFilled,
    success: SuccessFilled,
    failed: CircleCloseFilled,
    cancelled: WarningFilled
  }
  return icons[props.status]
})

const statusText = computed(() => {
  const texts = {
    pending: '支付处理中',
    success: '支付成功',
    failed: '支付失败',
    cancelled: '支付已取消'
  }
  return texts[props.status]
})

const statusDesc = computed(() => {
  const descs = {
    pending: '请稍候，正在查询支付结果...',
    success: '您的订单已支付成功，感谢您的购买！',
    failed: '支付失败，请检查支付信息后重试',
    cancelled: '支付已取消，您可以重新发起支付'
  }
  return descs[props.status]
})

const formatPayTime = (time: Date) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const handleViewOrder = () => {
  router.push(`/orders/${props.orderId}`)
}

const handleRetry = () => {
  emit('retry')
}

const handleQueryStatus = async () => {
  querying.value = true
  try {
    emit('query')
  } catch (error) {
    ElMessage.error('查询支付状态失败')
  } finally {
    querying.value = false
  }
}

const handleBackHome = () => {
  router.push('/')
}
</script>

<style scoped>
.payment-status {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.status-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
}

.status-icon {
  margin-bottom: 24px;
}

.status-icon.status-pending {
  color: #e6a23c;
}

.status-icon.status-success {
  color: #67c23a;
}

.status-icon.status-failed {
  color: #f56c6c;
}

.status-icon.status-cancelled {
  color: #909399;
}

.status-text {
  text-align: center;
  margin-bottom: 32px;
}

.status-text h2 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #303133;
}

.status-desc {
  font-size: 14px;
  color: #909399;
}

.payment-details {
  width: 100%;
  margin-bottom: 32px;
}

.actions {
  display: flex;
  gap: 12px;
}
</style>
