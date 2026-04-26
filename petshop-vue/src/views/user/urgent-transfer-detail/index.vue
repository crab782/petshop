<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User, Phone, Location, Clock, Warning, WarningFilled } from '@element-plus/icons-vue'

interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  gender?: 'male' | 'female'
  originalPrice: number
  transferPrice: number
  image: string
  images?: string[]
  reason: string
  description: string
  condition?: string
  location: string
  contactPhone: string
  userId: number
  userName: string
  urgency: 'normal' | 'urgent' | 'very_urgent'
  status: 'available' | 'sold' | 'reserved'
  createdAt: string
  views?: number
  contactCount?: number
  detailedDescription?: string
  purchaseChannel?: string
  purchaseTime?: string
  warrantyInfo?: string
  deliveryMethod?: string
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const transfer = ref<UrgentTransfer | null>(null)
const contactLoading = ref(false)
const contactDialogVisible = ref(false)
const contactForm = ref({
  name: '',
  phone: '',
  message: ''
})

const canContact = computed(() => {
  return transfer.value?.status === 'available'
})

const getDiscountRate = computed(() => {
  if (!transfer.value || !transfer.value.originalPrice || !transfer.value.transferPrice) return 0
  const discount = ((transfer.value.originalPrice - transfer.value.transferPrice) / transfer.value.originalPrice) * 100
  return Math.round(discount)
})

const fetchTransfer = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效转让 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/urgent-transfers/${id}`)
    const data = await res.json()
    transfer.value = data.data || data
  } catch {
    ElMessage.error('获取转让详情失败')
  } finally {
    loading.value = false
  }
}

const handleContact = () => {
  if (!transfer.value) return
  
  if (!canContact.value) {
    ElMessage.warning('该转让已结束')
    return
  }
  
  contactDialogVisible.value = true
}

const handleSubmitContact = async () => {
  if (!transfer.value) return

  if (!contactForm.value.phone.trim()) {
    ElMessage.warning('请填写联系电话')
    return
  }

  contactLoading.value = true
  try {
    await fetch(`/api/urgent-transfers/${transfer.value.id}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactForm.value)
    })
    ElMessage.success('联系信息已发送，卖家会尽快与您联系')
    contactDialogVisible.value = false
    
    if (transfer.value.contactPhone) {
      window.location.href = `tel:${transfer.value.contactPhone}`
    }
  } catch {
    ElMessage.error('发送失败')
  } finally {
    contactLoading.value = false
  }
}

const handleDirectCall = () => {
  if (!transfer.value?.contactPhone) {
    ElMessage.warning('暂无联系方式')
    return
  }
  window.location.href = `tel:${transfer.value.contactPhone}`
}

const getTypeLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    cat: '猫',
    dog: '狗',
    supplies: '宠物用品',
    other: '其他'
  }
  return labels[transfer.value.type] || transfer.value.type
}

const getTypeIcon = () => {
  if (!transfer.value) return '🐾'
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    supplies: '🛍️',
    other: '📦'
  }
  return icons[transfer.value.type] || '🐾'
}

const getUrgencyType = () => {
  if (!transfer.value) return 'info'
  const types: Record<string, string> = {
    very_urgent: 'danger',
    urgent: 'warning',
    normal: 'info'
  }
  return types[transfer.value.urgency] || 'info'
}

const getUrgencyLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    very_urgent: '非常紧急',
    urgent: '紧急',
    normal: '普通'
  }
  return labels[transfer.value.urgency] || transfer.value.urgency
}

const getStatusType = () => {
  if (!transfer.value) return 'info'
  const types: Record<string, string> = {
    available: 'success',
    sold: 'info',
    reserved: 'warning'
  }
  return types[transfer.value.status] || 'info'
}

const getStatusLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    available: '可转让',
    sold: '已转让',
    reserved: '已预留'
  }
  return labels[transfer.value.status] || transfer.value.status
}

const getGenderLabel = () => {
  if (!transfer.value?.gender) return ''
  return transfer.value.gender === 'male' ? '公' : '母'
}

onMounted(() => {
  fetchTransfer()
})
</script>

