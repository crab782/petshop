<template>
  <div class="payment-selector">
    <el-card class="payment-methods">
      <template #header>
        <div class="card-header">
          <span>选择支付方式</span>
        </div>
      </template>

      <div class="payment-options">
        <div
          v-for="method in enabledPaymentMethods"
          :key="method.code"
          class="payment-option"
          :class="{ active: selectedMethod === method.code }"
          @click="selectPaymentMethod(method.code)"
        >
          <div class="payment-icon">
            <el-icon :size="32">
              <component :is="getPaymentIcon(method.code)" />
            </el-icon>
          </div>
          <div class="payment-info">
            <div class="payment-name">{{ method.name }}</div>
            <div class="payment-desc">{{ method.description }}</div>
          </div>
          <div class="payment-check" v-if="selectedMethod === method.code">
            <el-icon color="#67C23A" :size="24">
              <SuccessFilled />
            </el-icon>
          </div>
        </div>
      </div>

      <div class="payment-type" v-if="selectedMethod">
        <el-divider>支付类型</el-divider>
        <el-radio-group v-model="selectedType" size="large">
          <el-radio-button 
            v-for="type in supportedPaymentTypes" 
            :key="type.code" 
            :label="type.code"
          >
            {{ type.name }}
          </el-radio-button>
        </el-radio-group>
      </div>

      <div class="payment-actions">
        <el-button 
          type="primary" 
          size="large" 
          :disabled="!selectedMethod"
          @click="handleConfirm"
          :loading="loading"
        >
          确认支付
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  SuccessFilled, 
  Wallet, 
  CreditCard, 
  Iphone,
  Platform
} from '@element-plus/icons-vue'
import type { PaymentMethod, PaymentType } from '@/api/payment'

interface Props {
  orderId: string
  amount: number
  subject: string
}

interface Emits {
  (e: 'confirm', data: { method: string; type: string }): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const selectedMethod = ref<string>('')
const selectedType = ref<string>('native')
const loading = ref(false)
const enabledPaymentMethods = ref<PaymentMethod[]>([])
const supportedPaymentTypes = ref<PaymentType[]>([])

const paymentMethods = [
  { code: 'wechat', name: '微信支付', description: '使用微信扫码或APP支付', icon: 'ChatDotRound' },
  { code: 'alipay', name: '支付宝', description: '使用支付宝扫码或APP支付', icon: 'Wallet' },
  { code: 'unionpay', name: '银联支付', description: '使用银联卡支付', icon: 'CreditCard' },
  { code: 'applepay', name: 'Apple Pay', description: '使用Apple Pay支付', icon: 'Iphone' },
  { code: 'googlepay', name: 'Google Pay', description: '使用Google Pay支付', icon: 'Platform' }
]

const paymentTypes = [
  { code: 'native', name: '扫码支付' },
  { code: 'h5', name: 'H5支付' },
  { code: 'jsapi', name: '小程序支付' },
  { code: 'app', name: 'APP支付' }
]

const getPaymentIcon = (code: string) => {
  const iconMap: Record<string, any> = {
    wechat: Wallet,
    alipay: Wallet,
    unionpay: CreditCard,
    applepay: Iphone,
    googlepay: Platform
  }
  return iconMap[code] || Wallet
}

const selectPaymentMethod = (method: string) => {
  selectedMethod.value = method
  selectedType.value = 'native'
}

const handleConfirm = async () => {
  if (!selectedMethod.value) {
    ElMessage.warning('请选择支付方式')
    return
  }

  loading.value = true
  try {
    emit('confirm', {
      method: selectedMethod.value,
      type: selectedType.value
    })
  } catch (error) {
    ElMessage.error('支付失败，请重试')
  } finally {
    loading.value = false
  }
}

const fetchEnabledPaymentMethods = async () => {
  enabledPaymentMethods.value = paymentMethods
  supportedPaymentTypes.value = paymentTypes
}

onMounted(() => {
  fetchEnabledPaymentMethods()
})
</script>

<style scoped>
.payment-selector {
  padding: 20px;
}

.payment-methods {
  max-width: 600px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-option {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.payment-option:hover {
  border-color: #409eff;
  background-color: #f5f7fa;
}

.payment-option.active {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.payment-icon {
  margin-right: 16px;
  color: #409eff;
}

.payment-info {
  flex: 1;
}

.payment-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.payment-desc {
  font-size: 14px;
  color: #909399;
}

.payment-check {
  margin-left: 12px;
}

.payment-type {
  margin-top: 20px;
}

.payment-actions {
  margin-top: 30px;
  text-align: center;
}

.payment-actions .el-button {
  width: 200px;
}
</style>
