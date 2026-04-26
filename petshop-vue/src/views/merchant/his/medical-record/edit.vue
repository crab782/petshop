<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { getMerchantMedicalRecordById, createMerchantMedicalRecord, updateMerchantMedicalRecord } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const isEdit = computed(() => !!route.params.id)
const recordId = computed(() => Number(route.params.id))

// 表单数据
const formData = reactive({
  petId: undefined as number | undefined,
  petName: '',
  petType: '',
  petBreed: '',
  petAge: undefined as number | undefined,
  petGender: '',
  petWeight: undefined as number | undefined,
  ownerName: '',
  ownerPhone: '',
  chiefComplaint: '',
  presentIllnessHistory: '',
  pastMedicalHistory: '',
  temperature: undefined as number | undefined,
  heartRate: undefined as number | undefined,
  respiratoryRate: undefined as number | undefined,
  physicalExamination: '',
  initialDiagnosis: '',
  finalDiagnosis: '',
  treatmentPlan: '',
  advice: '',
  status: 'initial'
})

// 表单验证规则
const rules = reactive<FormRules>({
  petName: [
    { required: true, message: '请输入宠物名称', trigger: 'blur' },
    { max: 50, message: '长度不能超过 50 个字符', trigger: 'blur' }
  ],
  petType: [
    { required: true, message: '请选择宠物类型', trigger: 'change' }
  ],
  ownerName: [
    { required: true, message: '请输入主人姓名', trigger: 'blur' },
    { max: 50, message: '长度不能超过 50 个字符', trigger: 'blur' }
  ],
  chiefComplaint: [
    { required: true, message: '请输入主诉', trigger: 'blur' }
  ],
  initialDiagnosis: [
    { required: true, message: '请输入初步诊断', trigger: 'blur' }
  ]
})

// 宠物类型选项
const petTypeOptions = [
  { label: '猫', value: 'cat' },
  { label: '狗', value: 'dog' },
  { label: '兔', value: 'rabbit' },
  { label: '鸟', value: 'bird' },
  { label: '其他', value: 'other' }
]

// 宠物性别选项
const genderOptions = [
  { label: '公', value: 'male' },
  { label: '母', value: 'female' }
]

// 病历状态选项
const statusOptions = [
  { label: '初诊', value: 'initial' },
  { label: '治疗中', value: 'treatment' },
  { label: '已完成', value: 'completed' },
  { label: '已归档', value: 'archived' }
]

// 获取病历详情（编辑模式）
const {
  data: recordData,
  loading: detailLoading,
  execute: fetchDetail
} = useAsync<any>(() => getMerchantMedicalRecordById(recordId.value))

// 填充表单数据
const fillFormData = () => {
  if (!recordData.value) return
  
  Object.assign(formData, {
    petId: recordData.value.petId,
    petName: recordData.value.petName,
    petType: recordData.value.petType,
    petBreed: recordData.value.petBreed,
    petAge: recordData.value.petAge,
    petGender: recordData.value.petGender,
    petWeight: recordData.value.weight,
    ownerName: recordData.value.ownerName,
    ownerPhone: recordData.value.ownerPhone,
    chiefComplaint: recordData.value.chiefComplaint,
    presentIllnessHistory: recordData.value.presentIllnessHistory,
    pastMedicalHistory: recordData.value.pastMedicalHistory,
    temperature: recordData.value.temperature,
    heartRate: recordData.value.heartRate,
    respiratoryRate: recordData.value.respiratoryRate,
    physicalExamination: recordData.value.physicalExamination,
    initialDiagnosis: recordData.value.initialDiagnosis,
    finalDiagnosis: recordData.value.finalDiagnosis,
    treatmentPlan: recordData.value.treatmentPlan,
    advice: recordData.value.advice,
    status: recordData.value.status
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const submitData = {
        petId: formData.petId || 1, // TODO: 实际应该从宠物列表选择
        chiefComplaint: formData.chiefComplaint,
        presentIllnessHistory: formData.presentIllnessHistory || undefined,
        pastMedicalHistory: formData.pastMedicalHistory || undefined,
        temperature: formData.temperature || undefined,
        heartRate: formData.heartRate || undefined,
        respiratoryRate: formData.respiratoryRate || undefined,
        weight: formData.petWeight || undefined
      }
      
      if (isEdit.value) {
        await updateMerchantMedicalRecord(recordId.value, {
          chiefComplaint: formData.chiefComplaint,
          presentIllnessHistory: formData.presentIllnessHistory,
          pastMedicalHistory: formData.pastMedicalHistory,
          physicalExamination: formData.physicalExamination,
          initialDiagnosis: formData.initialDiagnosis,
          finalDiagnosis: formData.finalDiagnosis,
          treatmentPlan: formData.treatmentPlan,
          advice: formData.advice,
          status: formData.status,
          temperature: formData.temperature,
          heartRate: formData.heartRate,
          respiratoryRate: formData.respiratoryRate,
          weight: formData.petWeight
        })
        ElMessage.success('更新成功')
      } else {
        await createMerchantMedicalRecord(submitData)
        ElMessage.success('创建成功')
      }
      
      router.push('/merchant/his/medical-record')
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    }
  })
}

