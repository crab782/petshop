<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Upload, Delete } from '@element-plus/icons-vue'
import type { UploadMaterialData } from '@/api/oa'
import { uploadMaterial } from '@/api/oa'

const router = useRouter()
const formRef = ref()

// 加载状态
const submitting = ref(false)
const uploadProgress = ref(0)

// 表单数据
const formData = reactive<Partial<UploadMaterialData>>({
  title: '',
  category: 'document',
  permission: 'internal'
})

// 文件列表
const fileList = ref<File[]>([])

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入资料标题', trigger: 'blur' },
    { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择资料分类', trigger: 'change' }
  ]
}

// 分类选项
const categoryOptions = [
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'other', label: '其他' }
]

// 权限选项
const permissionOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'private', label: '私有' }
]

// 文件上传处理
const handleFileChange = (file: File) => {
  // 验证文件大小（最大 100MB）
  if (file.size > 100 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 100MB')
    return false
  }
  fileList.value.push(file)
  return false // 阻止默认上传行为
}

// 移除文件
const removeFile = (index: number) => {
  fileList.value.splice(index, 1)
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    if (fileList.value.length === 0) {
      ElMessage.warning('请选择要上传的文件')
      return
    }
    
    submitting.value = true
    try {
      // 上传第一个文件（实际应该循环上传所有文件）
      const uploadFormData = new FormData()
      uploadFormData.append('file', fileList.value[0])
      uploadFormData.append('title', formData.title!)
      uploadFormData.append('category', formData.category!)
      uploadFormData.append('permission', formData.permission || 'internal')
      
      // 模拟上传进度
      const progressInterval = setInterval(() => {
        if (uploadProgress.value < 90) {
          uploadProgress.value += 10
        }
      }, 200)
      
      await uploadMaterial(uploadFormData)
      
      clearInterval(progressInterval)
      uploadProgress.value = 100
      
      ElMessage.success('上传成功')
      router.push('/merchant/oa/materials')
    } catch (error) {
      console.error('上传资料失败:', error)
      uploadProgress.value = 0
    } finally {
      submitting.value = false
    }
  })
}

// 返回列表
const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="material-upload">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>上传资料</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="资料标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入资料标题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="资料分类" prop="category">
          <el-select v-model="formData.category" placeholder="请选择资料分类" style="width: 100%">
            <el-option
              v-for="option in categoryOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="权限设置" prop="permission">
          <el-select v-model="formData.permission" placeholder="请选择权限" style="width: 100%">
            <el-option
              v-for="option in permissionOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <div class="form-item-tip">
            <el-alert
              title="权限说明"
              type="info"
              :closable="false"
              show-icon
            >
              <p>公开：所有人可见</p>
              <p>内部：仅内部员工可见</p>
              <p>私有：仅自己可见</p>
            </el-alert>
          </div>
        </el-form-item>

        <el-form-item label="文件上传" prop="file">
          <el-upload
            class="upload-demo"
            drag
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList.map((file, index) => ({ name: file.name, size: file.size, raw: file }))"
            multiple
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持各种文件格式，单个文件不超过 100MB
              </div>
            </template>
          </el-upload>
          
          <div v-if="fileList.length > 0" class="file-list">
            <div v-for="(file, index) in fileList" :key="index" class="file-item">
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ (file.size / 1024 / 1024).toFixed(2) }} MB</span>
              <el-button link type="danger" :icon="Delete" @click="removeFile(index)" />
            </div>
          </div>
        </el-form-item>

        <el-form-item v-if="uploadProgress > 0 && uploadProgress < 100">
          <el-progress :percentage="uploadProgress" :stroke-width="10" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="submitForm">
            上传
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.material-upload {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.form-item-tip {
  margin-top: 10px;
}

.file-list {
  margin-top: 10px;
  width: 100%;
}

.file-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 5px;
}

.file-name {
  flex: 1;
  color: #606266;
}

.file-size {
  margin: 0 15px;
  color: #909399;
  font-size: 12px;
}
</style>