<template>
  <div class="urgent-transfer-detail-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/user/urgent-transfers' }">紧急转让</el-breadcrumb-item>
      <el-breadcrumb-item>转让详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card v-loading="loading" class="transfer-card">
      <div v-if="transfer" class="transfer-content">
        <el-row :gutter="40">
          <el-col :xs="24" :sm="24" :md="12">
            <el-image
              :src="transfer.image || 'https://placeholder.com/400x400'"
              fit="cover"
              class="transfer-image"
              :preview-src-list="[transfer.image || 'https://placeholder.com/400x400']"
            />
          </el-col>
          <el-col :xs="24" :sm="24" :md="12">
            <div class="transfer-info">
              <h2 class="transfer-title">
                {{ transfer.title }}
                <el-tag :type="getUrgencyType()" size="large">
                  {{ getUrgencyLabel() }}
                </el-tag>
                <el-tag
                  v-if="transfer.urgency === 'very_urgent'"
                  type="danger"
                  size="large"
                  class="fire-tag"
                >
                  <el-icon><Fire /></el-icon>
                  急售
                </el-tag>
              </h2>

              <div class="status-row">
                <el-tag :type="getStatusType()" size="large">
                  {{ getStatusLabel() }}
                </el-tag>
                <span class="publish-time">
                  <el-icon><Clock /></el-icon>
                  发布于：{{ new Date(transfer.createdAt).toLocaleDateString() }}
                </span>
              </div>

              <div class="basic-info">
                <div class="info-item">
                  <span class="info-label">类型</span>
                  <span class="info-value">{{ getTypeLabel() }}</span>
                </div>
                <div v-if="transfer.breed" class="info-item">
                  <span class="info-label">品种</span>
                  <span class="info-value">{{ transfer.breed }}</span>
                </div>
                <div v-if="transfer.age" class="info-item">
                  <span class="info-label">年龄</span>
                  <span class="info-value">{{ transfer.age }}岁</span>
                </div>
                <div v-if="transfer.gender" class="info-item">
                  <span class="info-label">性别</span>
                  <span class="info-value">{{ getGenderLabel() }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">位置</span>
                  <span class="info-value">{{ transfer.location }}</span>
                </div>
              </div>

              <div class="price-section">
                <div class="original-price">
                  <span class="price-label">原价</span>
                  <span class="price-value original">¥{{ transfer.originalPrice }}</span>
                </div>
                <div class="transfer-price">
                  <span class="price-label">转让价</span>
                  <span class="price-value current">¥{{ transfer.transferPrice }}</span>
                  <el-tag v-if="getDiscountRate > 0" type="danger" size="large">
                    省{{ getDiscountRate }}%
                  </el-tag>
                </div>
              </div>

              <div class="reason-section">
                <h3>
                  <el-icon><WarningFilled /></el-icon>
                  转让原因
                </h3>
                <p>{{ transfer.reason }}</p>
              </div>

              <div class="action-buttons">
                <el-button
                  v-if="canContact"
                  type="primary"
                  size="large"
                  @click="handleContact"
                >
                  立即联系
                </el-button>
                <el-button
                  v-else
                  type="info"
                  size="large"
                  disabled
                >
                  已结束
                </el-button>
                <el-button
                  :icon="Phone"
                  size="large"
                  @click="handleDirectCall"
                >
                  拨打电话
                </el-button>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-empty v-else description="转让信息不存在" />
    </el-card>

    <el-card class="detail-tabs">
      <el-tabs>
        <el-tab-pane label="详细描述">
          <div class="detail-section">
            <h3>商品介绍</h3>
            <p>{{ transfer?.detailedDescription || transfer?.description || '暂无详细介绍' }}</p>
          </div>

          <div v-if="transfer?.condition" class="detail-section">
            <h3>新旧程度</h3>
            <p>{{ transfer.condition }}</p>
          </div>

          <div v-if="transfer?.purchaseTime" class="detail-section">
            <h3>购买时间</h3>
            <p>{{ transfer.purchaseTime }}</p>
          </div>

          <div v-if="transfer?.purchaseChannel" class="detail-section">
            <h3>购买渠道</h3>
            <p>{{ transfer.purchaseChannel }}</p>
          </div>

          <div v-if="transfer?.warrantyInfo" class="detail-section">
            <h3>保修信息</h3>
            <p>{{ transfer.warrantyInfo }}</p>
          </div>

          <div v-if="transfer?.deliveryMethod" class="detail-section">
            <h3>交付方式</h3>
            <p>{{ transfer.deliveryMethod }}</p>
          </div>
        </el-tab-pane>

        <el-tab-pane label="卖家信息">
          <div class="seller-section">
            <div class="seller-info">
              <div class="seller-avatar">
                <el-avatar :size="60">
                  {{ transfer?.userName?.charAt(0) || 'U' }}
                </el-avatar>
              </div>
              <div class="seller-detail">
                <h3>{{ transfer?.userName || '未知用户' }}</h3>
                <div class="seller-meta">
                  <div class="meta-item">
                    <el-icon><User /></el-icon>
                    <span>ID: {{ transfer?.userId }}</span>
                  </div>
                  <div class="meta-item">
                    <el-icon><Location /></el-icon>
                    <span>{{ transfer?.location }}</span>
                  </div>
                </div>
              </div>
            </div>

            <el-divider />

            <div class="contact-info">
              <h4>联系方式</h4>
              <p v-if="transfer?.contactPhone">
                <el-icon><Phone /></el-icon>
                {{ transfer.contactPhone }}
              </p>
              <p v-else>
                请通过"立即联系"按钮获取联系方式
              </p>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="转让须知">
          <div class="notice-section">
            <el-alert
              title="交易安全提示"
              description="请仔细核实商品信息，建议选择线下当面交易。如遇诈骗请立即报警。"
              type="warning"
              :closable="false"
              show-icon
            />

            <div class="notice-content">
              <h4>交易建议：</h4>
              <ul>
                <li>优先选择公共场所当面交易</li>
                <li>仔细检查商品质量和真伪</li>
                <li>不要轻易提前支付定金或全款</li>
                <li>保留好聊天记录和交易凭证</li>
                <li>如发现虚假信息请及时举报</li>
              </ul>

              <h4>注意事项：</h4>
              <ul>
                <li>活体宠物请确认健康状况和疫苗接种情况</li>
                <li>贵重物品建议携带专业人士协助验货</li>
                <li>交易前确认商品与描述是否一致</li>
                <li>协商好运输方式和费用承担</li>
              </ul>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="contactDialogVisible" title="联系卖家" width="500px">
      <el-form
        :model="contactForm"
        label-width="80px"
        label-position="top"
      >
        <el-form-item label="您的称呼">
          <el-input
            v-model="contactForm.name"
            placeholder="请输入您的称呼"
            maxlength="20"
          />
        </el-form-item>

        <el-form-item label="联系电话" required>
          <el-input
            v-model="contactForm.phone"
            placeholder="请输入您的联系电话"
            maxlength="20"
          />
        </el-form-item>

        <el-form-item label="留言">
          <el-input
            v-model="contactForm.message"
            type="textarea"
            :rows="3"
            placeholder="请输入您想咨询的问题"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-alert
          title="温馨提示"
          description="提交后您将看到卖家的联系方式，同时卖家也会收到您的联系信息。"
          type="info"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="contactDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="contactLoading" @click="handleSubmitContact">
          提交并查看联系方式
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.urgent-transfer-detail-page {
  max-width: 1200px;
  margin: 0 auto;
}

.transfer-card {
  margin-top: 20px;
}

.transfer-content {
  padding: 20px;
}

.transfer-image {
  width: 100%;
  height: 400px;
  border-radius: 8px;
}

.transfer-info {
  padding: 10px 0;
}

.transfer-title {
  margin: 0 0 16px 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.fire-tag {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.status-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.publish-time {
  font-size: 13px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}

.basic-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 24px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-label {
  font-size: 13px;
  color: #909399;
}

.info-value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.price-section {
  background: linear-gradient(135deg, #f56c6c 0%, #ff8c00 100%);
  padding: 20px;
  border-radius: 8px;
  color: white;
  margin-bottom: 24px;
}

.original-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.price-label {
  font-size: 14px;
  opacity: 0.9;
}

.price-value.original {
  font-size: 20px;
  text-decoration: line-through;
  opacity: 0.8;
}

.transfer-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-value.current {
  font-size: 32px;
  font-weight: bold;
}

.reason-section {
  background: #fef0f0;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #f56c6c;
  margin-bottom: 24px;
}

.reason-section h3 {
  margin: 0 0 12px 0;
  color: #f56c6c;
  display: flex;
  align-items: center;
  gap: 8px;
}

.reason-section p {
  margin: 0;
  color: #606266;
  line-height: 1.8;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.action-buttons .el-button {
  flex: 1;
}

.detail-tabs {
  margin-top: 20px;
}

.detail-section {
  padding: 20px;
}

.detail-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 18px;
}

.detail-section p {
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
}

.seller-section {
  padding: 20px;
}

.seller-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.seller-detail h3 {
  margin: 0 0 12px 0;
  color: #303133;
}

.seller-meta {
  display: flex;
  gap: 16px;
}

.seller-meta .meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #909399;
  font-size: 14px;
}

.contact-info h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.contact-info p {
  margin: 0;
  color: #606266;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
}

.notice-section {
  padding: 20px;
}

.notice-content {
  margin-top: 20px;
}

.notice-content h4 {
  margin: 16px 0 12px 0;
  color: #303133;
}

.notice-content ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.notice-content li {
  margin-bottom: 8px;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .basic-info {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .seller-info {
    flex-direction: column;
    text-align: center;
  }
  
  .seller-meta {
    justify-content: center;
  }
}
</style>