// 取消操作
const handleCancel = () => {
  router.back()
}

onMounted(async () => {
  if (isEdit.value && recordId.value) {
    await fetchDetail()
    fillFormData()
  }
})
</script>

<template>
  <div class="medical-record-edit">
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑病历' : '新建病历' }}</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>
    
    <el-card v-loading="detailLoading">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="140px"
        label-position="top"
      >
        <!-- 基本信息 -->
        <el-divider content-position="left">基本信息</el-divider>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物名称" prop="petName">
              <el-input v-model="formData.petName" placeholder="请输入宠物名称" />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="宠物类型" prop="petType">
              <el-select v-model="formData.petType" placeholder="请选择宠物类型" style="width: 100%">
                <el-option
                  v-for="option in petTypeOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物品种">
              <el-input v-model="formData.petBreed" placeholder="请输入宠物品种" />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="宠物年龄">
              <el-input-number
                v-model="formData.petAge"
                :min="0"
                :max="50"
                :precision="1"
                placeholder="请输入年龄"
                style="width: 100%"
              />
              <span class="form-tip">岁</span>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物性别">
              <el-radio-group v-model="formData.petGender">
                <el-radio
                  v-for="option in genderOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="宠物体重">
              <el-input-number
                v-model="formData.petWeight"
                :min="0"
                :max="500"
                :precision="2"
                placeholder="请输入体重"
                style="width: 100%"
              />
              <span class="form-tip">kg</span>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="主人姓名" prop="ownerName">
              <el-input v-model="formData.ownerName" placeholder="请输入主人姓名" />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="formData.ownerPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 病情信息 -->
        <el-divider content-position="left">病情信息</el-divider>
        
        <el-form-item label="主诉" prop="chiefComplaint">
          <el-input
            v-model="formData.chiefComplaint"
            type="textarea"
            :rows="3"
            placeholder="请输入主诉内容"
          />
        </el-form-item>
        
        <el-form-item label="现病史">
          <el-input
            v-model="formData.presentIllnessHistory"
            type="textarea"
            :rows="3"
            placeholder="请输入现病史"
          />
        </el-form-item>
        
        <el-form-item label="既往病史">
          <el-input
            v-model="formData.pastMedicalHistory"
            type="textarea"
            :rows="3"
            placeholder="请输入既往病史"
          />
        </el-form-item>
        
        <!-- 体格检查 -->
        <el-divider content-position="left">体格检查</el-divider>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="体温">
              <el-input-number
                v-model="formData.temperature"
                :min="30"
                :max="45"
                :precision="1"
                placeholder="请输入体温"
                style="width: 100%"
              />
              <span class="form-tip">℃</span>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="心率">
              <el-input-number
                v-model="formData.heartRate"
                :min="0"
                :max="500"
                placeholder="请输入心率"
                style="width: 100%"
              />
              <span class="form-tip">次/分</span>
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="呼吸">
              <el-input-number
                v-model="formData.respiratoryRate"
                :min="0"
                :max="200"
                placeholder="请输入呼吸频率"
                style="width: 100%"
              />
              <span class="form-tip">次/分</span>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="检查描述">
          <el-input
            v-model="formData.physicalExamination"
            type="textarea"
            :rows="3"
            placeholder="请输入体格检查描述"
          />
        </el-form-item>
        
        <!-- 诊断信息 -->
        <el-divider content-position="left">诊断信息</el-divider>
        
        <el-form-item label="初步诊断" prop="initialDiagnosis">
          <el-input
            v-model="formData.initialDiagnosis"
            type="textarea"
            :rows="3"
            placeholder="请输入初步诊断"
          />
        </el-form-item>
        
        <el-form-item label="确诊诊断">
          <el-input
            v-model="formData.finalDiagnosis"
            type="textarea"
            :rows="3"
            placeholder="请输入确诊诊断（可选）"
          />
        </el-form-item>
        
        <!-- 治疗方案 -->
        <el-divider content-position="left">治疗方案</el-divider>
        
        <el-form-item label="治疗方案">
          <el-input
            v-model="formData.treatmentPlan"
            type="textarea"
            :rows="4"
            placeholder="请输入治疗方案"
          />
        </el-form-item>
        
        <el-form-item label="医嘱建议">
          <el-input
            v-model="formData.advice"
            type="textarea"
            :rows="3"
            placeholder="请输入医嘱建议"
          />
        </el-form-item>
        
        <!-- 病历状态 -->
        <el-divider content-position="left">病历状态</el-divider>
        
        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio
              v-for="option in statusOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        
        <!-- 提交按钮 -->
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="detailLoading">
            {{ isEdit ? '保存' : '创建' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.medical-record-edit {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 14px;
}

:deep(.el-divider) {
  margin: 20px 0;
  background: #e5e7eb;
}

:deep(.el-divider__text) {
  font-weight: 600;
  color: #303133;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: #606266;
}
</style>
