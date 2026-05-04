<template>
  <view class="policy-detail">
    <van-cell-group inset v-if="policy">
      <van-cell title="保单信息" />
      <van-cell title="保单号" :value="policy.policyNumber" />
      <van-cell title="保险名称" :value="policy.insuranceName" />
      <van-cell title="保险公司" :value="policy.insuranceCompany" />
      <van-cell title="被保宠物" :value="policy.petName" />
      <van-cell title="保单状态">
        <template #value>
          <van-tag :type="getStatusTagType(policy.status)" size="medium">
            {{ getStatusText(policy.status) }}
          </van-tag>
        </template>
      </van-cell>
    </van-cell-group>
    
    <van-cell-group inset title="保障期限">
      <van-cell title="生效日期" :value="policy.startDate" />
      <van-cell title="到期日期" :value="policy.endDate" />
      <van-cell title="剩余天数" v-if="policy.status === 'active'">
        <template #value>
          <text class="highlight">{{ getDaysUntilExpiry(policy.endDate) }}天</text>
        </template>
      </van-cell>
    </van-cell-group>
    
    <van-cell-group inset title="保障范围">
      <view class="coverage-section">
        <view class="coverage-tags">
          <van-tag
            v-for="(item, index) in policy.coverage"
            :key="index"
            plain
            size="large"
            class="coverage-tag"
          >
            {{ item }}
          </van-tag>
        </view>
      </view>
    </van-cell-group>
    
    <van-cell-group inset title="费用信息">
      <van-cell title="保费" :value="`¥${policy.premium}`" />
      <van-cell title="最高赔付" :value="`¥${policy.maxCoverage || 50000}`" />
      <van-cell title="免赔额" :value="`¥${policy.deductible || 200}`" />
    </van-cell-group>
    
    <view class="action-buttons">
      <van-button type="primary" round block @click="handleClaim">
        申请理赔
      </van-button>
      <van-button round block @click="handleDownload">
        下载保单
      </van-button>
      <van-button round block @click="handleRenew">
        续保
      </van-button>
    </view>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showSuccessToast, showFailToast } from 'vant'

interface Policy {
  id: number
  insuranceId: number
  insuranceName: string
  insuranceCompany: string
  policyNumber: string
  petName: string
  coverage: string[]
  startDate: string
  endDate: string
  premium: number
  status: 'active' | 'expired' | 'pending'
  maxCoverage?: number
  deductible?: number
}

const loading = ref(false)
const policy = ref<Policy | null>(null)

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'active':
      return 'success'
    case 'expired':
      return 'default'
    case 'pending':
      return 'warning'
    default:
      return 'default'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'active':
      return '保障中'
    case 'expired':
      return '已过期'
    case 'pending':
      return '待生效'
    default:
      return status
  }
}

const getDaysUntilExpiry = (endDate: string) => {
  const end = new Date(endDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

const handleClaim = () => {
  if (!policy.value) return
  uni.navigateTo({
    url: `/pages/insurance/claim-apply?policyId=${policy.value.id}`
  })
}

const handleDownload = () => {
  showSuccessToast('保单下载成功')
}

const handleRenew = () => {
  showSuccessToast('续保申请已提交')
}

const loadPolicyDetail = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    policy.value = {
      id: 1,
      insuranceId: 1,
      insuranceName: '宠物综合保险基础版',
      insuranceCompany: '平安保险',
      policyNumber: 'P2025110001',
      petName: '小白',
      coverage: ['意外医疗', '疾病治疗', '第三者责任'],
      startDate: '2025-06-01',
      endDate: '2026-05-31',
      premium: 999,
      status: 'active',
      maxCoverage: 50000,
      deductible: 200
    }
  } catch (error) {
    showFailToast('加载保单详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPolicyDetail()
})
</script>

<style scoped lang="scss">
.policy-detail {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
  padding-bottom: 100px;
}

.coverage-section {
  padding: 16px;
}

.coverage-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.coverage-tag {
  margin: 4px;
}

.highlight {
  color: #f44336;
  font-weight: bold;
}

.action-buttons {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
