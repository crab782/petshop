<template>
  <view class="insurance-list">
    <van-tabs v-model:active="activeTab" sticky>
      <van-tab title="可选保险">
        <view class="insurance-grid">
          <van-card
            v-for="insurance in insurances"
            :key="insurance.id"
            class="insurance-card"
          >
            <template #title>
              <view class="insurance-header">
                <view class="insurance-logo">
                  <van-icon name="shield-o" size="40px" color="#4CAF50" />
                </view>
                <view class="insurance-info">
                  <text class="insurance-name">{{ insurance.name }}</text>
                  <text class="insurance-company">{{ insurance.description || '保险公司' }}</text>
                </view>
              </view>
            </template>
            
            <template #desc>
              <view class="insurance-coverage">
                <text class="coverage-title">保障范围</text>
                <view class="coverage-tags">
                  <van-tag
                    v-for="(item, index) in insurance.coverage.slice(0, 4)"
                    :key="index"
                    plain
                    size="medium"
                    class="coverage-tag"
                  >
                    {{ item }}
                  </van-tag>
                </view>
              </view>
              
              <view class="insurance-details">
                <view class="detail-item">
                  <text class="detail-label">保费</text>
                  <text class="detail-value price">¥{{ insurance.premium }}/年</text>
                </view>
                <view class="detail-item">
                  <text class="detail-label">最高赔付</text>
                  <text class="detail-value">¥{{ insurance.maxCoverage }}</text>
                </view>
                <view class="detail-item">
                  <text class="detail-label">免赔额</text>
                  <text class="detail-value">¥{{ insurance.deductible }}</text>
                </view>
                <view class="detail-item">
                  <text class="detail-label">有效期</text>
                  <text class="detail-value">{{ insurance.validDays }}天</text>
                </view>
              </view>
            </template>
            
            <template #footer>
              <view class="insurance-footer">
                <van-button type="primary" round block @click="handlePurchase(insurance)">
                  立即投保
                </van-button>
                <van-button round block @click="handleViewDetail(insurance)">
                  查看详情
                </van-button>
              </view>
            </template>
          </van-card>
          
          <van-empty v-if="insurances.length === 0 && !loading" description="暂无保险产品" />
        </view>
      </van-tab>
      
      <van-tab title="我的保单">
        <view class="my-insurance">
          <van-card
            v-for="policy in userInsurances"
            :key="policy.id"
            class="policy-card"
          >
            <template #title>
              <view class="policy-header">
                <view class="policy-status">
                  <van-tag :type="getStatusTagType(policy.status)" size="large">
                    {{ getStatusText(policy.status) }}
                  </van-tag>
                  <text class="policy-number">保单号：{{ policy.policyNumber }}</text>
                </view>
                <view class="policy-company">
                  <van-icon name="shield-o" size="32px" color="#4CAF50" />
                  <text>{{ policy.insuranceCompany }}</text>
                </view>
              </view>
            </template>
            
            <template #desc>
              <view class="policy-body">
                <view class="policy-info">
                  <text class="policy-name">{{ policy.insuranceName }}</text>
                  <text class="policy-pet">被保宠物：{{ policy.petName }}</text>
                </view>
                
                <view class="policy-dates">
                  <view class="date-item">
                    <text class="date-label">生效日期</text>
                    <text class="date-value">{{ policy.startDate }}</text>
                  </view>
                  <view class="date-item">
                    <text class="date-label">到期日期</text>
                    <text class="date-value">{{ policy.endDate }}</text>
                  </view>
                  <view class="date-item" v-if="policy.status === 'active'">
                    <text class="date-label">剩余天数</text>
                    <text class="date-value highlight">{{ getDaysUntilExpiry(policy.endDate) }}天</text>
                  </view>
                </view>
              </view>
              
              <view class="policy-coverage">
                <text class="coverage-title">保障范围</text>
                <view class="coverage-tags">
                  <van-tag
                    v-for="(item, index) in policy.coverage"
                    :key="index"
                    plain
                    size="medium"
                    class="coverage-tag"
                  >
                    {{ item }}
                  </van-tag>
                </view>
              </view>
            </template>
            
            <template #footer>
              <view class="policy-premium">
                <text class="premium-label">保费</text>
                <text class="premium-value">¥{{ policy.premium }}</text>
              </view>
              
              <view class="policy-actions">
                <van-button type="primary" round size="small" @click="handleClaim(policy)">
                  申请理赔
                </van-button>
                <van-button round size="small">下载保单</van-button>
                <van-button round size="small">续保</van-button>
              </view>
            </template>
          </van-card>
          
          <van-empty v-if="userInsurances.length === 0" description="暂无有效保单" />
        </view>
      </van-tab>
      
      <van-tab title="理赔支持">
        <view class="claim-support">
          <van-cell-group inset>
            <van-cell title="理赔支持" />
            <view class="support-grid">
              <view
                v-for="(item, index) in claimSupportInfo"
                :key="index"
                class="support-item"
              >
                <view class="support-icon">
                  <van-icon :name="item.icon" size="40px" />
                </view>
                <view class="support-info">
                  <text class="support-title">{{ item.title }}</text>
                  <text class="support-content">{{ item.content }}</text>
                  <text class="support-description">{{ item.description }}</text>
                </view>
              </view>
            </view>
          </van-cell-group>
          
          <van-cell-group inset title="理赔流程">
            <van-steps direction="vertical" :active="0">
              <van-step>
                <text>提交申请</text>
                <text>在线提交理赔申请，上传所需材料</text>
              </van-step>
              <van-step>
                <text>材料审核</text>
                <text>保险公司审核提交的材料</text>
              </van-step>
              <van-step>
                <text>审核通过</text>
                <text>审核通过后，确认赔付金额</text>
              </van-step>
              <van-step>
                <text>赔付到账</text>
                <text>赔付金额 3-5 个工作日内到账</text>
              </van-step>
            </van-steps>
          </van-cell-group>
          
          <van-cell-group inset title="理赔所需材料">
            <van-cell
              v-for="(material, index) in claimMaterials"
              :key="index"
              :title="material.title"
              :label="material.description"
              icon="passed"
            />
          </van-cell-group>
        </view>
      </van-tab>
    </van-tabs>
    
    <van-dialog
      v-model:show="purchaseDialogVisible"
      title="投保确认"
      show-cancel-button
      @confirm="confirmPurchase"
    >
      <view v-if="selectedInsurance" class="purchase-dialog">
        <view class="purchase-header">
          <van-icon name="shield-o" size="48px" color="#4CAF50" />
          <text class="purchase-title">{{ selectedInsurance.name }}</text>
        </view>
        
        <van-cell-group inset>
          <van-cell title="保险公司" :value="selectedInsurance.description" />
          <van-cell title="保费" :value="`¥${selectedInsurance.premium}/年`" />
          <van-cell title="最高赔付" :value="`¥${selectedInsurance.maxCoverage}`" />
          <van-cell title="免赔额" :value="`¥${selectedInsurance.deductible}`" />
          <van-cell title="有效期" :value="`${selectedInsurance.validDays}天`" />
        </van-cell-group>
        
        <view class="purchase-coverage">
          <text class="coverage-title">保障范围</text>
          <view class="coverage-tags">
            <van-tag
              v-for="(item, index) in selectedInsurance.coverage"
              :key="index"
              plain
              class="coverage-tag"
            >
              {{ item }}
            </van-tag>
          </view>
        </view>
        
        <van-notice-bar
          left-icon="info-o"
          background="#ecf9ff"
          color="#1989fa"
        >
          请确保宠物年龄在{{ selectedInsurance.ageLimitMin }}-{{ selectedInsurance.ageLimitMax }}岁之间
        </van-notice-bar>
      </view>
    </van-dialog>
    
    <van-dialog
      v-model:show="detailDialogVisible"
      :title="selectedInsurance?.name"
    >
      <view v-if="selectedInsurance" class="detail-dialog">
        <van-cell-group inset>
          <van-cell title="保险名称" :value="selectedInsurance.name" />
          <van-cell title="保险公司" :value="selectedInsurance.description" />
          <van-cell title="保费" :value="`¥${selectedInsurance.premium}/年`" />
          <van-cell title="最高赔付" :value="`¥${selectedInsurance.maxCoverage}`" />
          <van-cell title="免赔额" :value="`¥${selectedInsurance.deductible}`" />
          <van-cell title="有效期" :value="`${selectedInsurance.validDays}天`" />
          <van-cell title="适用年龄" :value="`${selectedInsurance.ageLimitMin}-${selectedInsurance.ageLimitMax}岁`" />
          <van-cell title="适用宠物类型" :value="selectedInsurance.petType || '全品种'" />
        </van-cell-group>
        
        <view class="detail-coverage">
          <text class="coverage-title">保障范围</text>
          <view class="coverage-list">
            <view
              v-for="(item, index) in selectedInsurance.coverage"
              :key="index"
              class="coverage-item"
            >
              <van-icon name="passed" color="#4CAF50" />
              <text>{{ item }}</text>
            </view>
          </view>
        </view>
      </view>
    </van-dialog>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast, showSuccessToast, showFailToast } from 'vant'

