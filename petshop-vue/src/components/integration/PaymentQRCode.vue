<template>
  <div class="payment-qrcode">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ title }}</span>
          <el-button text @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <div class="qrcode-container">
        <div class="qrcode-wrapper">
          <canvas ref="qrcodeCanvas"></canvas>
        </div>
        
        <div class="payment-info">
          <div class="amount">
            <span class="label">支付金额：</span>
            <span class="value">¥{{ amount.toFixed(2) }}</span>
          </div>
          
          <div class="order-info">
            <div class="info-item">
              <span class="label">订单号：</span>
              <span class="value">{{ orderId }}</span>
            </div>
            <div class="info-item">
              <span class="label">商品名称：</span>
              <span class="value">{{ subject }}</span>
            </div>
          </div>

          <div class="expire-time" v-if="expireTime">
            <el-icon><Timer /></el-icon>
            <span>请在 {{ formatExpireTime }} 内完成支付</span>
          </div>
        </div>

        <div class="payment-status">
          <el-steps :active="statusStep" align-center>
            <el-step title="扫码" description="打开支付APP" />
            <el-step title="支付" description="确认支付信息" />
            <el-step title="完成" description="支付成功" />
          </el-steps>
        </div>

        <div class="actions">
          <el-button @click="handleQueryStatus" :loading="querying">
            查询支付状态
          </el-button>
          <el-button type="primary" @click="handleCancel">
            取消支付
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Timer } from '@element-plus/icons-vue'
import QRCode from 'qrcode'

interface Props {
  qrCode: string
  orderId: string
  amount: number
  subject: string
  expireTime?: Date
  title?: string
}

interface Emits {
  (e: 'refresh'): void
  (e: 'cancel'): void
  (e: 'success'): void
  (e: 'failed'): void
}

const props = withDefaults(defineProps<Props>(), {
  title: '扫码支付'
})

const emit = defineEmits<Emits>()

const qrcodeCanvas = ref<HTMLCanvasElement>()
const querying = ref(false)
const statusStep = ref(0)
const paymentStatus = ref('pending')
let statusTimer: NodeJS.Timeout | null = null

const formatExpireTime = computed(() => {
  if (!props.expireTime) return ''
  const now = new Date()
  const diff = props.expireTime.getTime() - now.getTime()
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return `${minutes}分${seconds}秒`
})

const generateQRCode = async () => {
  if (!qrcodeCanvas.value || !props.qrCode) return
  
  try {
    await QRCode.toCanvas(qrcodeCanvas.value, props.qrCode, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (error) {
    ElMessage.error('二维码生成失败')
  }
}

const handleRefresh = () => {
  emit('refresh')
}

const handleQueryStatus = async () => {
  querying.value = true
  try {
    // TODO: 调用API查询支付状态
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (paymentStatus.value === 'success') {
      statusStep.value = 3
      emit('success')
    } else if (paymentStatus.value === 'failed') {
      emit('failed')
    }
  } catch (error) {
    ElMessage.error('查询支付状态失败')
  } finally {
    querying.value = false
  }
}

const handleCancel = () => {
  if (statusTimer) {
    clearInterval(statusTimer)
  }
  emit('cancel')
}

const startStatusPolling = () => {
  statusTimer = setInterval(() => {
    handleQueryStatus()
  }, 5000)
}

onMounted(() => {
  generateQRCode()
  startStatusPolling()
})

onUnmounted(() => {
  if (statusTimer) {
    clearInterval(statusTimer)
  }
})
</script>

<style scoped>
.payment-qrcode {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.qrcode-wrapper {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background-color: #fff;
}

.payment-info {
  width: 100%;
  max-width: 400px;
  margin-bottom: 20px;
}

.amount {
  text-align: center;
  margin-bottom: 20px;
}

.amount .label {
  font-size: 14px;
  color: #606266;
}

.amount .value {
  font-size: 32px;
  font-weight: bold;
  color: #f56c6c;
}

.order-info {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-item .label {
  color: #909399;
}

.info-item .value {
  color: #606266;
}

.expire-time {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background-color: #fef0f0;
  border-radius: 4px;
  color: #f56c6c;
  font-size: 14px;
}

.payment-status {
  width: 100%;
  max-width: 500px;
  margin-bottom: 20px;
}

.actions {
  display: flex;
  gap: 12px;
}
</style>
