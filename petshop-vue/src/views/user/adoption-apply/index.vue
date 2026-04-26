<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  User,
  Phone,
  Location,
  Document,
  Picture,
  House,
  Briefcase,
  Message,
  Camera,
  Clock,
  CircleCheck,
  CircleClose,
  InfoFilled,
  Upload,
  Delete
} from '@element-plus/icons-vue'

interface AdoptionApplication {
  id?: number
  petId?: number
  petName?: string
  userId?: number
  name: string
  phone: string
  email?: string
  address: string
  hasExperience: boolean
  experienceDescription?: string
  housingType: 'owned' | 'rented'
  housingArea?: number
  windowScreen: boolean
  jobStable: boolean
  businessTripFrequency: 'never' | 'occasionally' | 'frequently'
  motivation: string
  photos: string[]
  status: 'pending' | 'approved' | 'rejected'
  rejectReason?: string
  submitTime?: string
  reviewTime?: string
  reviewerComment?: string
}

interface VisitRecord {
  id: number
  appointmentTime: string
  status: 'pending' | 'completed' | 'cancelled'
  note?: string
}

interface FollowUpRecord {
  id: number
  scheduledTime: string
  actualTime?: string
  photos: string[]
  feedback?: string
  status: 'pending' | 'completed'
}

const router = useRouter()
const route = useRoute()

const formLoading = ref(false)
const submitLoading = ref(false)
const activeStep = ref(0)
const applicationSubmitted = ref(false)
const applicationData = ref<AdoptionApplication | null>(null)
const visitRecords = ref<VisitRecord[]>([])
const followUpRecords = ref<FollowUpRecord[]>([])

const petId = computed(() => Number(route.query.petId) || 0)
const petName = computed(() => route.query.petName as string || '')

const formData = ref<AdoptionApplication>({
  name: '',
  phone: '',
  email: '',
  address: '',
  hasExperience: false,
  experienceDescription: '',
  housingType: 'owned',
  housingArea: undefined,
  windowScreen: false,
  jobStable: true,
  businessTripFrequency: 'never',
  motivation: '',
  photos: [],
  status: 'pending',
  submitTime: undefined
})

const rules = {
  name: [
    { required: true, message: '请输入您的姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '姓名长度应在 2-50 个字符之间', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入详细地址', trigger: 'blur' },
    { min: 10, max: 255, message: '地址长度应在 10-255 个字符之间', trigger: 'blur' }
  ],
  experienceDescription: [
    { required: true, message: '请描述您的养宠经验', trigger: 'blur' },
    { min: 10, message: '请详细描述您的养宠经验', trigger: 'blur' }
  ],
  housingArea: [
    { required: true, message: '请输入居住面积', trigger: 'blur' },
    { type: 'number', min: 10, message: '面积应大于 10 平方米', trigger: 'blur' }
  ],
  motivation: [
    { required: true, message: '请输入领养动机', trigger: 'blur' },
    { min: 50, message: '请详细描述您的领养动机（至少 50 字）', trigger: 'blur' }
  ]
}

const formRef = ref()
const photoUploadVisible = ref(false)
const currentPhotoIndex = ref(-1)

const steps = ref([
  { title: '个人信息', icon: User },
  { title: '养宠经验', icon: Document },
  { title: '居住条件', icon: House },
  { title: '工作情况', icon: Briefcase },
  { title: '领养动机', icon: Message },
  { title: '上传照片', icon: Picture }
])

const housingTypeOptions = [
  { label: '自有住房', value: 'owned', icon: '🏠' },
  { label: '租房', value: 'rented', icon: '🏘️' }
]

const businessTripOptions = [
  { label: '从不出差', value: 'never', icon: '✅' },
  { label: '偶尔出差', value: 'occasionally', icon: '🧳' },
  { label: '经常出差', value: 'frequently', icon: '✈️' }
]

const validateForm = async () => {
  try {
    await formRef.value.validate()
    return true
  } catch (error) {
    return false
  }
}

