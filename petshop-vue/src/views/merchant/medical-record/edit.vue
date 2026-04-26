<script setup lang="ts">
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElUpload, type UploadUserFile, type UploadProps } from 'element-plus'
import { useAsync, useForm } from '@/composables'
import {
  createMerchantMedicalRecord,
  updateMerchantMedicalRecord,
  getMerchantMedicalRecordById as getMerchantMedicalRecordDetail,
  type MedicalRecord,
  type MedicalRecordAttachment
} from '@/api/merchant-medical'
import {
  uploadMedicalRecordAttachment,
  deleteMedicalRecordAttachment,
  getDepartments as getDepartmentList,
  type Department
} from '@/api/medical'
import type { FormInstance, FormRules } from 'element-plus'
import { Upload, Download, Delete, Plus, Loading } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const recordId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!recordId.value)
const pageTitle = computed(() => isEdit.value ? '编辑病历' : '新建病历')

const formRef = ref<FormInstance>()

const initialFormData = {
  petId: 0,
  departmentId: 0,
  chiefComplaint: '',
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  diagnosis: '',
  symptoms: '',
  treatment: '',
  doctorName: '',
  visitDate: new Date().toISOString().split('T')[0],
  followUpDate: undefined as string | undefined,
  status: 'pending' as 'pending' | 'completed' | 'cancelled'
}

const rules = reactive<FormRules>({
  petId: [
    { required: true, message: '请选择宠物', trigger: 'change' }
  ],
  departmentId: [
    { required: true, message: '请选择科室', trigger: 'change' }
  ],
  chiefComplaint: [
    { required: true, message: '请输入主诉', trigger: 'blur' }
  ],
  assessment: [
    { required: true, message: '请输入评估诊断', trigger: 'blur' }
  ],
  visitDate: [
    { required: true, message: '请选择就诊日期', trigger: 'change' }
  ]
})

const { formData, isSubmitting, reset: resetForm } = useForm(initialFormData)

// 科室列表
const departments = ref<Department[]>([])
const loadingDepartments = ref(false)

// 病历模板列表
const templates = ref<MedicalRecordTemplate[]>([])
const loadingTemplates = ref(false)
const templateDialogVisible = ref(false)
const selectedTemplate = ref<MedicalRecordTemplate | null>(null)

// 附件上传
const fileList = ref<UploadUserFile[]>([])
const uploading = ref(false)

// 获取科室列表
const fetchDepartments = async () => {
  loadingDepartments.value = true
  try {
    const res = await getDepartmentList({ status: 'enabled' })
    // request.ts拦截器已解包，res直接是数据数组
    departments.value = res || []
  } catch (error) {
    console.error('获取科室列表失败:', error)
  } finally {
    loadingDepartments.value = false
  }
}

// 获取病历模板列表
const fetchTemplates = async () => {
  loadingTemplates.value = true
  try {
    const res = await getMedicalRecordTemplateList({ status: 'enabled' })
    // request.ts拦截器已解包，res直接是数据数组
    templates.value = res || []
  } catch (error) {
    console.error('获取病历模板列表失败:', error)
  } finally {
    loadingTemplates.value = false
  }
}

// 获取病历详情
const fetchMedicalRecord = async () => {
  if (!recordId.value) return

  try {
    const result = await getMerchantMedicalRecordDetail(recordId.value)
    if (result) {
      resetForm({
        petId: result.petId,
        departmentId: result.departmentId,
        chiefComplaint: result.symptoms || '',
        subjective: result.symptoms || '',
        objective: result.treatment || '',
        assessment: result.diagnosis || '',
        plan: result.treatment || '',
        diagnosis: result.diagnosis || '',
        symptoms: result.symptoms || '',
        treatment: result.treatment || '',
        doctorName: result.doctorName || '',
        visitDate: result.visitDate.split('T')[0],
        followUpDate: result.followUpDate ? result.followUpDate.split('T')[0] : undefined,
        status: result.status
      })

      // 加载附件列表
      if (result.attachments && result.attachments.length > 0) {
        fileList.value = result.attachments.map(att => ({
          name: att.fileName,
          url: att.fileUrl
        }))
      }
    } else {
      ElMessage.error('获取病历信息失败')
      router.push('/merchant/medical-record')
    }
  } catch (error) {
    console.error('获取病历信息失败:', error)
    ElMessage.error('获取病历信息失败')
    router.push('/merchant/medical-record')
  }
}

