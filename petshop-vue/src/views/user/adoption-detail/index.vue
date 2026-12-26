<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Phone, FileCheck } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'
import { getAdoptionPetDetail, getMyAdoptionApplication, submitAdoptionApplication } from '@/api/adoption'

defineOptions({ name: 'UserAdoptionDetail' })

interface AdoptionPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  description: string
  adoptionRequirements: string
  healthStatus: string
  vaccinationStatus: string
  sterilized: boolean
  location: string
  contactPhone: string
  status: 'available' | 'adopted' | 'pending'
  createdAt: string
  personality?: string
  specialNeeds?: string
  story?: string
}

interface AdoptionApplication {
  id: number
  petId: number
  userId: number
  userName: string
  userPhone: string
  userAddress: string
  reason: string
  experience: string
  familySupport: boolean
  status: 'pending' | 'approved' | 'rejected'
  appliedAt: string
}

const route = useRoute()

const loading = ref(false)
const pet = ref<AdoptionPet | null>(null)
const application = ref<AdoptionApplication | null>(null)
const applicationLoading = ref(false)
const applicationDialogVisible = ref(false)
const applicationForm = ref({
  reason: '',
  experience: '',
  familySupport: true,
  address: '',
  phone: ''
})

const canApply = computed(() => {
  return pet.value?.status === 'available' && !application.value
})

