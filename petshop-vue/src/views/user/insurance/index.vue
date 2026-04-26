<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserInsurances, type Insurance } from '@/api/medical'
import { FirstAidKit, Document, Phone, CircleCheck, Money, QuestionFilled } from '@element-plus/icons-vue'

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
const insurances = ref<Insurance[]>([])
const activeTab = ref('available')

const userInsurances = ref<UserInsurance[]>([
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
])

const purchaseDialogVisible = ref(false)
const selectedInsurance = ref<Insurance | null>(null)
const detailDialogVisible = ref(false)
const claimDialogVisible = ref(false)

const fetchInsurances = async () => {
  loading.value = true
  try {
    const res = await getUserInsurances()
    // request.ts拦截器已解包，res直接是数据数组
    insurances.value = res || []
  } catch {
    ElMessage.error('获取保险产品失败')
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

const handleClaim = () => {
  claimDialogVisible.value = true
}

const confirmPurchase = async () => {
  if (!selectedInsurance.value) return
  
  try {
    await ElMessageBox.confirm(
      `确认购买${selectedInsurance.value.name}？保费：¥${selectedInsurance.value.premium}/年`,
      '购买确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('购买成功，保单将在 1-3 个工作日内生效')
    purchaseDialogVisible.value = false
    selectedInsurance.value = null
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('购买失败')
    }
  }
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'active':
      return 'success'
    case 'expired':
      return 'info'
    case 'pending':
      return 'warning'
    default:
      return 'info'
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

const claimSupportInfo = [
  { icon: Phone, title: '客服电话', content: '400-888-8888', description: '工作日 9:00-18:00' },
  { icon: Document, title: '在线理赔', content: '提交材料', description: '24 小时在线申请' },
  { icon: CheckCircle, title: '理赔进度', content: '实时查询', description: '透明化理赔流程' },
  { icon: Money, title: '赔付时效', content: '3-5 工作日', description: '快速赔付到账' }
]

onMounted(() => {
  fetchInsurances()
})
</script>

<template>
  <div class="insurance-page">
    <div class="page-header">
      <h1 class="page-title">保险管理</h1>
      <p class="page-description">为宠物提供全面的医疗保障</p>
    </div>

    <div class="container">
      <el-tabs v-model="activeTab" class="insurance-tabs">
        <el-tab-pane label="可选保险" name="available" />
        <el-tab-pane label="我的保单" name="my-insurance" />
        <el-tab-pane label="理赔支持" name="claim-support" />
      </el-tabs>

      <div v-loading="loading" class="tab-content">
        <template v-if="activeTab === 'available'">
          <div class="insurances-grid">
            <el-card
              v-for="insurance in insurances"
              :key="insurance.id"
              class="insurance-card"
              shadow="hover"
            >
              <div class="insurance-header">
                <div class="insurance-logo">
                  <el-icon :size="40" color="#4CAF50"><Shield /></el-icon>
                </div>
                <div class="insurance-info">
                  <h3 class="insurance-name">{{ insurance.name }}</h3>
                  <p class="insurance-company">{{ insurance.description || '保险公司' }}</p>
                </div>
              </div>

              <div class="insurance-coverage">
                <div class="coverage-title">保障范围</div>
                <div class="coverage-tags">
                  <el-tag
                    v-for="(item, index) in insurance.coverage.slice(0, 4)"
                    :key="index"
                    size="small"
                    effect="plain"
                  >
                    {{ item }}
                  </el-tag>
                </div>
              </div>

              <el-divider />

              <div class="insurance-details">
                <div class="detail-item">
                  <span class="detail-label">保费</span>
                  <span class="detail-value price">¥{{ insurance.premium }}/年</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">最高赔付</span>
                  <span class="detail-value">¥{{ insurance.maxCoverage }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">免赔额</span>
                  <span class="detail-value">¥{{ insurance.deductible }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">有效期</span>
                  <span class="detail-value">{{ insurance.validDays }}天</span>
                </div>
              </div>

              <div class="insurance-age-limit" v-if="insurance.ageLimitMin || insurance.ageLimitMax">
                <el-icon><Question /></el-icon>
                <span>适用年龄：{{ insurance.ageLimitMin }}-{{ insurance.ageLimitMax }}岁</span>
              </div>

              <div class="insurance-footer">
                <el-button type="primary" round block @click="handlePurchase(insurance)">
                  立即投保
                </el-button>
                <el-button round block @click="handleViewDetail(insurance)">
                  查看详情
                </el-button>
              </div>
            </el-card>

            <el-empty v-if="insurances.length === 0 && !loading" description="暂无保险产品" />
          </div>
        </template>

        <template v-if="activeTab === 'my-insurance'">
          <div class="my-insurance">
            <el-card
              v-for="policy in userInsurances"
              :key="policy.id"
              class="policy-card"
            >
              <div class="policy-header">
                <div class="policy-status">
                  <el-tag :type="getStatusTagType(policy.status)" size="large">
                    {{ getStatusText(policy.status) }}
                  </el-tag>
                  <div class="policy-number">
                    保单号：{{ policy.policyNumber }}
                  </div>
                </div>
                <div class="policy-company">
                  <el-icon :size="32" color="#4CAF50"><Shield /></el-icon>
                  <span>{{ policy.insuranceCompany }}</span>
                </div>
              </div>

              <div class="policy-body">
                <div class="policy-info">
                  <h3 class="policy-name">{{ policy.insuranceName }}</h3>
                  <div class="policy-pet">
                    <span>被保宠物：{{ policy.petName }}</span>
                  </div>
                </div>

                <div class="policy-dates">
                  <div class="date-item">
                    <span class="date-label">生效日期</span>
                    <span class="date-value">{{ policy.startDate }}</span>
                  </div>
                  <div class="date-item">
                    <span class="date-label">到期日期</span>
                    <span class="date-value">{{ policy.endDate }}</span>
                  </div>
                  <div class="date-item" v-if="policy.status === 'active'">
                    <span class="date-label">剩余天数</span>
                    <span class="date-value highlight">{{ getDaysUntilExpiry(policy.endDate) }}天</span>
                  </div>
                </div>
              </div>

              <el-divider />

              <div class="policy-coverage">
                <div class="coverage-title">保障范围</div>
                <div class="coverage-tags">
                  <el-tag
                    v-for="(item, index) in policy.coverage"
                    :key="index"
                    size="small"
                    effect="plain"
                  >
                    {{ item }}
                  </el-tag>
                </div>
              </div>

              <div class="policy-premium">
                <span class="premium-label">保费</span>
                <span class="premium-value">¥{{ policy.premium }}</span>
              </div>

              <div class="policy-actions">
                <el-button type="primary" round @click="handleClaim">
                  申请理赔
                </el-button>
                <el-button round>
                  下载保单
                </el-button>
                <el-button round>
                  续保
                </el-button>
              </div>
            </el-card>

            <el-empty v-if="userInsurances.length === 0" description="暂无有效保单" />
          </div>
        </template>

        <template v-if="activeTab === 'claim-support'">
          <div class="claim-support">
            <el-card class="support-intro-card">
              <template #header>
                <h3 class="card-title">理赔支持</h3>
              </template>

              <div class="support-grid">
                <div
                  v-for="(item, index) in claimSupportInfo"
                  :key="index"
                  class="support-item"
                >
                  <div class="support-icon">
                    <el-icon :size="40"><component :is="item.icon" /></el-icon>
                  </div>
                  <div class="support-info">
                    <div class="support-title">{{ item.title }}</div>
                    <div class="support-content">{{ item.content }}</div>
                    <div class="support-description">{{ item.description }}</div>
                  </div>
                </div>
              </div>
            </el-card>

            <el-card class="claim-guide-card">
              <template #header>
                <h3 class="card-title">理赔流程</h3>
              </template>

              <el-steps direction="vertical" :space="200">
                <el-step
                  title="提交申请"
                  description="在线提交理赔申请，上传所需材料"
                />
                <el-step
                  title="材料审核"
                  description="保险公司审核提交的材料"
                />
                <el-step
                  title="审核通过"
                  description="审核通过后，确认赔付金额"
                />
                <el-step
                  title="赔付到账"
                  description="赔付金额 3-5 个工作日内到账"
                />
              </el-steps>
            </el-card>

            <el-card class="claim-materials-card">
              <template #header>
                <h3 class="card-title">理赔所需材料</h3>
              </template>

              <ul class="materials-list">
                <li>
                  <el-icon color="#4CAF50"><CheckCircle /></el-icon>
                  <div>
                    <strong>理赔申请书</strong>
                    <p>填写完整的理赔申请表</p>
                  </div>
                </li>
                <li>
                  <el-icon color="#4CAF50"><CheckCircle /></el-icon>
                  <div>
                    <strong>保单原件</strong>
                    <p>有效的保险单证明文件</p>
                  </div>
                </li>
                <li>
                  <el-icon color="#4CAF50"><CheckCircle /></el-icon>
                  <div>
                    <strong>身份证明</strong>
                    <p>被保险人身份证明文件</p>
                  </div>
                </li>
                <li>
                  <el-icon color="#4CAF50"><CheckCircle /></el-icon>
                  <div>
                    <strong>医疗证明</strong>
                    <p>医院出具的诊断证明、病历、费用清单等</p>
                  </div>
                </li>
                <li>
                  <el-icon color="#4CAF50"><CheckCircle /></el-icon>
                  <div>
                    <strong>费用发票</strong>
                    <p>医疗费用原始发票</p>
                  </div>
                </li>
              </ul>
            </el-card>
          </div>
        </template>
      </div>
    </div>

    <el-dialog
      v-model="purchaseDialogVisible"
      title="投保确认"
      width="600px"
    >
      <div v-if="selectedInsurance" class="purchase-dialog">
        <div class="purchase-header">
          <el-icon :size="48" color="#4CAF50"><Shield /></el-icon>
          <h3>{{ selectedInsurance.name }}</h3>
        </div>

        <el-descriptions :column="1" border>
          <el-descriptions-item label="保险公司">{{ selectedInsurance.description }}</el-descriptions-item>
          <el-descriptions-item label="保费">¥{{ selectedInsurance.premium }}/年</el-descriptions-item>
          <el-descriptions-item label="最高赔付">¥{{ selectedInsurance.maxCoverage }}</el-descriptions-item>
          <el-descriptions-item label="免赔额">¥{{ selectedInsurance.deductible }}</el-descriptions-item>
          <el-descriptions-item label="有效期">{{ selectedInsurance.validDays }}天</el-descriptions-item>
        </el-descriptions>

        <div class="purchase-coverage">
          <h4>保障范围</h4>
          <div class="coverage-tags">
            <el-tag
              v-for="(item, index) in selectedInsurance.coverage"
              :key="index"
              effect="plain"
            >
              {{ item }}
            </el-tag>
          </div>
        </div>

        <el-alert
          title="投保须知"
          type="info"
          :closable="false"
          show-icon
        >
          <ul>
            <li>请确保宠物年龄在{{ selectedInsurance.ageLimitMin }}-{{ selectedInsurance.ageLimitMax }}岁之间</li>
            <li>保单将在支付成功后 1-3 个工作日内生效</li>
            <li>请仔细阅读保险条款，了解免责条款</li>
          </ul>
        </el-alert>
      </div>

      <template #footer>
        <el-button @click="purchaseDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmPurchase">确认投保</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailDialogVisible"
      :title="selectedInsurance?.name"
      width="700px"
    >
      <div v-if="selectedInsurance" class="detail-dialog">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="保险名称">{{ selectedInsurance.name }}</el-descriptions-item>
          <el-descriptions-item label="保险公司">{{ selectedInsurance.description }}</el-descriptions-item>
          <el-descriptions-item label="保费">¥{{ selectedInsurance.premium }}/年</el-descriptions-item>
          <el-descriptions-item label="最高赔付">¥{{ selectedInsurance.maxCoverage }}</el-descriptions-item>
          <el-descriptions-item label="免赔额">¥{{ selectedInsurance.deductible }}</el-descriptions-item>
          <el-descriptions-item label="有效期">{{ selectedInsurance.validDays }}天</el-descriptions-item>
          <el-descriptions-item label="适用年龄">{{ selectedInsurance.ageLimitMin }}-{{ selectedInsurance.ageLimitMax }}岁</el-descriptions-item>
          <el-descriptions-item label="适用宠物类型">{{ selectedInsurance.petType || '全品种' }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-coverage">
          <h4>保障范围</h4>
          <ul class="coverage-list">
            <li v-for="(item, index) in selectedInsurance.coverage" :key="index">
              <el-icon color="#4CAF50"><CheckCircle /></el-icon>
              {{ item }}
            </li>
          </ul>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePurchase(selectedInsurance!)">立即投保</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="claimDialogVisible"
      title="理赔申请"
      width="600px"
    >
      <div class="claim-dialog">
        <el-alert
          title="理赔提示"
          type="warning"
          :closable="false"
          show-icon
          class="mb-4"
        >
          请确保您已准备好所有理赔材料，包括医疗证明、费用发票等。理赔申请提交后，我们将在 3-5 个工作日内完成审核。
        </el-alert>

        <el-steps direction="vertical" :space="180">
          <el-step
            title="准备材料"
            description="收集所有理赔所需材料"
          />
          <el-step
            title="在线提交"
            description="上传材料并提交申请"
          />
          <el-step
            title="等待审核"
            description="保险公司审核材料"
          />
          <el-step
            title="赔付到账"
            description="审核通过后赔付"
          />
        </el-steps>

        <div class="claim-contact">
          <h4>需要帮助？</h4>
          <p>如有任何疑问，请联系客服：</p>
          <div class="contact-info">
            <el-icon><Phone /></el-icon>
            <span>400-888-8888</span>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="claimDialogVisible = false">关闭</el-button>
        <el-button type="primary">开始申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.insurance-page {
  min-height: 100vh;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding-top: 20px;
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  color: #333333;
  margin: 0 0 12px 0;
}

.page-description {
  font-size: 16px;
  color: #666666;
  margin: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.insurance-tabs {
  margin-bottom: 24px;
  background-color: #fff;
  padding: 0 20px;
  border-radius: 8px;
}

.tab-content {
  min-height: 400px;
}

.insurances-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
  padding: 20px 0;
}

.insurance-card {
  border-radius: 12px;
  transition: all 0.3s ease;
}

.insurance-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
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
  margin: 0 0 4px 0;
}

.insurance-company {
  font-size: 14px;
  color: #666666;
  margin: 0;
}

.insurance-coverage {
  margin-bottom: 16px;
}

.coverage-title {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 12px;
}

.coverage-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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
}

.detail-value.price {
  color: #f44336;
  font-size: 18px;
}

.insurance-age-limit {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666666;
  margin-bottom: 16px;
  padding: 8px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.insurance-footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.my-insurance {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px 0;
}

.policy-card {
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
  margin: 0 0 8px 0;
}

.policy-pet {
  font-size: 14px;
  color: #666666;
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
}

.date-value.highlight {
  color: #f44336;
  font-weight: bold;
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
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px 0;
}

.support-intro-card,
.claim-guide-card,
.claim-materials-card {
  border-radius: 8px;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.support-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  padding: 16px;
}

.support-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.support-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.support-icon {
  width: 60px;
  height: 60px;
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
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 4px;
}

.support-content {
  font-size: 18px;
  font-weight: bold;
  color: #4CAF50;
  margin-bottom: 4px;
}

.support-description {
  font-size: 13px;
  color: #999999;
}

.materials-list {
  list-style: none;
  padding: 16px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.materials-list li {
  display: flex;
  gap: 12px;
}

.materials-list li > div {
  flex: 1;
}

.materials-list li strong {
  display: block;
  font-size: 15px;
  color: #333333;
  margin-bottom: 4px;
}

.materials-list li p {
  font-size: 14px;
  color: #666666;
  margin: 0;
}

.purchase-dialog,
.detail-dialog,
.claim-dialog {
  padding: 20px;
}

.purchase-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.purchase-header h3 {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.purchase-coverage,
.detail-coverage {
  margin-top: 20px;
}

.purchase-coverage h4,
.detail-coverage h4,
.claim-contact h4 {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin: 0 0 12px 0;
}

.coverage-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coverage-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  color: #666666;
}

.claim-contact {
  margin-top: 24px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.claim-contact h4 {
  margin: 0 0 8px 0;
}

.claim-contact p {
  font-size: 14px;
  color: #666666;
  margin: 0 0 12px 0;
}

.contact-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: bold;
  color: #4CAF50;
}

.mb-4 {
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .insurance-page {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .insurances-grid {
    grid-template-columns: 1fr;
  }

  .insurance-details {
    grid-template-columns: 1fr;
  }

  .policy-header,
  .policy-body {
    flex-direction: column;
    gap: 16px;
  }

  .policy-dates {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .policy-actions {
    flex-direction: column;
  }

  .support-grid {
    grid-template-columns: 1fr;
  }
}
</style>