// 选择模板
const handleSelectTemplate = (template: MedicalRecordTemplate) => {
  selectedTemplate.value = template
  try {
    const content = JSON.parse(template.content)
    resetForm({
      ...formData,
      chiefComplaint: content.chiefComplaint || '',
      subjective: content.subjective || '',
      objective: content.objective || '',
      assessment: content.assessment || '',
      plan: content.plan || ''
    })
    ElMessage.success('模板加载成功')
    templateDialogVisible.value = false
  } catch (error) {
    ElMessage.error('模板内容解析失败')
    console.error('模板内容解析失败:', error)
  }
}

// 上传附件
const handleUpload: UploadProps['on-change'] = async (uploadFile) => {
  if (!recordId.value) {
    ElMessage.warning('请先保存病历后再上传附件')
    return
  }

  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', uploadFile.raw as File)

    const result = await uploadMedicalRecordAttachment(recordId.value, fd)
    if (result) {
      ElMessage.success('上传成功')
      fetchMedicalRecord()
    }
  } catch (error) {
    ElMessage.error('上传失败')
    console.error('上传失败:', error)
  } finally {
    uploading.value = false
  }
}

// 删除附件
const handleRemove = async (file: UploadUserFile) => {
  if (!recordId.value) return

  try {
    // 从 URL 中提取附件 ID（实际项目中应该有更好的方式）
    const attachmentId = Number(file.uid)
    await deleteMedicalRecordAttachment(recordId.value, attachmentId)
    ElMessage.success('删除成功')
    fetchMedicalRecord()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error('删除失败:', error)
  }
}

// 提交表单
const handleSubmit = async (complete: boolean = false) => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return
  } catch {
    return
  }

  const data: any = {
    petId: formData.petId,
    departmentId: formData.departmentId,
    diagnosis: formData.assessment,
    symptoms: formData.subjective,
    treatment: formData.plan,
    doctorName: formData.doctorName,
    visitDate: formData.visitDate,
    followUpDate: formData.followUpDate,
    status: complete ? 'completed' : formData.status
  }

  try {
    if (isEdit.value && recordId.value) {
      await updateMerchantMedicalRecord(recordId.value, data)
      ElMessage.success(complete ? '标记完成成功' : '保存成功')
    } else {
      const result = await createMerchantMedicalRecord(data)
      if (result) {
        ElMessage.success('创建成功')
        // 跳转到编辑页面以允许上传附件
        router.push(`/merchant/medical-record/edit?id=${result.id}`)
        return
      }
    }
    router.push('/merchant/medical-record')
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('保存失败:', error)
  }
}

const handleSaveDraft = () => {
  handleSubmit(false)
}

const handleComplete = () => {
  handleSubmit(true)
}

const handleCancel = () => {
  router.push('/merchant/medical-record')
}

// 打开模板选择弹窗
const handleOpenTemplateDialog = () => {
  fetchTemplates()
  templateDialogVisible.value = true
}

// 监听 recordId 变化
watch(recordId, (newId) => {
  if (newId) {
    fetchMedicalRecord()
  } else {
    resetForm()
  }
}, { immediate: true })

onMounted(() => {
  fetchDepartments()
  if (isEdit.value) {
    fetchMedicalRecord()
  }
})
</script>

