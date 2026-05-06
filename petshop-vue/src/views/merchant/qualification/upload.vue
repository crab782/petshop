<template>
  <div class="qualification-upload-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑资质' : '上传资质' }}</span>
          <el-button @click="$router.back()">
            <el-icon><Back /></el-icon>
            返回
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        style="max-width: 800px"
        v-loading="submitLoading"
      >
        <el-form-item label="资质类型" prop="qualificationType">
          <el-select v-model="formData.qualificationType" placeholder="请选择资质类型" @change="handleTypeChange">
            <el-option label="营业执照" value="business_license" />
            <el-option label="食品经营许可证" value="food_license" />
            <el-option label="动物检疫合格证" value="animal_quarantine" />
            <el-option label="兽药经营许可证" value="veterinary_license" />
            <el-option label="宠物服务经营许可证" value="pet_service" />
          </el-select>
        </el-form-item>

        <el-form-item label="资质名称" prop="qualificationName">
          <el-input v-model="formData.qualificationName" placeholder="请输入资质名称" />
        </el-form-item>

        <el-form-item label="资质文件" prop="fileUrl">
          <el-upload
            class="upload-demo"
            action="/api/upload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :before-upload="beforeUpload"
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>
              点击上传
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg、png、pdf 格式，文件大小不超过 10MB
              </div>
            </template>
          </el-upload>
          <div v-if="formData.fileUrl" class="file-preview">
            <el-image :src="formData.fileUrl" style="width: 200px; height: 200px" fit="contain" />
          </div>
        </el-form-item>

        <el-form-item label="发证日期" prop="issueDate">
          <el-date-picker
            v-model="formData.issueDate"
            type="date"
            placeholder="请选择发证日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="有效期至" prop="expiryDate">
          <el-date-picker
            v-model="formData.expiryDate"
            type="date"
            placeholder="请选择有效期至"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="OCR识别">
          <el-button type="info" @click="handleOCR" :disabled="!formData.fileUrl || submittingOCR">
            <el-icon><Aim /></el-icon>
            {{ submittingOCR ? '识别中...' : 'OCR识别' }}
          </el-button>
          <el-alert v-if="formData.ocrData" title="OCR识别成功" type="success" show-icon class="mt-2" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            {{ isEdit ? '更新' : '提交' }}
          </el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back, Upload, Aim } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { uploadQualification, submitQualification, ocrRecognition, getQualification } from '@/api/merchant/merchant-qualification'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()

const isEdit = computed(() => !!route.query.id)
const submitLoading = ref(false)
const submittingOCR = ref(false)

const formData = reactive({
  merchantId: 1,
  qualificationType: '',
  qualificationName: '',
  fileUrl: '',
  issueDate: '',
  expiryDate: '',
  ocrData: ''
})

const formRules: FormRules = {
  qualificationType: [{ required: true, message: '请选择资质类型', trigger: 'change' }],
  qualificationName: [{ required: true, message: '请输入资质名称', trigger: 'blur' }],
  fileUrl: [{ required: true, message: '请上传资质文件', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择有效期至', trigger: 'change' }]
}

const handleTypeChange = (value: string) => {
  const typeMap: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_quarantine: '动物检疫合格证',
    veterinary_license: '兽药经营许可证',
    pet_service: '宠物服务经营许可证'
  }
  formData.qualificationName = typeMap[value] || ''
}

const beforeUpload = (file: File) => {
  const isValidType = ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    ElMessage.error('只能上传 JPG、PNG 或 PDF 格式!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}

const handleUploadSuccess = (response: any) => {
  if (response.code === 200) {
    formData.fileUrl = response.data.url
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

const handleUploadError = () => {
  ElMessage.error('上传失败')
}

const handleOCR = async () => {
  if (!formData.fileUrl) {
    ElMessage.warning('请先上传资质文件')
    return
  }

  submittingOCR.value = true
  try {
    const res = await ocrRecognition(Number(route.query.id) || 0)
    if (res.data.code === 200) {
      formData.ocrData = res.data.data
      ElMessage.success('OCR识别成功')
    }
  } catch (error) {
    ElMessage.error('OCR识别失败')
  } finally {
    submittingOCR.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (isEdit.value) {
          // 更新逻辑
        } else {
          const res = await submitQualification(formData)
          if (res.data.code === 200) {
            ElMessage.success('提交成功')
            router.push('/merchant/qualification')
          }
        }
      } catch (error) {
        ElMessage.error('提交失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

const loadQualification = async () => {
  const id = Number(route.query.id)
  if (!id) return

  try {
    const res = await getQualification(id)
    if (res.data.code === 200) {
      Object.assign(formData, res.data.data)
    }
  } catch (error) {
    ElMessage.error('获取资质信息失败')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadQualification()
  }
})
</script>

<style scoped>
.qualification-upload-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-preview {
  margin-top: 10px;
}

.mt-2 {
  margin-top: 8px;
}
</style>