const handleNext = async () => {
  const currentStepRules: Record<number, string[]> = {
    0: ['name', 'phone', 'email', 'address'],
    1: ['experienceDescription'],
    2: ['housingArea'],
    3: [],
    4: ['motivation'],
    5: []
  }

  const fields = currentStepRules[activeStep.value] || []
  
  if (fields.length > 0) {
    const valid = await formRef.value.validateField(fields)
    if (!valid) {
      return
    }
  }

  if (activeStep.value < steps.value.length - 1) {
    activeStep.value++
  }
}

const handlePrev = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const handlePhotoUpload = (file: File) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    if (e.target?.result) {
      formData.value.photos.push(e.target.result as string)
      ElMessage.success('照片上传成功')
    }
  }
  reader.readAsDataURL(file)
  return false
}

const handleRemovePhoto = (index: number) => {
  formData.value.photos.splice(index, 1)
  ElMessage.success('照片已删除')
}

const handleViewPhoto = (index: number) => {
  currentPhotoIndex.value = index
  photoUploadVisible.value = true
}

const handleSubmit = async () => {
  const valid = await validateForm()
  if (!valid) {
    ElMessage.warning('请填写完整信息')
    return
  }

  if (formData.value.photos.length === 0) {
    ElMessageBox.confirm(
      '您还未上传家居环境照片，是否继续提交？',
      '提示',
      {
        confirmButtonText: '继续提交',
        cancelButtonText: '返回上传',
        type: 'warning'
      }
    ).then(async () => {
      await submitApplication()
    }).catch(() => {
      activeStep.value = 5
    })
    return
  }

  await submitApplication()
}

const submitApplication = async () => {
  submitLoading.value = true
  try {
    formData.value.petId = petId.value
    formData.value.status = 'pending'
    formData.value.submitTime = new Date().toISOString()
    
    console.log('提交领养申请:', formData.value)
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    applicationData.value = { ...formData.value }
    applicationSubmitted.value = true
    
    ElMessage.success('申请提交成功！我们会尽快审核您的申请')
    
    activeStep.value = 0
  } catch (error) {
    console.error('提交申请失败:', error)
    ElMessage.error('提交申请失败，请重试')
  } finally {
    submitLoading.value = false
  }
}

const handleScheduleVisit = () => {
  ElMessageBox.prompt(
    '请输入您希望看宠的时间',
    '预约看宠',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入有效的时间'
    }
  ).then(({ value }) => {
    visitRecords.value.push({
      id: Date.now(),
      appointmentTime: value,
      status: 'pending'
    })
    ElMessage.success('预约成功！工作人员会尽快与您联系确认')
  }).catch(() => {
  })
}

const handleSubmitFeedback = (recordIndex: number) => {
  ElMessageBox.prompt(
    '请描述宠物目前的状况',
    '提交回访反馈',
    {
      confirmButtonText: '提交',
      cancelButtonText: '取消',
      inputType: 'textarea',
      inputPattern: /.+/,
      inputErrorMessage: '请输入反馈内容'
    }
  ).then(({ value }) => {
    followUpRecords.value[recordIndex].feedback = value
    followUpRecords.value[recordIndex].status = 'completed'
    followUpRecords.value[recordIndex].actualTime = new Date().toISOString()
    ElMessage.success('反馈提交成功！感谢您的配合')
  }).catch(() => {
  })
}

const handleUploadFeedbackPhoto = (recordIndex: number) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          followUpRecords.value[recordIndex].photos.push(event.target.result as string)
          ElMessage.success('照片上传成功')
        }
      }
      reader.readAsDataURL(file)
    }
  }
  input.click()
}

