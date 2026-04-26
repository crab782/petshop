<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getPlatformInfo,
  updatePlatformInfo,
  updatePlatformStatus,
  uploadPlatformLogo
} from '@/api/admin/platformInfo'
import type { PlatformInfo } from '@/api/admin/platformInfo'
import { Upload, Camera } from '@element-plus/icons-vue'

const loading = ref(false)
const submitLoading = ref(false)
const platformData = ref<PlatformInfo>({
  id: 0,
  name: '',
  logo: '',
  description: '',
  status: 'operating',
  operatingHours: '09:00-18:00',
  createdAt: '',
  updatedAt: ''
})

const formRef = ref()
const logoUploadRef = ref()
const logoDialogVisible = ref(false)
const logoUploading = ref(false)

const statusMap: Record<string, { label: string; type: string }> = {
  operating: { label: '营业中', type: 'success' },
  maintenance: { label: '维护模式', type: 'warning' }
}

const rules = {
  name: [
    { required: true, message: '请输入平台名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入平台简介', trigger: 'blur' },
    { max: 500, message: '不能超过 500 个字符', trigger: 'blur' }
  ],
  operatingHours: [
    { required: true, message: '请输入营业时间', trigger: 'blur' }
  ]
}

const loadPlatformInfo = async () => {
  loading.value = true
  try {
    const data = await getPlatformInfo()
    platformData.value = data
  } catch (error) {
    ElMessage.error('加载平台信息失败')
  } finally {
    loading.value = false
  }
}

const handleStatusChange = async (status: 'operating' | 'maintenance') => {
  try {
    await ElMessageBox.confirm(
      status === 'maintenance'
        ? '切换到维护模式后，用户将无法访问平台。确定要切换吗？'
        : '确定要切换到营业状态吗？',
      '状态切换确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await updatePlatformStatus(status)
    platformData.value.status = status
    ElMessage.success('状态切换成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('状态切换失败')
    }
  }
}

const handleLogoUpload = () => {
  logoDialogVisible.value = true
}

const handleFileChange = async (file: File) => {
  if (!file) return

  if (!file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  logoUploading.value = true
  try {
    const result = await uploadPlatformLogo(file)
    platformData.value.logo = result.url
    ElMessage.success('上传成功')
    logoDialogVisible.value = false
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    logoUploading.value = false
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitLoading.value = true

    await updatePlatformInfo({
      id: platformData.value.id,
      name: platformData.value.name,
      logo: platformData.value.logo,
      description: platformData.value.description,
      operatingHours: platformData.value.operatingHours
    })

    ElMessage.success('保存成功')
  } catch (error) {
    if (error !== false) {
      ElMessage.error('保存失败')
    }
  } finally {
    submitLoading.value = false
  }
}

const handleReset = () => {
  formRef.value.resetFields()
  loadPlatformInfo()
}

onMounted(() => {
  loadPlatformInfo()
})
</script>

<template>
  <div class="platform-info">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>平台信息管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="info-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span class="title">平台基本信息</span>
          <el-tag
            :type="statusMap[platformData.status]?.type || 'info'"
            size="large"
          >
            {{ statusMap[platformData.status]?.label || platformData.status }}
          </el-tag>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="platformData"
        :rules="rules"
        label-width="120px"
        class="platform-form"
      >
        <el-form-item label="平台 LOGO">
          <div class="logo-section">
            <div class="logo-preview">
              <el-image
                v-if="platformData.logo"
                :src="platformData.logo"
                fit="cover"
                class="logo-image"
              >
                <template #error>
                  <div class="image-error">
                    <el-icon :size="40"><Camera /></el-icon>
                  </div>
                </template>
              </el-image>
              <div v-else class="logo-placeholder">
                <el-icon :size="40"><Camera /></el-icon>
                <span>暂无 LOGO</span>
              </div>
            </div>
            <div class="logo-actions">
              <el-button type="primary" @click="handleLogoUpload">
                <el-icon><Upload /></el-icon> 上传 LOGO
              </el-button>
              <el-alert
                title="建议尺寸：200x200px，支持 PNG、JPG 格式，大小不超过 5MB"
                type="info"
                :closable="false"
                show-icon
              />
            </div>
          </div>
        </el-form-item>

        <el-form-item label="平台名称" prop="name">
          <el-input
            v-model="platformData.name"
            placeholder="请输入平台名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="平台简介" prop="description">
          <el-input
            v-model="platformData.description"
            type="textarea"
            placeholder="请输入平台简介"
            :rows="4"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="营业时间" prop="operatingHours">
          <el-input
            v-model="platformData.operatingHours"
            placeholder="例如：09:00-18:00"
            maxlength="50"
          />
        </el-form-item>

        <el-form-item label="平台状态">
          <el-switch
            v-model="platformData.status"
            active-value="operating"
            inactive-value="maintenance"
            active-text="营业中"
            inactive-text="维护模式"
            inline-prompt
            @change="handleStatusChange"
          />
          <el-alert
            style="margin-top: 10px"
            title="切换到维护模式后，普通用户将无法访问平台，仅管理员可登录"
            type="warning"
            :closable="false"
            show-icon
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            保存
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog
      v-model="logoDialogVisible"
      title="上传 LOGO"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-upload
        ref="logoUploadRef"
        drag
        action="#"
        :auto-upload="false"
        :show-file-list="false"
        :before-upload="handleFileChange"
        accept="image/*"
      >
        <el-icon class="el-icon--upload"><Upload /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 jpg/png 文件，且不超过 5MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="logoDialogVisible = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.platform-info {
  padding: 0;
}

.info-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.platform-form {
  max-width: 800px;
}

.logo-section {
  display: flex;
  gap: 30px;
  align-items: flex-start;
}

.logo-preview {
  flex-shrink: 0;
}

.logo-image {
  width: 200px;
  height: 200px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.image-error {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  background-color: #f5f7fa;
  color: #909399;
  border-radius: 8px;
}

.logo-placeholder {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  background-color: #f5f7fa;
  color: #909399;
  border-radius: 8px;
  border: 1px dashed #d9d9d9;
}

.logo-placeholder span {
  margin-top: 10px;
  font-size: 14px;
}

.logo-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
  flex: 1;
}

.el-icon--upload {
  font-size: 67px;
  color: #8c939d;
  margin: 40px 0 16px;
}
</style>