<template>
  <div class="medical-record-edit">
    <div class="bg-white rounded-lg shadow-md p-6">
      <h1 class="text-2xl font-bold text-dark mb-6">{{ pageTitle }}</h1>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="medical-record-form"
      >
        <!-- 基本信息 -->
        <el-divider content-position="left">基本信息</el-divider>

        <el-form-item label="选择宠物" prop="petId">
          <el-select
            v-model="formData.petId"
            placeholder="请选择宠物"
            style="width: 300px"
            :disabled="isSubmitting"
          >
            <el-option label="宠物 1" :value="1" />
            <el-option label="宠物 2" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="选择科室" prop="departmentId">
          <el-select
            v-model="formData.departmentId"
            placeholder="请选择科室"
            style="width: 300px"
            :loading="loadingDepartments"
            :disabled="isSubmitting"
          >
            <el-option
              v-for="dept in departments"
              :key="dept.id"
              :label="dept.name"
              :value="dept.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="就诊日期" prop="visitDate">
          <el-date-picker
            v-model="formData.visitDate"
            type="date"
            placeholder="选择就诊日期"
            style="width: 300px"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <el-form-item label="复诊日期" prop="followUpDate">
          <el-date-picker
            v-model="formData.followUpDate"
            type="date"
            placeholder="选择复诊日期"
            style="width: 300px"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <el-form-item label="医生姓名" prop="doctorName">
          <el-input
            v-model="formData.doctorName"
            placeholder="请输入医生姓名"
            style="width: 300px"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <!-- SOAP 格式病历 -->
        <el-divider content-position="left">
          SOAP 病历
          <el-button type="primary" link :icon="Plus" @click="handleOpenTemplateDialog" size="small">
            选择模板
          </el-button>
        </el-divider>

        <el-form-item label="主诉 (Chief Complaint)" prop="chiefComplaint">
          <el-input
            v-model="formData.chiefComplaint"
            type="textarea"
            :rows="3"
            placeholder="宠物主人的主要诉求"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <el-form-item label="主观症状 (Subjective)" prop="subjective">
          <el-input
            v-model="formData.subjective"
            type="textarea"
            :rows="4"
            placeholder="病史、症状描述、行为变化等"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <el-form-item label="客观检查 (Objective)" prop="objective">
          <el-input
            v-model="formData.objective"
            type="textarea"
            :rows="4"
            placeholder="体格检查、实验室检查结果等"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <el-form-item label="评估诊断 (Assessment)" prop="assessment">
          <el-input
            v-model="formData.assessment"
            type="textarea"
            :rows="4"
            placeholder="诊断结果、鉴别诊断等"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <el-form-item label="治疗计划 (Plan)" prop="plan">
          <el-input
            v-model="formData.plan"
            type="textarea"
            :rows="4"
            placeholder="治疗方案、用药指导、随访计划等"
            :disabled="isSubmitting"
          />
        </el-form-item>

        <!-- 附件上传 -->
        <el-divider content-position="left">附件</el-divider>

        <el-form-item label="检查报告">
          <el-upload
            v-model:file-list="fileList"
            drag
            :on-change="handleUpload"
            :on-remove="handleRemove"
            multiple
            :disabled="isSubmitting || !recordId"
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg/png/pdf 等格式文件，文件大小不超过 10MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <!-- 表单操作 -->
        <el-form-item class="form-actions">
          <el-button @click="handleCancel" :disabled="isSubmitting">
            取消
          </el-button>
          <el-button
            type="primary"
            :loading="isSubmitting"
            @click="handleSaveDraft"
          >
            保存草稿
          </el-button>
          <el-button
            type="success"
            :loading="isSubmitting"
            @click="handleComplete"
          >
            完成病历
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 模板选择弹窗 -->
    <el-dialog
      v-model="templateDialogVisible"
      title="选择病历模板"
      width="600px"
    >
      <el-table
        :data="templates"
        v-loading="loadingTemplates"
        @row-click="handleSelectTemplate"
        style="cursor: pointer"
      >
        <el-table-column prop="name" label="模板名称" />
        <el-table-column prop="departmentName" label="科室" />
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.medical-record-edit {
  font-family: Arial, sans-serif;
}

.bg-white {
  background-color: #ffffff;
}

.rounded-lg {
  border-radius: 0.5rem;
}

.shadow-md {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.p-6 {
  padding: 1.5rem;
}

.text-2xl {
  font-size: 1.5rem;
}

.font-bold {
  font-weight: 700;
}

.text-dark {
  color: #333333;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.medical-record-form {
  max-width: 900px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.el-icon--upload {
  font-size: 67px;
  color: #8c939d;
  margin: 40px 0 16px;
}

.el-upload__text {
  color: #606266;
  font-size: 14px;
  text-align: center;
}

.el-upload__text em {
  color: #409eff;
  font-style: normal;
  font-weight: bold;
}

.el-upload__tip {
  text-align: center;
  color: #909399;
  font-size: 12px;
  margin-top: 8px;
}
</style>