const loadExistingApplication = async () => {
  formLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const mockApplication: AdoptionApplication = {
      id: 1,
      petId: petId.value,
      petName: petName.value,
      name: '张三',
      phone: '13800138000',
      email: 'zhangsan@example.com',
      address: '北京市朝阳区某某街道某某小区 1 号楼 1 单元 101',
      hasExperience: true,
      experienceDescription: '曾经养过一只英短蓝猫，养了 5 年，对猫咪的习性和护理有丰富经验',
      housingType: 'owned',
      housingArea: 90,
      windowScreen: true,
      jobStable: true,
      businessTripFrequency: 'occasionally',
      motivation: '非常喜欢小动物，希望能给这只可爱的宠物一个温暖的家...',
      photos: ['https://via.placeholder.com/400x300'],
      status: 'pending',
      submitTime: new Date().toISOString()
    }
    
    applicationData.value = mockApplication
    formData.value = { ...mockApplication }
    
    visitRecords.value = [
      {
        id: 1,
        appointmentTime: '2024-01-20 14:00',
        status: 'completed',
        note: '已完成看宠，宠物很健康'
      }
    ]
    
    followUpRecords.value = [
      {
        id: 1,
        scheduledTime: '2024-01-27 10:00',
        actualTime: '2024-01-27 09:30',
        photos: ['https://via.placeholder.com/300x200'],
        feedback: '宠物适应良好，食欲正常',
        status: 'completed'
      },
      {
        id: 2,
        scheduledTime: '2024-02-20 10:00',
        status: 'pending'
      }
    ]
  } catch (error) {
    console.error('加载申请信息失败:', error)
  } finally {
    formLoading.value = false
  }
}

onMounted(() => {
  loadExistingApplication()
})
</script>

