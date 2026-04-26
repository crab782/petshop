<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Phone, Location, DocumentChecked, Trophy, Calendar } from '@element-plus/icons-vue'

interface BreedingPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  bloodline: string
  bloodlineCertificate: boolean
  studFee: number
  location: string
  contactPhone: string
  merchantId: number
  merchantName: string
  description: string
  achievements?: string
  offspringCount?: number
  healthChecks: string[]
  status: 'available' | 'unavailable'
  personality?: string
  pedigree?: string
  serviceDescription?: string
  createdAt: string
}

interface BreedingAppointment {
  id: number
  petId: number
  userId: number
  userName: string
  userPhone: string
  contactAddress: string
  preferredDate: string
  notes: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  createdAt: string
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const pet = ref<BreedingPet | null>(null)
const appointmentForm = ref({
  userPhone: '',
  contactAddress: '',
  preferredDate: '',
  notes: ''
})
const appointmentLoading = ref(false)
const appointmentDialogVisible = ref(false)
const existingAppointment = ref<BreedingAppointment | null>(null)

const canBook = computed(() => {
  return pet.value?.status === 'available' && !existingAppointment.value
})

const fetchPet = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效宠物 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/breeding/pets/${id}`)
    const data = await res.json()
    pet.value = data.data || data
    checkExistingAppointment(id)
  } catch {
    ElMessage.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

const checkExistingAppointment = async (petId: number) => {
  try {
    const res = await fetch(`/api/breeding/appointments/pet/${petId}`)
    const data = await res.json()
    if (data.data) {
      existingAppointment.value = data.data
    }
  } catch {
    existingAppointment.value = null
  }
}

const handleSubmitAppointment = async () => {
  if (!pet.value) return

  if (!appointmentForm.value.userPhone.trim()) {
    ElMessage.warning('请填写联系电话')
    return
  }

  if (!appointmentForm.value.preferredDate) {
    ElMessage.warning('请选择预约日期')
    return
  }

  appointmentLoading.value = true
  try {
    await fetch(`/api/breeding/pets/${pet.value.id}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentForm.value)
    })
    ElMessage.success('预约提交成功，我们会尽快与您联系')
    appointmentDialogVisible.value = false
    checkExistingAppointment(pet.value.id)
  } catch {
    ElMessage.error('提交预约失败')
  } finally {
    appointmentLoading.value = false
  }
}

const handleContact = () => {
  if (!pet.value?.contactPhone) {
    ElMessage.warning('暂无联系方式')
    return
  }
  window.location.href = `tel:${pet.value.contactPhone}`
}

const getTypeLabel = () => {
  if (!pet.value) return ''
  const labels: Record<string, string> = {
    cat: '猫',
    dog: '狗',
    other: '其他'
  }
  return labels[pet.value.type] || pet.value.type
}

const getGenderLabel = () => {
  if (!pet.value) return ''
  return pet.value.gender === 'male' ? '种公' : '种母'
}

const getStatusType = () => {
  if (!pet.value) return 'info'
  return pet.value.status === 'available' ? 'success' : 'info'
}

const getStatusLabel = () => {
  if (!pet.value) return ''
  return pet.value.status === 'available' ? '可预约' : '不可预约'
}

