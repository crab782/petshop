<template>
  <view class="claim-detail">
    <van-cell-group inset v-if="claim">
      <van-cell title="理赔信息" />
      <van-cell title="理赔单号" :value="claim.claimNumber" />
      <van-cell title="理赔类型" :value="claim.claimType" />
      <van-cell title="理赔状态">
        <template #value>
          <van-tag :type="getStatusTagType(claim.status)" size="medium">
            {{ getStatusText(claim.status) }}
          </van-tag>
        </template>
      </van-cell>
    </van-cell-group>
    
    <van-cell-group inset title="理赔金额">
      <van-cell title="申请金额" :value="`¥${claim.claimAmount}`" />
      <van-cell 
        v-if="claim.status === 'approved'" 
        title="批准金额" 
        :value="`¥${claim.approvedAmount}`" 
      />
      <van-cell title="申请时间" :value="claim.applyDate" />
      <van-cell 
        v-if="claim.status === 'approved'" 
        title="批准时间" 
        :value="claim.approveDate" 
      />
    </van-cell-group>
    
    <van-cell-group inset title="保单信息">
      <van-cell title="保单号" :value="claim.policyNumber" />
      <van-cell title="被保宠物" :value="claim.petName" />
      <van-cell title="保险名称" :value="claim.insuranceName" />
    </van-cell-group>
    
    <van-cell-group inset title="出险信息">
      <van-cell title="出险日期" :value="claim.incidentDate" />
      <van-cell title="出险说明" :value="claim.description" :label="claim.description" />
    </van-cell-group>
    
    <van-cell-group inset title="理赔材料">
      <van-grid :column-num="3" :border="false">
        <van-grid-item
          v-for="(file, index) in claim.files"
          :key="index"
          :icon="file.type === 'image' ? 'photo-o' : 'description'"
          :text="file.name"
          @click="previewFile(file)"
        />
      </van-grid>
    </van-cell-group>
    
    <van-cell-group inset title="银行账户">
      <van-cell title="开户银行" :value="claim.bankName" />
      <van-cell title="银行账号" :value="claim.bankAccount" />
      <van-cell title="账户名称" :value="claim.accountName" />
    </van-cell-group>
    
    <van-cell-group 
      v-if="claim.status === 'processing' || claim.status === 'approved'" 
      inset 
      title="处理进度"
    >
      <van-steps direction="vertical" :active="getStepActive(claim.status)">
        <van-step>
          <text>提交申请</text>
          <text>{{ claim.applyDate }}</text>
        </van-step>
        <van-step>
          <text>材料审核</text>
          <text>审核中</text>
        </van-step>
        <van-step>
          <text>审核完成</text>
          <text v-if="claim.status === 'approved'">{{ claim.approveDate }}</text>
        </van-step>
        <van-step>
          <text>赔付到账</text>
          <text v-if="claim.status === 'approved'">预计 3-5 工作日</text>
        </van-step>
      </van-steps>
    </van-cell-group>
    
    <van-cell-group 
      v-if="claim.status === 'rejected'" 
      inset 
      title="拒绝原因"
    >
      <van-cell :value="claim.rejectReason" />
    </van-cell-group>
    
    <view class="action-buttons" v-if="claim && claim.status === 'pending'">
      <van-button type="danger" round block @click="cancelClaim">
        取消申请
      </van-button>
    </view>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showSuccessToast, showFailToast, showConfirmDialog, showImagePreview } from 'vant'

interface ClaimFile {
  name: string
  url: string
  type: 'image' | 'document'
}

interface Claim {
  id: number
  claimNumber: string
  claimType: string
  claimAmount: number
  approvedAmount?: number
  status: 'pending' | 'processing' | 'approved' | 'rejected'
  applyDate: string
  approveDate?: string
  rejectReason?: string
  policyNumber: string
  petName: string
  insuranceName: string
  incidentDate: string
  description: string
  bankName: string
  bankAccount: string
  accountName: string
  files: ClaimFile[]
}

const loading = ref(false)
const claim = ref<Claim | null>(null)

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

const getStepActive = (status: string) => {
  switch (status) {
    case 'pending':
      return 0
    case 'processing':
      return 1
    case 'approved':
      return 3
    case 'rejected':
      return 1
    default:
      return 0
  }
}

const previewFile = (file: ClaimFile) => {
  if (file.type === 'image') {
    showImagePreview([file.url])
  } else {
    showSuccessToast('文档预览功能开发中')
  }
}

const cancelClaim = async () => {
  try {
    await showConfirmDialog({
      title: '提示',
      message: '确定要取消该理赔申请吗？'
    })
    
    showSuccessToast('取消成功')
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    // 用户取消
  }
}

const loadClaimDetail = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    claim.value = {
      id: 1,
      claimNumber: 'C2025110001',
      claimType: '意外医疗',
      claimAmount: 5000,
      approvedAmount: 4500,
      status: 'approved',
      applyDate: '2025-01-15',
      approveDate: '2025-01-18',
      policyNumber: 'P2025110001',
      petName: '小白',
      insuranceName: '宠物综合保险基础版',
      incidentDate: '2025-01-10',
      description: '宠物在户外活动时意外受伤，导致腿部骨折，在医院进行了手术治疗',
      bankName: '中国工商银行',
      bankAccount: '6222 **** **** 1234',
      accountName: '张三',
      files: [
        { name: '诊断证明', url: 'https://picsum.photos/200/300', type: 'image' },
        { name: '费用清单', url: 'https://picsum.photos/200/300', type: 'image' },
        { name: '发票照片', url: 'https://picsum.photos/200/300', type: 'image' }
      ]
    }
  } catch (error) {
    showFailToast('加载理赔详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadClaimDetail()
})
</script>

<style scoped lang="scss">
.claim-detail {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
  padding-bottom: 100px;
}

.action-buttons {
  margin-top: 24px;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