interface Insurance {
  id: number
  name: string
  description: string
  coverage: string[]
  premium: number
  maxCoverage: number
  deductible: number
  validDays: number
  ageLimitMin: number
  ageLimitMax: number
  petType?: string
}

interface UserInsurance {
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
}

const loading = ref(false)
const activeTab = ref(0)
const insurances = ref<Insurance[]>([])
const userInsurances = ref<UserInsurance[]>([])
const purchaseDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedInsurance = ref<Insurance | null>(null)

const claimSupportInfo = [
  { icon: 'phone-o', title: '客服电话', content: '400-888-8888', description: '工作日 9:00-18:00' },
  { icon: 'description', title: '在线理赔', content: '提交材料', description: '24 小时在线申请' },
  { icon: 'passed', title: '理赔进度', content: '实时查询', description: '透明化理赔流程' },
  { icon: 'balance-list-o', title: '赔付时效', content: '3-5 工作日', description: '快速赔付到账' }
]

const claimMaterials = [
  { title: '理赔申请书', description: '填写完整的理赔申请表' },
  { title: '保单原件', description: '有效的保险单证明文件' },
  { title: '身份证明', description: '被保险人身份证明文件' },
  { title: '医疗证明', description: '医院出具的诊断证明、病历、费用清单等' },
  { title: '费用发票', description: '医疗费用原始发票' }
]

