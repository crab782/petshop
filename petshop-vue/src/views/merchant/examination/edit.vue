<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElMessage,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElButton,
  ElCard,
  ElDatePicker,
  ElUpload,
  ElUploadFile
} from 'element-plus'
import { Upload as UploadIcon, Download, Printer } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getMerchantExaminationDetail,
  createMerchantExamination,
  updateMerchantExamination,
  getMerchantMedicalRecords,
  type Examination,
  type MedicalRecord
} from '@/api/medical'

const route = useRoute()
const router = useRouter()

const examinationId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})

const isViewMode = computed(() => route.query.view === 'true')
const isEdit = computed(() => !!examinationId.value && !isViewMode.value)
const pageTitle = computed(() => {
  if (isViewMode.value) return '查看检查'
  return isEdit.value ? '编辑检查' : '新建检查'
})

const formRef = ref<FormInstance>()
const loading = ref(false)
const submitting = ref(false)
const uploading = ref(false)

const medicalRecords = ref<MedicalRecord[]>([])
const fetchingRecords = ref(false)

const examinationForm = ref({
  recordId: undefined as number | undefined,
  examinationType: '',
  examinationName: '',
  examinationDate: new Date().toISOString().split('T')[0],
  result: '',
  reportUrl: '',
  doctorName: '',
  status: 'pending' as 'pending' | 'completed' | 'cancelled',
  notes: ''
})

const formRules = reactive<FormRules>({
  recordId: [
    { required: true, message: '请选择病历', trigger: 'change' }
  ],
  examinationType: [
    { required: true, message: '请选择检查类型', trigger: 'change' }
  ],
  examinationName: [
    { required: true, message: '请输入检查名称', trigger: 'blur' }
  ],
  examinationDate: [
    { required: true, message: '请选择检查日期', trigger: 'change' }
  ],
  doctorName: [
    { required: true, message: '请输入医生姓名', trigger: 'blur' }
  ]
})

const examinationTypeOptions = [
  { value: 'lab_test', label: '实验室检查' },
  { value: 'imaging', label: '影像学检查' },
  { value: 'ultrasound', label: '超声检查' },
  { value: 'x_ray', label: 'X 光检查' },
  { value: 'blood_test', label: '血液检查' },
  { value: 'urine_test', label: '尿液检查' },
  { value: 'other', label: '其他' }
]

const fetchMedicalRecords = async () => {
  fetchingRecords.value = true
  try {
    const res = await getMerchantMedicalRecords({ status: 'completed' })
    // request.ts拦截器已解包，res直接是数据数组
    medicalRecords.value = res || []
  } catch (error) {
    console.error('获取病历列表失败:', error)
  } finally {
    fetchingRecords.value = false
  }
}

const fetchExaminationData = async () => {
  if (!examinationId.value) return

  loading.value = true
  try {
    const data = await getMerchantExaminationDetail(examinationId.value)
    if (data) {
      examinationForm.value = {
        recordId: data.recordId,
        examinationType: data.examinationType,
        examinationName: data.examinationName,
        examinationDate: data.examinationDate.split('T')[0],
        result: data.result || '',
        reportUrl: data.reportUrl || '',
        doctorName: data.doctorName,
        status: data.status,
        notes: data.notes || ''
      }
    }
  } catch (error) {
    console.error('获取检查详情失败:', error)
    ElMessage.error('获取检查详情失败')
    router.push('/merchant/examination')
  } finally {
    loading.value = false
  }
}

const handleUploadFile = async (file: ElUploadFile) => {
  uploading.value = true
  try {
    // 这里应该调用上传 API，暂时模拟
    const mockReportUrl = URL.createObjectURL(file.raw as File)
    examinationForm.value.reportUrl = mockReportUrl
    ElMessage.success('上传成功')
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败，请稍后重试')
  } finally {
    uploading.value = false
  }
}

const handleDownloadReport = () => {
  if (examinationForm.value.reportUrl) {
    window.open(examinationForm.value.reportUrl, '_blank')
  } else {
    ElMessage.warning('暂无报告文件')
  }
}

const handlePrintReport = () => {
  if (!examinationForm.value.result) {
    ElMessage.warning('暂无检查结果可打印')
    return
  }

  const printContent = `
    <html>
      <head>
        <title>检查报告 - ${examinationForm.value.examinationName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          h1 { color: #333; border-bottom: 2px solid #409EFF; padding-bottom: 10px; }
          .info { margin: 20px 0; }
          .info p { margin: 8px 0; }
          .result { background: #f5f7fa; padding: 20px; border-radius: 4px; margin: 20px 0; }
          .footer { margin-top: 40px; text-align: right; color: #909399; }
        </style>
      </head>
      <body>
        <h1>检查报告</h1>
        <div class="info">
          <p><strong>检查名称：</strong>${examinationForm.value.examinationName}</p>
          <p><strong>检查类型：</strong>${examinationTypeOptions.find(o => o.value === examinationForm.value.examinationType)?.label || examinationForm.value.examinationType}</p>
          <p><strong>检查日期：</strong>${examinationForm.value.examinationDate}</p>
          <p><strong>医生：</strong>${examinationForm.value.doctorName}</p>
        </div>
        <div class="result">
          <h3>检查结果：</h3>
          <p>${examinationForm.value.result.replace(/\n/g, '<br>')}</p>
        </div>
        ${examinationForm.value.notes ? `<div class="notes"><h3>备注：</h3><p>${examinationForm.value.notes}</p></div>` : ''}
        <div class="footer">
          <p>打印时间：${new Date().toLocaleString('zh-CN')}</p>
        </div>
      </body>
    </html>
  `

  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.print()
  }
}

