<template>
  <view class="my-claims">
    <van-tabs v-model:active="activeTab" sticky>
      <van-tab title="全部">
        <view class="claims-list">
          <van-card
            v-for="claim in claims"
            :key="claim.id"
            class="claim-card"
          >
            <template #title>
              <view class="claim-header">
                <text class="claim-number">理赔单号：{{ claim.claimNumber }}</text>
                <van-tag :type="getStatusTagType(claim.status)" size="medium">
                  {{ getStatusText(claim.status) }}
                </van-tag>
              </view>
            </template>
            
            <template #desc>
              <view class="claim-info">
                <view class="info-row">
                  <text class="info-label">理赔类型</text>
                  <text class="info-value">{{ claim.claimType }}</text>
                </view>
                <view class="info-row">
                  <text class="info-label">理赔金额</text>
                  <text class="info-value amount">¥{{ claim.claimAmount }}</text>
                </view>
                <view class="info-row">
                  <text class="info-label">申请时间</text>
                  <text class="info-value">{{ claim.applyDate }}</text>
                </view>
                <view class="info-row" v-if="claim.status === 'approved'">
                  <text class="info-label">赔付金额</text>
                  <text class="info-value amount">¥{{ claim.approvedAmount }}</text>
                </view>
              </view>
            </template>
            
            <template #footer>
              <view class="claim-actions">
                <van-button size="small" round @click="viewDetail(claim.id)">
                  查看详情
                </van-button>
                <van-button 
                  v-if="claim.status === 'pending'" 
                  size="small" 
                  round 
                  type="danger"
                  @click="cancelClaim(claim.id)"
                >
                  取消申请
                </van-button>
              </view>
            </template>
          </van-card>
          
          <van-empty v-if="claims.length === 0" description="暂无理赔记录" />
        </view>
      </van-tab>
      
      <van-tab title="处理中">
        <view class="claims-list">
          <van-card
            v-for="claim in pendingClaims"
            :key="claim.id"
            class="claim-card"
          >
            <template #title>
              <view class="claim-header">
                <text class="claim-number">理赔单号：{{ claim.claimNumber }}</text>
                <van-tag type="warning" size="medium">
                  {{ getStatusText(claim.status) }}
                </van-tag>
              </view>
            </template>
            
            <template #desc>
              <view class="claim-info">
                <view class="info-row">
                  <text class="info-label">理赔类型</text>
                  <text class="info-value">{{ claim.claimType }}</text>
                </view>
                <view class="info-row">
                  <text class="info-label">理赔金额</text>
                  <text class="info-value amount">¥{{ claim.claimAmount }}</text>
                </view>
                <view class="info-row">
                  <text class="info-label">申请时间</text>
                  <text class="info-value">{{ claim.applyDate }}</text>
                </view>
              </view>
            </template>
            
            <template #footer>
              <view class="claim-actions">
                <van-button size="small" round @click="viewDetail(claim.id)">
                  查看详情
                </van-button>
              </view>
            </template>
          </van-card>
          
          <van-empty v-if="pendingClaims.length === 0" description="暂无处理中的理赔" />
        </view>
      </van-tab>
      
      <van-tab title="已完成">
        <view class="claims-list">
          <van-card
            v-for="claim in completedClaims"
            :key="claim.id"
            class="claim-card"
          >
            <template #title>
              <view class="claim-header">
                <text class="claim-number">理赔单号：{{ claim.claimNumber }}</text>
                <van-tag :type="claim.status === 'approved' ? 'success' : 'danger'" size="medium">
                  {{ getStatusText(claim.status) }}
                </van-tag>
              </view>
            </template>
            
            <template #desc>
              <view class="claim-info">
                <view class="info-row">
                  <text class="info-label">理赔类型</text>
                  <text class="info-value">{{ claim.claimType }}</text>
                </view>
                <view class="info-row">
                  <text class="info-label">理赔金额</text>
                  <text class="info-value amount">¥{{ claim.claimAmount }}</text>
                </view>
                <view class="info-row">
                  <text class="info-label">申请时间</text>
                  <text class="info-value">{{ claim.applyDate }}</text>
                </view>
                <view class="info-row" v-if="claim.status === 'approved'">
                  <text class="info-label">赔付金额</text>
                  <text class="info-value amount">¥{{ claim.approvedAmount }}</text>
                </view>
              </view>
            </template>
            
            <template #footer>
              <view class="claim-actions">
                <van-button size="small" round @click="viewDetail(claim.id)">
                  查看详情
                </van-button>
              </view>
            </template>
          </van-card>
          
          <van-empty v-if="completedClaims.length === 0" description="暂无已完成的理赔" />
        </view>
      </van-tab>
    </van-tabs>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { showSuccessToast, showFailToast, showConfirmDialog } from 'vant'

interface Claim {
  id: number
  claimNumber: string
  claimType: string
  claimAmount: number
  approvedAmount?: number
  status: 'pending' | 'processing' | 'approved' | 'rejected'
  applyDate: string
}

const loading = ref(false)
const activeTab = ref(0)
const claims = ref<Claim[]>([])

const pendingClaims = computed(() => {
  return claims.value.filter(c => c.status === 'pending' || c.status === 'processing')
})

const completedClaims = computed(() => {
  return claims.value.filter(c => c.status === 'approved' || c.status === 'rejected')
})

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'processing':
      return 'primary'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'danger'
    default:
      return 'default'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审核'
    case 'processing':
      return '处理中'
    case 'approved':
      return '已批准'
    case 'rejected':
      return '已拒绝'
    default:
      return status
  }
}

const viewDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/insurance/claim-detail?id=${id}`
  })
}

const cancelClaim = async (id: number) => {
  try {
    await showConfirmDialog({
      title: '提示',
      message: '确定要取消该理赔申请吗？'
    })
    
    showSuccessToast('取消成功')
    loadClaims()
  } catch (error) {
    // 用户取消
  }
}

const loadClaims = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    claims.value = [
      {
        id: 1,
        claimNumber: 'C2025110001',
        claimType: '意外医疗',
        claimAmount: 5000,
        approvedAmount: 4500,
        status: 'approved',
        applyDate: '2025-01-15'
      },
      {
        id: 2,
        claimNumber: 'C2025110002',
        claimType: '疾病治疗',
        claimAmount: 3000,
        status: 'processing',
        applyDate: '2025-01-20'
      },
      {
        id: 3,
        claimNumber: 'C2025110003',
        claimType: '手术费用',
        claimAmount: 8000,
        status: 'pending',
        applyDate: '2025-01-22'
      }
    ]
  } catch (error) {
    showFailToast('加载理赔列表失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadClaims()
})
</script>

<style scoped lang="scss">
.my-claims {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.claims-list {
  padding: 16px;
}

.claim-card {
  margin-bottom: 16px;
  border-radius: 12px;
  overflow: hidden;
}

.claim-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.claim-number {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.claim-info {
  margin-top: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-label {
  font-size: 13px;
  color: #999999;
}

.info-value {
  font-size: 14px;
  color: #333333;
  
  &.amount {
    font-weight: bold;
    color: #f44336;
  }
}

.claim-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