<template>
  <div class="adoption-apply">
    <el-card v-loading="formLoading">
      <template #header>
        <div class="card-header">
          <h1 class="page-title">
            <el-icon><Document /></el-icon>
            {{ petName ? `领养申请 - ${petName}` : '领养申请' }}
          </h1>
          <el-button @click="router.back()">返回</el-button>
        </div>
      </template>

      <div v-if="applicationSubmitted && applicationData" class="success-section">
        <el-result
          icon="success"
          title="申请提交成功"
          sub-title="我们会尽快审核您的申请，请耐心等待"
        >
          <template #extra>
            <div class="success-actions">
              <el-button type="primary" @click="applicationSubmitted = false">
                查看申请状态
              </el-button>
              <el-button @click="router.push('/user/home')">返回首页</el-button>
            </div>
          </template>
        </el-result>
      </div>

      <div v-else-if="applicationData && applicationData.id" class="status-section">
        <h2 class="section-title">申请状态</h2>
        
        <el-alert
          :title="applicationData.status === 'pending' ? '待审核' : applicationData.status === 'approved' ? '已通过' : '已拒绝'"
          :type="applicationData.status === 'pending' ? 'warning' : applicationData.status === 'approved' ? 'success' : 'error'"
          :closable="false"
          show-icon
          class="status-alert"
        >
          <template #default>
            <div class="status-content">
              <div v-if="applicationData.status === 'pending'">
                <p>您的申请已提交，工作人员会在 3 个工作日内审核</p>
                <p class="submit-time">提交时间：{{ new Date(applicationData.submitTime!).toLocaleString() }}</p>
              </div>
              
              <div v-else-if="applicationData.status === 'approved'">
                <p>恭喜！您的申请已通过审核</p>
                <p class="review-time">审核时间：{{ applicationData.reviewTime ? new Date(applicationData.reviewTime).toLocaleString() : '-' }}</p>
                <el-button type="success" size="small" @click="handleScheduleVisit">
                  <el-icon><Clock /></el-icon>
                  预约看宠/配送
                </el-button>
              </div>
              
              <div v-else>
                <p>很抱歉，您的申请未通过审核</p>
                <p class="reject-reason">拒绝原因：{{ applicationData.rejectReason || '暂时无具体原因' }}</p>
                <p class="review-time">审核时间：{{ applicationData.reviewTime ? new Date(applicationData.reviewTime).toLocaleString() : '-' }}</p>
                <el-button type="primary" size="small" @click="applicationSubmitted = false">重新申请</el-button>
              </div>
            </div>
          </template>
        </el-alert>

        <el-divider v-if="visitRecords.length > 0">
          <el-icon><Clock /></el-icon>
          看宠记录
        </el-divider>

        <div v-if="visitRecords.length > 0" class="visit-records">
          <el-timeline>
            <el-timeline-item
              v-for="record in visitRecords"
              :key="record.id"
              :timestamp="record.appointmentTime"
              :type="record.status === 'completed' ? 'success' : record.status === 'pending' ? 'warning' : 'info'"
            >
              <el-card>
                <div class="visit-record-item">
                  <el-tag :type="record.status === 'completed' ? 'success' : 'warning'">
                    {{ record.status === 'completed' ? '已完成' : '待确认' }}
                  </el-tag>
                  <p v-if="record.note">{{ record.note }}</p>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>

        <el-divider v-if="followUpRecords.length > 0">
          <el-icon><Message /></el-icon>
          回访记录
        </el-divider>

        <div v-if="followUpRecords.length > 0" class="followup-records">
          <el-row :gutter="16">
            <el-col
              v-for="(record, index) in followUpRecords"
              :key="record.id"
              :xs="24"
              :sm="12"
              :md="8"
            >
              <el-card :class="['followup-card', { completed: record.status === 'completed' }]">
                <div class="followup-header">
                  <el-icon :size="24" :color="record.status === 'completed' ? '#67c23a' : '#e6a23c'">
                    <Clock />
                  </el-icon>
                  <span class="followup-title">
                    {{ record.status === 'completed' ? '已完成回访' : '待回访' }}
                  </span>
                </div>
                <div class="followup-info">
                  <p class="followup-time">
                    <el-icon><Clock /></el-icon>
                    计划时间：{{ new Date(record.scheduledTime).toLocaleString() }}
                  </p>
                  <p v-if="record.actualTime" class="followup-actual-time">
                    <el-icon><CircleCheck /></el-icon>
                    实际时间：{{ new Date(record.actualTime).toLocaleString() }}
                  </p>
                  <p v-if="record.feedback" class="followup-feedback">
                    <el-icon><Message /></el-icon>
                    反馈：{{ record.feedback }}
                  </p>
                </div>
                <div v-if="record.photos.length > 0" class="followup-photos">
                  <el-image
                    v-for="(photo, pIndex) in record.photos"
                    :key="pIndex"
                    :src="photo"
                    fit="cover"
                    class="followup-photo"
                    :preview-src-list="record.photos"
                  />
                </div>
                <div v-if="record.status === 'pending'" class="followup-action">
                  <el-button
                    type="primary"
                    size="small"
                    plain
                    @click="handleSubmitFeedback(index)"
                  >
                    提交反馈
                  </el-button>
                  <el-button
                    type="success"
                    size="small"
                    plain
                    @click="handleUploadFeedbackPhoto(index)"
                  >
                    <el-icon><Camera /></el-icon>
                    上传照片
                  </el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <el-divider>申请详情</el-divider>
      </div>

      <div v-else class="form-section">
        <el-steps :active="activeStep" finish-status="success" align-center class="steps">
          <el-step
            v-for="step in steps"
            :key="step.title"
            :title="step.title"
          >
            <template #icon>
              <el-icon :size="24"><component :is="step.icon" /></el-icon>
            </template>
          </el-step>
        </el-steps>

        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-width="120px"
          class="application-form"
        >
          <div v-show="activeStep === 0" class="step-content">
            <h3 class="step-title">
              <el-icon><User /></el-icon>
              个人信息
            </h3>
            <el-form-item label="姓名" prop="name">
              <el-input v-model="formData.name" placeholder="请输入您的真实姓名" clearable>
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="formData.phone" placeholder="请输入手机号码" clearable maxlength="11">
                <template #prefix>
                  <el-icon><Phone /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="formData.email" placeholder="请输入邮箱（选填）" clearable>
                <template #prefix>
                  <el-icon><Message /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="详细地址" prop="address">
              <el-input
                v-model="formData.address"
                type="textarea"
                :rows="3"
                placeholder="请输入详细居住地址"
                maxlength="255"
                show-word-limit
              >
                <template #prefix>
                  <el-icon><Location /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </div>

          <div v-show="activeStep === 1" class="step-content">
            <h3 class="step-title">
              <el-icon><Document /></el-icon>
              养宠经验
            </h3>
            <el-form-item label="是否有养宠经验" required>
              <el-radio-group v-model="formData.hasExperience">
                <el-radio :label="true">有</el-radio>
                <el-radio :label="false">无</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              label="经验描述"
              prop="experienceDescription"
              :required="formData.hasExperience"
            >
              <el-input
                v-model="formData.experienceDescription"
                type="textarea"
                :rows="4"
                :placeholder="formData.hasExperience ? '请描述您曾经养过的宠物及饲养时长' : '请说明您对养宠的了解和学习情况'"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </div>

          <div v-show="activeStep === 2" class="step-content">
            <h3 class="step-title">
              <el-icon><House /></el-icon>
              居住条件
            </h3>
            <el-form-item label="住房类型" required>
              <el-radio-group v-model="formData.housingType">
                <el-radio-button
                  v-for="option in housingTypeOptions"
                  :key="option.value"
                  :label="option.value"
                >
                  <span>{{ option.icon }} {{ option.label }}</span>
                </el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="居住面积" prop="housingArea">
              <el-input-number
                v-model="formData.housingArea"
                :min="10"
                :max="1000"
                placeholder="请输入平方米数"
                style="width: 100%"
              />
              <span class="unit">平方米</span>
            </el-form-item>
            <el-form-item label="是否封窗" required>
              <el-switch
                v-model="formData.windowScreen"
                active-text="已封窗"
                inactive-text="未封窗"
                inline-prompt
              />
              <div class="form-tip">为了宠物安全，高层住户必须封窗</div>
            </el-form-item>
          </div>

          <div v-show="activeStep === 3" class="step-content">
            <h3 class="step-title">
              <el-icon><Briefcase /></el-icon>
              工作情况
            </h3>
            <el-form-item label="工作稳定性" required>
              <el-radio-group v-model="formData.jobStable">
                <el-radio :label="true">工作稳定</el-radio>
                <el-radio :label="false">工作不稳定</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="出差频率" required>
              <el-radio-group v-model="formData.businessTripFrequency">
                <el-radio-button
                  v-for="option in businessTripOptions"
                  :key="option.value"
                  :label="option.value"
                >
                  <span>{{ option.icon }} {{ option.label }}</span>
                </el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-alert
              title="温馨提示"
              type="info"
              :closable="false"
              show-icon
              class="form-tip-card"
            >
              <p>如果您经常出差或长期不在家，建议慎重考虑是否适合养宠物</p>
            </el-alert>
          </div>

          <div v-show="activeStep === 4" class="step-content">
            <h3 class="step-title">
              <el-icon><Message /></el-icon>
              领养动机
            </h3>
            <el-form-item label="领养动机" prop="motivation">
              <el-input
                v-model="formData.motivation"
                type="textarea"
                :rows="6"
                placeholder="请详细描述您为什么想领养这只宠物，以及您能为它提供什么样的生活"
                maxlength="1000"
                show-word-limit
              />
              <div class="form-tip">
                请认真填写，这将帮助商家了解您的领养意愿和条件
              </div>
            </el-form-item>
          </div>

          <div v-show="activeStep === 5" class="step-content">
            <h3 class="step-title">
              <el-icon><Picture /></el-icon>
              上传照片
            </h3>
            <el-form-item label="家居环境照片">
              <div class="photo-upload-area">
                <div
                  v-for="(photo, index) in formData.photos"
                  :key="index"
                  class="photo-item"
                >
                  <el-image
                    :src="photo"
                    fit="cover"
                    class="photo-preview"
                    @click="handleViewPhoto(index)"
                  />
                  <div class="photo-actions">
                    <el-button
                      type="danger"
                      size="small"
                      circle
                      @click="handleRemovePhoto(index)"
                    >
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </div>
                
                <el-upload
                  action="#"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="(file: any) => handlePhotoUpload(file.raw)"
                  accept="image/*"
                >
                  <div class="upload-btn">
                    <el-icon :size="32"><Camera /></el-icon>
                    <p>点击上传</p>
                    <span class="upload-tip">支持 JPG/PNG 格式</span>
                  </div>
                </el-upload>
              </div>
              <div class="form-tip">
                请上传您的家居环境照片，如客厅、阳台等，这有助于商家评估您的饲养环境
              </div>
            </el-form-item>
          </div>
        </el-form>

        <div class="form-actions">
          <el-button
            v-if="activeStep > 0"
            @click="handlePrev"
            :disabled="submitLoading"
          >
            上一步
          </el-button>
          <el-button
            v-if="activeStep < steps.length - 1"
            type="primary"
            @click="handleNext"
            :disabled="submitLoading"
          >
            下一步
          </el-button>
          <el-button
            v-else
            type="success"
            :loading="submitLoading"
            @click="handleSubmit"
          >
            <el-icon><CircleCheck /></el-icon>
            提交申请
          </el-button>
        </div>
      </div>
    </el-card>

    <el-dialog
      v-model="photoUploadVisible"
      title="查看照片"
      width="800px"
    >
      <el-image
        v-if="currentPhotoIndex >= 0 && formData.photos[currentPhotoIndex]"
        :src="formData.photos[currentPhotoIndex]"
        fit="contain"
        class="dialog-photo"
      />
    </el-dialog>
  </div>