const handleSave = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return
  } catch {
    return
  }

  submitting.value = true
  try {
    const data = {
      recordId: examinationForm.value.recordId!,
      examinationType: examinationForm.value.examinationType,
      examinationName: examinationForm.value.examinationName,
      examinationDate: examinationForm.value.examinationDate,
      result: examinationForm.value.result,
      reportUrl: examinationForm.value.reportUrl,
      doctorName: examinationForm.value.doctorName,
      status: examinationForm.value.status,
      notes: examinationForm.value.notes
    }

    if (isEdit.value && examinationId.value) {
      await updateMerchantExamination(examinationId.value, data)
      ElMessage.success('更新成功')
    } else {
      await createMerchantExamination(data)
      ElMessage.success('创建成功')
    }

    router.push('/merchant/examination')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/examination')
}

const handleSelectMedicalRecord = (recordId: number) => {
  const record = medicalRecords.value.find(r => r.id === recordId)
  if (record) {
    examinationForm.value.doctorName = record.doctorName || ''
  }
}

onMounted(async () => {
  await fetchMedicalRecords()
  if (examinationId.value) {
    await fetchExaminationData()
  }
})
</script>

<template>
  <div class="examination-edit">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2 class="page-title">{{ pageTitle }}</h2>
          <div class="header-actions">
            <el-button @click="handlePrintReport" :disabled="isViewMode && !examinationForm.result">
              <el-icon><Printer /></el-icon>
              打印报告
            </el-button>
            <el-button @click="handleCancel">返回</el-button>
          </div>
        </div>
      </template>

      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="10" animated />
      </div>

      <el-form
        v-else
        ref="formRef"
        :model="examinationForm"
        :rules="formRules"
        label-width="120px"
        class="examination-form"
        :disabled="isViewMode"
      >
        <el-form-item label="选择病历" prop="recordId">
          <el-select
            v-model="examinationForm.recordId"
            placeholder="请选择病历"
            style="width: 100%"
            :disabled="isEdit || isViewMode"
            @change="handleSelectMedicalRecord"
          >
            <el-option
              v-for="record in medicalRecords"
              :key="record.id"
              :label="`病历 #${record.id} - ${record.petName} - ${record.doctorName}`"
              :value="record.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="检查类型" prop="examinationType">
          <el-select
            v-model="examinationForm.examinationType"
            placeholder="请选择检查类型"
            style="width: 100%"
            :disabled="isViewMode"
          >
            <el-option
              v-for="option in examinationTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="检查名称" prop="examinationName">
          <el-input
            v-model="examinationForm.examinationName"
            placeholder="请输入检查名称"
            :disabled="isViewMode"
          />
        </el-form-item>

        <el-form-item label="检查日期" prop="examinationDate">
          <el-date-picker
            v-model="examinationForm.examinationDate"
            type="date"
            placeholder="请选择检查日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            :disabled="isViewMode"
          />
        </el-form-item>

        <el-form-item label="医生姓名" prop="doctorName">
          <el-input
            v-model="examinationForm.doctorName"
            placeholder="请输入医生姓名"
            :disabled="isViewMode"
          />
        </el-form-item>

        <el-form-item label="检查结果" prop="result">
          <el-input
            v-model="examinationForm.result"
            type="textarea"
            :rows="6"
            placeholder="请输入检查结果"
            :disabled="isViewMode"
          />
        </el-form-item>

        <el-form-item label="检查报告">
          <div v-if="examinationForm.reportUrl" class="report-file">
            <el-link type="primary" @click="handleDownloadReport">
              <el-icon><Download /></el-icon>
              下载当前报告
            </el-link>
          </div>
          <el-upload
            v-if="!isViewMode"
            drag
            :auto-upload="false"
            :on-change="handleUploadFile"
            :show-file-list="false"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            style="margin-top: 12px"
          >
            <el-icon class="el-icon--upload">
              <UploadIcon />
            </el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 PDF、Word、图片格式，文件大小不超过 10MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item label="备注说明">
          <el-input
            v-model="examinationForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明（选填）"
            :disabled="isViewMode"
          />
        </el-form-item>

        <el-form-item label="检查状态" v-if="!isViewMode">
          <el-select v-model="examinationForm.status" style="width: 200px">
            <el-option label="待检查" value="pending" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="!isViewMode">
          <el-button @click="handleCancel">取消</el-button>
          <el-button
            type="primary"
            :loading="submitting"
            @click="handleSave"
          >
            {{ isEdit ? '更新' : '保存' }}
          </el-button>
          <el-button
            v-if="examinationForm.status === 'pending'"
            type="success"
            :loading="submitting"
            @click="async () => {
              examinationForm.status = 'completed'
              await handleSave()
            }"
          >
            完成检查
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.examination-edit {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.examination-form {
  max-width: 800px;
  margin: 0 auto;
}

.report-file {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.el-icon--upload {
  font-size: 67px;
  color: #8c939d;
  margin: 40px 0 16px;
}

.loading-container {
  padding: 20px 0;
}
</style>