const fetchInsurances = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    insurances.value = [
      {
        id: 1,
        name: '宠物综合保险基础版',
        description: '平安保险',
        coverage: ['意外医疗', '疾病治疗', '第三者责任', '住院津贴'],
        premium: 999,
        maxCoverage: 50000,
        deductible: 200,
        validDays: 365,
        ageLimitMin: 0,
        ageLimitMax: 10,
        petType: '全品种'
      },
      {
        id: 2,
        name: '宠物综合保险高级版',
        description: '平安保险',
        coverage: ['意外医疗', '疾病治疗', '第三者责任', '住院津贴', '手术费用', '门诊费用'],
        premium: 1999,
        maxCoverage: 100000,
        deductible: 100,
        validDays: 365,
        ageLimitMin: 0,
        ageLimitMax: 10,
        petType: '全品种'
      }
    ]
  } catch (error) {
    showFailToast('获取保险产品失败')
  } finally {
    loading.value = false
  }
}

const handlePurchase = (insurance: Insurance) => {
  selectedInsurance.value = insurance
  purchaseDialogVisible.value = true
}

const handleViewDetail = (insurance: Insurance) => {
  selectedInsurance.value = insurance
  detailDialogVisible.value = true
}

const handleClaim = (policy: UserInsurance) => {
  uni.navigateTo({
    url: `/pages/insurance/claim-apply?policyId=${policy.id}`
  })
}

const confirmPurchase = async () => {
  if (!selectedInsurance.value) return
  
  showSuccessToast('购买成功，保单将在 1-3 个工作日内生效')
  purchaseDialogVisible.value = false
  selectedInsurance.value = null
}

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

onMounted(() => {
  userInsurances.value = [
    {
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
      status: 'active'
    }
  ]
  fetchInsurances()
})
</script>

<style scoped lang="scss">
.insurance-list {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20px;
}

.insurance-grid {
  padding: 16px;
}

.insurance-card {
  margin-bottom: 16px;
  border-radius: 12px;
  overflow: hidden;
}

.insurance-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.insurance-logo {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #e8f5e9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.insurance-info {
  flex: 1;
}

.insurance-name {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  display: block;
  margin-bottom: 4px;
}

.insurance-company {
  font-size: 14px;
  color: #666666;
  display: block;
}

.insurance-coverage {
  margin-bottom: 16px;
}

.coverage-title {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 12px;
  display: block;
}

.coverage-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.coverage-tag {
  margin: 4px;
}

.insurance-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 13px;
  color: #999999;
}

.detail-value {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  
  &.price {
    color: #f44336;
    font-size: 18px;
  }
}

.insurance-footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.my-insurance {
  padding: 16px;
}

.policy-card {
  margin-bottom: 16px;
  border-radius: 12px;
  overflow: hidden;
}

.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.policy-status {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.policy-number {
  font-size: 13px;
  color: #999999;
}

.policy-company {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 500;
  color: #333333;
}

.policy-body {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.policy-info {
  flex: 1;
}

.policy-name {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  display: block;
  margin-bottom: 8px;
}

.policy-pet {
  font-size: 14px;
  color: #666666;
  display: block;
}

.policy-dates {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.date-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.date-label {
  font-size: 12px;
  color: #999999;
}

.date-value {
  font-size: 14px;
  color: #333333;
  font-weight: 500;
  
  &.highlight {
    color: #f44336;
    font-weight: bold;
  }
}

.policy-coverage {
  margin-bottom: 16px;
}

.policy-premium {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f5f5f5;
  border-radius: 8px;
  margin-bottom: 16px;
}

.premium-label {
  font-size: 14px;
  color: #666666;
}

.premium-value {
  font-size: 24px;
  font-weight: bold;
  color: #f44336;
}

.policy-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.claim-support {
  padding: 16px;
}

.support-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 16px;
}

.support-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.support-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #e8f5e9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4CAF50;
  flex-shrink: 0;
}

.support-info {
  flex: 1;
}

.support-title {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 4px;
  display: block;
}

.support-content {
  font-size: 16px;
  font-weight: bold;
  color: #4CAF50;
  margin-bottom: 4px;
  display: block;
}

.support-description {
  font-size: 12px;
  color: #999999;
  display: block;
}

.purchase-dialog,
.detail-dialog {
  padding: 20px;
}

.purchase-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.purchase-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
}

.purchase-coverage,
.detail-coverage {
  margin-top: 20px;
  padding: 0 16px;
}

.coverage-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coverage-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666666;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