const getMinDate = () => {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

onMounted(() => {
  fetchPet()
})
</script>

<template>
  <div class="breeding-detail-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/user/breeding' }">宠物配对</el-breadcrumb-item>
      <el-breadcrumb-item>配对详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card v-loading="loading" class="pet-card">
      <div v-if="pet" class="pet-content">
        <el-row :gutter="40">
          <el-col :xs="24" :sm="24" :md="12">
            <el-image
              :src="pet.image || 'https://placeholder.com/400x400'"
              fit="cover"
              class="pet-image"
              :preview-src-list="[pet.image || 'https://placeholder.com/400x400']"
            />
          </el-col>
          <el-col :xs="24" :sm="24" :md="12">
            <div class="pet-info">
              <h2 class="pet-name">
                {{ pet.name }}
                <el-tag :type="getStatusType()" size="large">{{ getStatusLabel() }}</el-tag>
              </h2>
              
              <div class="basic-info">
                <div class="info-item">
                  <span class="info-label">类型</span>
                  <span class="info-value">{{ getTypeLabel() }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">品种</span>
                  <span class="info-value">{{ pet.breed }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">年龄</span>
                  <span class="info-value">{{ pet.age }}岁</span>
                </div>
                <div class="info-item">
                  <span class="info-label">性别</span>
                  <span class="info-value">{{ getGenderLabel() }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">位置</span>
                  <span class="info-value">{{ pet.location }}</span>
                </div>
              </div>

              <div class="bloodline-info" v-if="pet.bloodline">
                <h3>血统信息</h3>
                <p>{{ pet.bloodline }}</p>
                <el-tag v-if="pet.bloodlineCertificate" type="success">
                  <el-icon><FileChecked /></el-icon>
                  血统证书
                </el-tag>
              </div>

              <div class="service-info">
                <div class="service-item">
                  <span class="service-label">配种费用</span>
                  <span class="service-price">¥{{ pet.studFee }}</span>
                </div>
                <div class="service-item">
                  <span class="service-label">后代数量</span>
                  <span class="service-value">{{ pet.offspringCount || 0 }}只</span>
                </div>
              </div>

              <div class="action-buttons">
                <el-button
                  v-if="canBook"
                  type="primary"
                  size="large"
                  @click="appointmentDialogVisible = true"
                >
                  预约配对
                </el-button>
                <el-button
                  v-else-if="existingAppointment"
                  type="info"
                  size="large"
                  disabled
                >
                  已预约
                  <el-tag
                    :type="existingAppointment.status === 'confirmed' ? 'success' : 'warning'"
                    size="small"
                  >
                    {{ existingAppointment.status === 'confirmed' ? '已确认' : '审核中' }}
                  </el-tag>
                </el-button>
                <el-button
                  v-else
                  type="info"
                  size="large"
                  disabled
                >
                  不可预约
                </el-button>
                <el-button
                  :icon="Phone"
                  size="large"
                  @click="handleContact"
                >
                  联系商家
                </el-button>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-empty v-else description="宠物不存在" />
    </el-card>

    <el-card class="detail-tabs">
      <el-tabs>
        <el-tab-pane label="宠物详情">
          <div class="detail-section">
            <h3>基本介绍</h3>
            <p>{{ pet?.description || '暂无介绍' }}</p>
          </div>

          <div v-if="pet?.personality" class="detail-section">
            <h3>性格特点</h3>
            <p>{{ pet.personality }}</p>
          </div>

          <div v-if="pet?.pedigree" class="detail-section">
            <h3>血统详情</h3>
            <p>{{ pet.pedigree }}</p>
          </div>

          <div class="detail-section">
            <h3>健康检查</h3>
            <div class="health-checks">
              <el-tag
                v-for="(check, index) in pet?.healthChecks"
                :key="index"
                type="success"
              >
                {{ check }}
              </el-tag>
              <el-empty v-if="!pet?.healthChecks || pet.healthChecks.length === 0" description="暂无健康检查记录" :image-size="80" />
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="服务说明">
          <div class="service-description-section">
            <h3>配种服务说明</h3>
            <p>{{ pet?.serviceDescription || '暂无服务说明' }}</p>
            
            <el-divider />
            
            <h4>服务流程</h4>
            <el-steps direction="vertical" :active="3">
              <el-step title="预约配对" description="在线填写预约信息" />
              <el-step title="确认安排" description="商家联系确认具体时间" />
              <el-step title="进行配对" description="按约定时间地点进行配对" />
              <el-step title="后续跟进" description="孕期咨询和后续服务" />
            </el-steps>

            <el-divider />

            <h4>注意事项</h4>
            <ul class="notice-list">
              <li>请确保您的宠物已完成基础疫苗接种</li>
              <li>配对前建议进行健康检查</li>
              <li>具体时间和地点可与商家协商</li>
              <li>配对后请注意观察宠物状态</li>
            </ul>
          </div>
        </el-tab-pane>

        <el-tab-pane label="我的预约">
          <div v-if="existingAppointment" class="appointment-status">
            <el-result
              :icon="existingAppointment.status === 'confirmed' ? 'success' : 'info'"
              :title="existingAppointment.status === 'confirmed' ? '预约已确认' : '审核中'"
              :sub-title="existingAppointment.status === 'confirmed' ? '请按约定时间前往' : '我们会尽快确认您的预约'"
            >
              <template #extra>
                <el-descriptions title="预约信息" :column="2" border>
                  <el-descriptions-item label="预约时间">
                    {{ new Date(existingAppointment.preferredDate).toLocaleDateString() }}
                  </el-descriptions-item>
                  <el-descriptions-item label="联系电话">
                    {{ existingAppointment.userPhone }}
                  </el-descriptions-item>
                  <el-descriptions-item label="联系地址" :span="2">
                    {{ existingAppointment.contactAddress }}
                  </el-descriptions-item>
                  <el-descriptions-item label="备注" :span="2">
                    {{ existingAppointment.notes || '无' }}
                  </el-descriptions-item>
                </el-descriptions>
              </template>
            </el-result>
          </div>
          <el-empty v-else description="您还没有提交预约" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="appointmentDialogVisible" title="预约配对" width="600px">
      <el-form
        :model="appointmentForm"
        label-width="100px"
        label-position="top"
      >
        <el-form-item label="联系电话" required>
          <el-input
            v-model="appointmentForm.userPhone"
            placeholder="请输入您的联系电话"
            maxlength="20"
          />
        </el-form-item>

        <el-form-item label="联系地址" required>
          <el-input
            v-model="appointmentForm.contactAddress"
            type="textarea"
            :rows="2"
            placeholder="请输入您的详细地址，方便商家安排"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="期望日期" required>
          <el-date-picker
            v-model="appointmentForm.preferredDate"
            type="date"
            placeholder="选择期望日期"
            :disabled-date="(time: Date) => time.getTime() < Date.now() - 86400000"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="备注说明">
          <el-input
            v-model="appointmentForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请填写您的特殊要求或其他说明"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-alert
          title="温馨提示"
          description="提交预约后，商家会与您联系确认具体时间和地点。请保持电话畅通。"
          type="info"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="appointmentDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="appointmentLoading" @click="handleSubmitAppointment">
          提交预约
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.breeding-detail-page {
  max-width: 1200px;
  margin: 0 auto;
}

.pet-card {
  margin-top: 20px;
}

.pet-content {
  padding: 20px;
}

.pet-image {
  width: 100%;
  height: 400px;
  border-radius: 8px;
}

.pet-info {
  padding: 10px 0;
}

.pet-name {
  margin: 0 0 20px 0;
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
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

.bloodline-info {
  margin-bottom: 24px;
  padding: 20px;
  background: #fdf6ec;
  border-radius: 8px;
  border-left: 4px solid #e6a23c;
}

.bloodline-info h3 {
  margin: 0 0 12px 0;
  color: #303133;
}

.bloodline-info p {
  color: #606266;
  line-height: 1.8;
  margin-bottom: 12px;
}

.service-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.service-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.service-label {
  font-size: 13px;
  color: #909399;
}

.service-price {
  font-size: 24px;
  font-weight: bold;
  color: #f56c6c;
}

.service-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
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

.detail-section h4 {
  margin: 16px 0 12px 0;
  color: #303133;
  font-size: 16px;
}

.detail-section p {
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
}

.health-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.service-description-section {
  padding: 20px;
}

.service-description-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
}

.service-description-section p {
  color: #606266;
  line-height: 1.8;
  margin-bottom: 20px;
}

.notice-list {
  margin: 12px 0;
  padding-left: 20px;
  color: #606266;
}

.notice-list li {
  margin-bottom: 8px;
  line-height: 1.6;
}

.appointment-status {
  padding: 20px;
}

@media (max-width: 768px) {
  .basic-info {
    grid-template-columns: 1fr;
  }
  
  .service-info {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style>