const fetchPet = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效宠物 ID')
    return
  }

  loading.value = true
  try {
    const data = await getAdoptionPetDetail(id)
    pet.value = data || null
    checkApplicationStatus(id)
  } catch {
    ElMessage.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

const checkApplicationStatus = async (petId: number) => {
  try {
    const data = await getMyAdoptionApplication(petId)
    application.value = data || null
  } catch {
    application.value = null
  }
}

const handleSubmitApplication = async () => {
  if (!pet.value) return

  if (!applicationForm.value.reason.trim()) {
    ElMessage.warning('请填写领养原因')
    return
  }

  if (!applicationForm.value.phone.trim()) {
    ElMessage.warning('请填写联系电话')
    return
  }

  applicationLoading.value = true
  try {
    await submitAdoptionApplication({
      petId: pet.value.id,
      petName: pet.value.name,
      petType: pet.value.type,
      petBreed: pet.value.breed,
      petAge: String(pet.value.age),
      adoptionReason: applicationForm.value.reason,
      petExperience: applicationForm.value.experience,
      housingType: 'apartment',
      hasChildren: applicationForm.value.familySupport,
      userAddress: applicationForm.value.address,
      userPhone: applicationForm.value.phone,
      carePlan: applicationForm.value.address
    })
    ElMessage.success('申请提交成功，请等待审核')
    applicationDialogVisible.value = false
    checkApplicationStatus(pet.value.id)
  } catch {
    ElMessage.error('提交申请失败')
  } finally {
    applicationLoading.value = false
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
  return pet.value.gender === 'male' ? '公' : '母'
}

const getStatusType = () => {
  if (!pet.value) return 'info'
  const types: Record<string, string> = {
    available: 'success',
    pending: 'warning',
    adopted: 'info'
  }
  return types[pet.value.status] || 'info'
}

const getStatusLabel = () => {
  if (!pet.value) return ''
  const labels: Record<string, string> = {
    available: '可领养',
    pending: '审核中',
    adopted: '已领养'
  }
  return labels[pet.value.status] || pet.value.status
}

onMounted(() => {
  fetchPet()
})
</script>

<template>
  <div class="adoption-detail-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/user/adoptions' }">宠物领养</el-breadcrumb-item>
      <el-breadcrumb-item>领养详情</el-breadcrumb-item>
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

              <div class="health-tags">
                <el-tag :type="pet.sterilized ? 'success' : 'info'" size="large">
                  {{ pet.sterilized ? '已绝育' : '未绝育' }}
                </el-tag>
                <el-tag type="success" size="large">
                  <el-icon><FileCheck /></el-icon>
                  已疫苗
                </el-tag>
                <el-tag type="primary" size="large">
                  健康
                </el-tag>
              </div>

              <div class="action-buttons">
                <el-button
                  v-if="canApply"
                  type="primary"
                  size="large"
                  @click="applicationDialogVisible = true"
                >
                  申请领养
                </el-button>
                <el-button
                  v-else-if="application"
                  type="info"
                  size="large"
                  disabled
                >
                  已申请
                  <el-tag :type="application.status === 'approved' ? 'success' : 'warning'" size="small">
                    {{ application.status === 'approved' ? '已通过' : application.status === 'rejected' ? '已拒绝' : '审核中' }}
                  </el-tag>
                </el-button>
                <el-button
                  v-else
                  type="info"
                  size="large"
                  disabled
                >
                  不可申请
                </el-button>
                <el-button
                  :icon="Phone"
                  size="large"
                  @click="handleContact"
                >
                  联系送养人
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
        <el-tab-pane label="宠物介绍">
          <div class="detail-section">
            <h3>宠物故事</h3>
            <p>{{ pet?.story || pet?.description || '暂无介绍' }}</p>
          </div>

          <div class="detail-section">
            <h3>性格特点</h3>
            <p>{{ pet?.personality || '暂无描述' }}</p>
          </div>

          <div v-if="pet?.specialNeeds" class="detail-section">
            <h3>特殊需求</h3>
            <p>{{ pet.specialNeeds }}</p>
          </div>

          <div class="detail-section">
            <h3>健康状况</h3>
            <div class="health-info">
              <div class="health-item">
                <span class="health-label">健康状态：</span>
                <span class="health-value">{{ pet?.healthStatus || '健康' }}</span>
              </div>
              <div class="health-item">
                <span class="health-label">疫苗情况：</span>
                <span class="health-value">{{ pet?.vaccinationStatus || '已完成基础疫苗接种' }}</span>
              </div>
              <div class="health-item">
                <span class="health-label">绝育情况：</span>
                <span class="health-value">{{ pet?.sterilized ? '已绝育' : '未绝育' }}</span>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="领养要求">
          <div class="requirements-section">
            <el-alert
              title="领养须知"
              description="领养宠物需要满足以下条件，请仔细阅读并确保能够做到"
              type="info"
              :closable="false"
              show-icon
            />
            <div class="requirements-content">
              <p>{{ pet?.adoptionRequirements || '暂无特殊要求' }}</p>
            </div>
            <div class="requirement-list">
              <h4>基本要求：</h4>
              <ul>
                <li>有稳定的住所和收入来源</li>
                <li>家人同意并支持领养</li>
                <li>愿意为宠物提供良好的生活环境</li>
                <li>定期接种疫苗和体检</li>
                <li>科学喂养，不离不弃</li>
              </ul>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="我的申请">
          <div v-if="application" class="application-status">
            <el-result
              :icon="application.status === 'approved' ? 'success' : application.status === 'rejected' ? 'error' : 'info'"
              :title="application.status === 'approved' ? '申请已通过' : application.status === 'rejected' ? '申请未通过' : '审核中'"
              :sub-title="application.status === 'approved' ? '请尽快联系送养人办理领养手续' : application.status === 'rejected' ? '很遗憾，请继续关注其他宠物' : '我们会尽快审核您的申请'"
            >
              <template #extra>
                <el-descriptions title="申请信息" :column="2" border>
                  <el-descriptions-item label="申请时间">
                    {{ new Date(application.appliedAt).toLocaleString() }}
                  </el-descriptions-item>
                  <el-descriptions-item label="审核状态">
                    <el-tag :type="application.status === 'approved' ? 'success' : application.status === 'rejected' ? 'danger' : 'warning'">
                      {{ application.status === 'approved' ? '已通过' : application.status === 'rejected' ? '已拒绝' : '审核中' }}
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="领养原因" :span="2">
                    {{ application.reason }}
                  </el-descriptions-item>
                  <el-descriptions-item label="养宠经验" :span="2">
                    {{ application.experience || '无' }}
                  </el-descriptions-item>
                </el-descriptions>
              </template>
            </el-result>
          </div>
          <el-empty v-else description="您还没有提交申请" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="applicationDialogVisible" title="申请领养" width="600px">
      <el-form
        :model="applicationForm"
        label-width="100px"
        label-position="top"
      >
        <el-form-item label="领养原因" required>
          <el-input
            v-model="applicationForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请详细说明您为什么想领养这只宠物，以及您将如何照顾它"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="养宠经验" required>
          <el-input
            v-model="applicationForm.experience"
            type="textarea"
            :rows="3"
            placeholder="请描述您的养宠经验（如有）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="联系电话" required>
          <el-input
            v-model="applicationForm.phone"
            placeholder="请输入您的联系电话"
            maxlength="20"
          />
        </el-form-item>

        <el-form-item label="居住地址" required>
          <el-input
            v-model="applicationForm.address"
            type="textarea"
            :rows="2"
            placeholder="请输入您的详细居住地址"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="家人支持" required>
          <el-checkbox v-model="applicationForm.familySupport">
            我已获得家人的同意和支持
          </el-checkbox>
        </el-form-item>

        <el-alert
          title="温馨提示"
          description="提交申请后，送养人会查看您的申请信息并与您联系。请确保信息真实有效。"
          type="info"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="applicationDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="applicationLoading" @click="handleSubmitApplication">
          提交申请
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.adoption-detail-page {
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

.health-tags {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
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

.health-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.health-item {
  display: flex;
  gap: 8px;
}

.health-label {
  font-weight: bold;
  color: #606266;
}

.health-value {
  color: #303133;
}

.requirements-section {
  padding: 20px;
}

.requirements-content {
  margin: 20px 0;
  padding: 16px;
  background: #fef0f0;
  border-left: 4px solid #f56c6c;
  border-radius: 4px;
}

.requirements-content p {
  margin: 0;
  color: #606266;
  line-height: 1.8;
}

.requirement-list {
  margin-top: 20px;
}

.requirement-list h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.requirement-list ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.requirement-list li {
  margin-bottom: 8px;
  line-height: 1.6;
}

.application-status {
  padding: 20px;
}

@media (max-width: 768px) {
  .basic-info {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .health-tags {
    flex-wrap: wrap;
  }
}
</style>
