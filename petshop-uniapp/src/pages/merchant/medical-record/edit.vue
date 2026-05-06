<template>
  <view class="medical-record-edit">
    <scroll-view scroll-y class="edit-scroll">
      <!-- 基本信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">基本信息</text>
        </view>
        <view class="card-body">
          <van-field
            v-model="formData.petName"
            label="宠物名称"
            placeholder="请输入宠物名称"
            required
          />
          <van-field
            v-model="formData.petType"
            label="宠物类型"
            placeholder="请选择宠物类型"
            readonly
            is-link
            required
            @click="showPetTypePicker = true"
          />
          <van-field
            v-model="formData.petBreed"
            label="宠物品种"
            placeholder="请输入宠物品种"
          />
          <van-field
            v-model="formData.petAge"
            label="宠物年龄"
            type="number"
            placeholder="请输入年龄 (岁)"
          />
          <van-field
            v-model="formData.petGender"
            label="宠物性别"
            placeholder="请选择性别"
            readonly
            is-link
            @click="showGenderPicker = true"
          />
          <van-field
            v-model="formData.weight"
            label="宠物体重"
            type="number"
            placeholder="请输入体重 (kg)"
          />
          <van-field
            v-model="formData.ownerName"
            label="主人姓名"
            placeholder="请输入主人姓名"
            required
          />
          <van-field
            v-model="formData.ownerPhone"
            label="联系电话"
            type="number"
            placeholder="请输入联系电话"
          />
        </view>
      </view>

      <!-- 病情信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">病情信息</text>
        </view>
        <view class="card-body">
          <van-field
            v-model="formData.chiefComplaint"
            label="主诉"
            type="textarea"
            rows="3"
            placeholder="请输入主诉内容"
            required
          />
          <van-field
            v-model="formData.presentIllnessHistory"
            label="现病史"
            type="textarea"
            rows="3"
            placeholder="请输入现病史"
          />
          <van-field
            v-model="formData.pastMedicalHistory"
            label="既往病史"
            type="textarea"
            rows="3"
            placeholder="请输入既往病史"
          />
        </view>
      </view>

      <!-- 体格检查 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">体格检查</text>
        </view>
        <view class="card-body">
          <van-field
            v-model="formData.temperature"
            label="体温"
            type="number"
            placeholder="请输入体温 (℃)"
          />
          <van-field
            v-model="formData.heartRate"
            label="心率"
            type="number"
            placeholder="请输入心率 (次/分)"
          />
          <van-field
            v-model="formData.respiratoryRate"
            label="呼吸"
            type="number"
            placeholder="请输入呼吸频率 (次/分)"
          />
          <van-field
            v-model="formData.physicalExamination"
            label="检查描述"
            type="textarea"
            rows="3"
            placeholder="请输入体格检查描述"
          />
        </view>
      </view>

      <!-- 诊断信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">诊断信息</text>
        </view>
        <view class="card-body">
          <van-field
            v-model="formData.initialDiagnosis"
            label="初步诊断"
            type="textarea"
            rows="3"
            placeholder="请输入初步诊断"
            required
          />
          <van-field
            v-model="formData.finalDiagnosis"
            label="确诊诊断"
            type="textarea"
            rows="3"
            placeholder="请输入确诊诊断（可选）"
          />
        </view>
      </view>

      <!-- 治疗方案 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">治疗方案</text>
        </view>
        <view class="card-body">
          <van-field
            v-model="formData.treatmentPlan"
            label="治疗方案"
            type="textarea"
            rows="4"
            placeholder="请输入治疗方案"
          />
          <van-field
            v-model="formData.advice"
            label="医嘱建议"
            type="textarea"
            rows="3"
            placeholder="请输入医嘱建议"
          />
        </view>
      </view>

      <!-- SOAP 记录 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">SOAP 记录</text>
        </view>
        <view class="card-body">
          <van-field
            v-model="soapForm.subjective"
            label="主观信息 (S)"
            type="textarea"
            rows="3"
            placeholder="患者或家属描述的症状"
          />
          <van-field
            v-model="soapForm.objective"
            label="客观信息 (O)"
            type="textarea"
            rows="3"
            placeholder="医生观察到的体征"
          />
          <van-field
            v-model="soapForm.assessment"
            label="评估信息 (A)"
            type="textarea"
            rows="3"
            placeholder="医生的诊断和评估"
          />
          <van-field
            v-model="soapForm.plan"
            label="计划信息 (P)"
            type="textarea"
            rows="3"
            placeholder="治疗计划和后续安排"
          />
        </view>
      </view>

      <!-- 病历状态 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">病历状态</text>
        </view>
        <view class="card-body">
          <view class="radio-group">
            <view
              v-for="option in statusOptions"
              :key="option.value"
              class="radio-item"
              @click="formData.status = option.value"
            >
              <view class="radio-icon" :class="{ active: formData.status === option.value }">
                <van-icon v-if="formData.status === option.value" name="checked" size="32rpx" color="#fff" />
              </view>
              <text class="radio-label">{{ option.label }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="action-bar">
      <van-button size="large" plain @click="handleCancel">取消</van-button>
      <van-button size="large" type="primary" :loading="submitting" @click="handleSubmit">
        {{ isEdit ? '保存' : '创建' }}
      </van-button>
    </view>

    <!-- 宠物类型选择器 -->
    <van-popup v-model:show="showPetTypePicker" position="bottom" round>
      <van-picker
        :columns="petTypeOptions"
        @confirm="onPetTypeConfirm"
        @cancel="showPetTypePicker = false"
      />
    </van-popup>

    <!-- 性别选择器 -->
    <van-popup v-model:show="showGenderPicker" position="bottom" round>
      <van-picker
        :columns="genderOptions"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { MedicalRecord, PetType, PetGender, MedicalRecordStatus, SOAPRecord } from '@/api/merchant-his'
import {
  getMerchantMedicalRecordById,
  createMerchantMedicalRecord,
  updateMerchantMedicalRecord
} from '@/api/merchant-his'

interface FormData {
  petName: string
  petType: string
  petBreed: string
  petAge: string
  petGender: string
  weight: string
  ownerName: string
  ownerPhone: string
  chiefComplaint: string
  presentIllnessHistory: string
  pastMedicalHistory: string
  temperature: string
  heartRate: string
  respiratoryRate: string
  physicalExamination: string
  initialDiagnosis: string
  finalDiagnosis: string
  treatmentPlan: string
  advice: string
  status: string
}

const loading = ref(false)
const submitting = ref(false)
const recordId = ref<number>(0)
const showPetTypePicker = ref(false)
const showGenderPicker = ref(false)

const formData = reactive<FormData>({
  petName: '',
  petType: '',
  petBreed: '',
  petAge: '',
  petGender: '',
  weight: '',
  ownerName: '',
  ownerPhone: '',
  chiefComplaint: '',
  presentIllnessHistory: '',
  pastMedicalHistory: '',
  temperature: '',
  heartRate: '',
  respiratoryRate: '',
  physicalExamination: '',
  initialDiagnosis: '',
  finalDiagnosis: '',
  treatmentPlan: '',
  advice: '',
  status: 'initial'
})

const soapForm = reactive<SOAPRecord>({
  subjective: '',
  objective: '',
  assessment: '',
  plan: ''
})

const petTypeOptions = [
  { text: '猫', value: 'cat' },
  { text: '狗', value: 'dog' },
  { text: '兔', value: 'rabbit' },
  { text: '鸟', value: 'bird' },
  { text: '其他', value: 'other' }
]

const genderOptions = [
  { text: '公', value: 'male' },
  { text: '母', value: 'female' }
]

const statusOptions = [
  { label: '初诊', value: 'initial' },
  { label: '治疗中', value: 'treatment' },
  { label: '已完成', value: 'completed' },
  { label: '已归档', value: 'archived' }
]

const isEdit = computed(() => recordId.value > 0)

const validateForm = (): boolean => {
  if (!formData.petName) {
    uni.showToast({ title: '请输入宠物名称', icon: 'none' })
    return false
  }
  if (!formData.petType) {
    uni.showToast({ title: '请选择宠物类型', icon: 'none' })
    return false
  }
  if (!formData.ownerName) {
    uni.showToast({ title: '请输入主人姓名', icon: 'none' })
    return false
  }
  if (!formData.chiefComplaint) {
    uni.showToast({ title: '请输入主诉', icon: 'none' })
    return false
  }
  if (!formData.initialDiagnosis) {
    uni.showToast({ title: '请输入初步诊断', icon: 'none' })
    return false
  }
  return true
}

const onPetTypeConfirm = ({ selectedOptions }: any) => {
  formData.petType = selectedOptions[0].value
  showPetTypePicker.value = false
}

const onGenderConfirm = ({ selectedOptions }: any) => {
  formData.petGender = selectedOptions[0].value
  showGenderPicker.value = false
}

const fetchDetail = async () => {
  loading.value = true
  try {
    const res = await getMerchantMedicalRecordById(recordId.value)
    
    formData.petName = res.petName || ''
    formData.petType = res.petType || ''
    formData.petBreed = res.petBreed || ''
    formData.petAge = res.petAge?.toString() || ''
    formData.petGender = res.petGender || ''
    formData.weight = res.weight?.toString() || ''
    formData.ownerName = res.ownerName || ''
    formData.ownerPhone = res.ownerPhone || ''
    formData.chiefComplaint = res.chiefComplaint || ''
    formData.presentIllnessHistory = res.presentIllnessHistory || ''
    formData.pastMedicalHistory = res.pastMedicalHistory || ''
    formData.temperature = res.temperature?.toString() || ''
    formData.heartRate = res.heartRate?.toString() || ''
    formData.respiratoryRate = res.respiratoryRate?.toString() || ''
    formData.physicalExamination = res.physicalExamination || ''
    formData.initialDiagnosis = res.initialDiagnosis || ''
    formData.finalDiagnosis = res.finalDiagnosis || ''
    formData.treatmentPlan = res.treatmentPlan || ''
    formData.advice = res.advice || ''
    formData.status = res.status || 'initial'
    
    if (res.soap) {
      soapForm.subjective = res.soap.subjective || ''
      soapForm.objective = res.soap.objective || ''
      soapForm.assessment = res.soap.assessment || ''
      soapForm.plan = res.soap.plan || ''
    }
  } catch (error) {
    console.error('获取病历详情失败:', error)
    uni.showToast({ title: '获取病历详情失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  submitting.value = true
  try {
    const submitData: any = {
      petId: 1,
      chiefComplaint: formData.chiefComplaint,
      presentIllnessHistory: formData.presentIllnessHistory || undefined,
      pastMedicalHistory: formData.pastMedicalHistory || undefined,
      temperature: formData.temperature ? Number(formData.temperature) : undefined,
      heartRate: formData.heartRate ? Number(formData.heartRate) : undefined,
      respiratoryRate: formData.respiratoryRate ? Number(formData.respiratoryRate) : undefined,
      weight: formData.weight ? Number(formData.weight) : undefined,
      initialDiagnosis: formData.initialDiagnosis
    }
    
    if (isEdit.value) {
      const updateData: any = {
        chiefComplaint: formData.chiefComplaint,
        presentIllnessHistory: formData.presentIllnessHistory,
        pastMedicalHistory: formData.pastMedicalHistory,
        physicalExamination: formData.physicalExamination,
        initialDiagnosis: formData.initialDiagnosis,
        finalDiagnosis: formData.finalDiagnosis,
        treatmentPlan: formData.treatmentPlan,
        advice: formData.advice,
        status: formData.status as MedicalRecordStatus,
        temperature: formData.temperature ? Number(formData.temperature) : undefined,
        heartRate: formData.heartRate ? Number(formData.heartRate) : undefined,
        respiratoryRate: formData.respiratoryRate ? Number(formData.respiratoryRate) : undefined,
        weight: formData.weight ? Number(formData.weight) : undefined
      }
      
      if (soapForm.subjective || soapForm.objective || soapForm.assessment || soapForm.plan) {
        updateData.soap = { ...soapForm }
      }
      
      await updateMerchantMedicalRecord(recordId.value, updateData)
      uni.showToast({ title: '保存成功', icon: 'success' })
    } else {
      await createMerchantMedicalRecord(submitData)
      uni.showToast({ title: '创建成功', icon: 'success' })
    }
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('保存失败:', error)
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  uni.showModal({
    title: '提示',
    content: '确定要取消编辑吗？未保存的内容将丢失',
    success: (res) => {
      if (res.confirm) {
        uni.navigateBack()
      }
    }
  })
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const id = Number(currentPage.options?.id || 0)
  if (id) {
    recordId.value = id
    fetchDetail()
  }
})
</script>

<style scoped lang="scss">
.medical-record-edit {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.edit-scroll {
  height: calc(100vh - 120rpx);
  padding: 20rpx;
}

.card {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.card-header {
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.card-body {
  padding: 20rpx 30rpx;
}

.radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  cursor: pointer;
}

.radio-icon {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &.active {
    background: #1989fa;
    border-color: #1989fa;
  }
}

.radio-label {
  font-size: 28rpx;
  color: #333;
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 1rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;
  padding: 20rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.action-bar .van-button {
  flex: 1;
}
</style>
