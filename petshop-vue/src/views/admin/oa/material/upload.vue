<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload, Back } from '@element-plus/icons-vue'
import { uploadMaterial, getCategoryTree } from '@/api/admin/oa/material'
import type { MaterialCategory, MaterialPermission } from '@/api/admin/oa/material'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const categoryList = ref<MaterialCategory[]>([])
const uploadProgress = ref(0)
const isUploading = ref(false)

const formRef = ref()

const formData = reactive({
  title: '',
  categoryId: undefined as number | undefined,
  description: '',
  permission: 'public' as MaterialPermission,
  visibleDepartments: [] as number[],
  file: null as File | null
})

const rules = {
  title: [
    { required: true, message: '请输入资料标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度在 2 到 100 个字符之间', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择资料分类', trigger: 'change' }
  ],
  file: [
    { required: true, message: '请上传文件', trigger: 'change' }
  ]
}

const permissionOptions = [
  { value: 'public', label: '公开', desc: '所有人可见' },
  { value: 'internal', label: '内部', desc: '仅内部员工可见' },
  { value: 'private', label: '私密', desc: '仅上传人可见' },
  { value: 'department', label: '指定部门', desc: '仅指定部门人员可见' }
]

const MAX_FILE_SIZE = 500 * 1024 * 1024 // 500MB
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/x-msvideo',
  'video/quicktime',
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
  'application/zip',
  'application/x-zip-compressed',
  'application/x-rar-compressed',
  'text/plain'
]

const loadCategories = async () => {
  try {
    const response = await getCategoryTree()
    categoryList.value = response.list
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

const handleFileChange = (file: File) => {
  formData.file = file
}

const handleFileExceed = () => {
  ElMessage.warning('文件大小不能超过 500MB')
}

const validateFile = (file: File): boolean => {
  if (file.size > MAX_FILE_SIZE) {
    ElMessage.error('文件大小不能超过 500MB')
    return false
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    ElMessage.error('不支持的文件类型')
    return false
  }

  return true
}

const beforeUpload = (file: File) => {
  return validateFile(file)
}

const handleUpload = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    if (!formData.file) {
      ElMessage.warning('请选择要上传的文件')
      return
    }

    const uploadFormData = new FormData()
    uploadFormData.append('file', formData.file)
    uploadFormData.append('title', formData.title)
    uploadFormData.append('categoryId', String(formData.categoryId))
    uploadFormData.append('permission', formData.permission)
    uploadFormData.append('description', formData.description || '')
    if (formData.visibleDepartments && formData.visibleDepartments.length > 0) {
      formData.visibleDepartments.forEach(deptId => {
        uploadFormData.append('visibleDepartments', String(deptId))
      })
    }

    isUploading.value = true
    uploadProgress.value = 0

    try {
      const response = await uploadMaterial(uploadFormData)
      
      ElMessage.success('上传成功')
      router.push({ path: '/admin/oa/material' })
    } catch (error) {
      ElMessage.error('上传失败')
      console.error('Error uploading material:', error)
    } finally {
      isUploading.value = false
      uploadProgress.value = 0
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  loadCategories()
})
</script>

<template>
  <div class="material-upload">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/material' }">资料管理</el-breadcrumb-item>
      <el-breadcrumb-item>上传资料</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <span>上传资料</span>
          <el-button @click="handleBack" :icon="Back">
            返回列表
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="upload-form"
      >
        <el-form-item label="资料标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入资料标题"
            maxlength="100"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="资料分类" prop="categoryId">
          <el-tree-select
            v-model="formData.categoryId"
            :data="categoryList"
            placeholder="请选择资料分类"
            style="width: 100%"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            check-strictly
          />
        </el-form-item>

        <el-form-item label="资料描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入资料描述（选填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="权限设置" prop="permission">
          <el-radio-group v-model="formData.permission">
            <el-radio
              v-for="option in permissionOptions"
              :key="option.value"
              :value="option.value"
              border
            >
              <div class="permission-radio">
                <span>{{ option.label }}</span>
                <el-text type="info" size="small">{{ option.desc }}</el-text>
              </div>
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="formData.permission === 'department'"
          label="可见部门"
          prop="visibleDepartments"
        >
          <el-select
            v-model="formData.visibleDepartments"
            multiple
            placeholder="请选择可见部门"
            style="width: 100%"
          >
            <el-option label="技术部" :value="1" />
            <el-option label="市场部" :value="2" />
            <el-option label="销售部" :value="3" />
            <el-option label="人事部" :value="4" />
            <el-option label="财务部" :value="5" />
          </el-select>
        </el-form-item>

        <el-form-item label="上传文件" prop="file">
          <el-upload
            drag
            :auto-upload="false"
            :on-change="handleFileChange"
            :on-exceed="handleFileExceed"
            :before-upload="beforeUpload"
            :limit="1"
            class="upload-container"
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 pdf, doc, docx, xls, xlsx, ppt, pptx, jpg, png, gif, mp4, avi, mp3, wav, zip, rar, txt 等格式，文件大小不超过 500MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item v-if="isUploading">
          <el-progress
            :percentage="uploadProgress"
            :stroke-width="20"
            :text-inside="true"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="isUploading"
            @click="handleUpload"
            style="width: 200px"
          >
            开始上传
          </el-button>
          <el-button @click="handleBack">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.material-upload {
  padding: 0;
}

.form-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.upload-form {
  max-width: 800px;
  margin: 0 auto;
}

.permission-radio {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.upload-container {
  width: 100%;
}

.el-icon--upload {
  font-size: 67px;
  color: #409EFF;
  margin: 40px 0 16px;
}
</style>