</template>

<style scoped>
.adoption-apply {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: bold;
  margin: 0;
  color: #303133;
}

.success-section {
  padding: 40px 20px;
  text-align: center;
}

.success-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}

.status-section {
  padding: 20px 0;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 20px 0;
}

.status-alert {
  margin-bottom: 24px;
}

.status-content {
  padding: 8px 0;
}

.status-content p {
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.6;
}

.submit-time,
.review-time,
.reject-reason {
  font-size: 13px;
  color: #909399;
  margin-top: 12px;
}

.reject-reason {
  color: #f56c6c;
  font-weight: 500;
}

.visit-records,
.followup-records {
  margin-top: 24px;
}

.visit-record-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.visit-record-item p {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.followup-card {
  margin-bottom: 16px;
  transition: all 0.3s;
  border-left: 4px solid #e6a23c;
}

.followup-card.completed {
  border-left-color: #67c23a;
}

.followup-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.followup-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.followup-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.followup-info {
  margin-bottom: 16px;
}

.followup-info p {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  font-size: 14px;
  color: #606266;
}

.followup-feedback {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  line-height: 1.6;
}

.followup-photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 8px;
  margin: 16px 0;
}

.followup-photo {
  width: 100%;
  height: 100px;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.followup-photo:hover {
  transform: scale(1.05);
}

.followup-action {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.form-section {
  padding: 20px 0;
}

.steps {
  margin-bottom: 32px;
}

.step-content {
  min-height: 400px;
  padding: 20px 0;
}

.step-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 24px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #409eff;
}

.form-tip {
  font-size: 13px;
  color: #909399;
  margin-top: 8px;
  line-height: 1.5;
}

.form-tip-card {
  margin-top: 16px;
}

.form-tip-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
}

.unit {
  margin-left: 8px;
  font-size: 14px;
  color: #909399;
}

.photo-upload-area {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
  width: 100%;
}

.photo-item {
  position: relative;
  width: 100%;
  height: 150px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid #e4e7ed;
  transition: all 0.3s;
}

.photo-item:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.photo-preview {
  width: 100%;
  height: 100%;
}

.photo-actions {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.photo-item:hover .photo-actions {
  opacity: 1;
}

.upload-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 150px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  color: #909399;
}

.upload-btn:hover {
  border-color: #409eff;
  color: #409eff;
  background-color: #ecf5ff;
}

.upload-btn p {
  margin: 8px 0 4px 0;
  font-size: 14px;
}

.upload-tip {
  font-size: 12px;
  color: #c0c4cc;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e4e7ed;
}

.dialog-photo {
  width: 100%;
  max-height: 600px;
}

@media (max-width: 768px) {
  .adoption-apply {
    padding: 10px;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .steps {
    overflow-x: auto;
  }

  .photo-upload-area {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions .el-button {
    width: 100%;
  }

  .followup-photos {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  }

  .followup-photo {
    height: 80px;
  }
}
</style>
