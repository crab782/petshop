<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard,
  ElUpload,
  ElButton,
  ElMessage,
  ElDialog,
  ElImage,
  ElIcon,
  ElDescriptions,
  ElDescriptionsItem,
  ElTable,
  ElTableColumn,
  ElTag,
  ElMessageBox,
  type UploadUserFile,
  type UploadFile
} from 'element-plus'
import {
  Document,
  Upload,
  ZoomIn,
  Delete,
  Check,
  Refresh
} from '@element-plus/icons-vue'
import { useAsync } from '@/composables'
import {
  getMerchantQualifications,
  updateMerchantQualifications,
  uploadQualificationImage,
  type MerchantQualification,
  type QualificationImage
} from '@/api/merchant'

interface UploadImage {
  name: string
  url: string
  file?: File
}

const dialogVisible = ref(false)
const previewVisible = ref(false)
const currentImage = ref('')
const cropDialogVisible = ref(false)
const cropData = ref({
  x: 0,
  y: 0,
  width: 0,
  height: 0
})

const qualificationImages = ref<UploadImage[]>([])
const businessLicenseImages = ref<UploadImage[]>([])
const otherQualifications = ref<MerchantQualification[]>([])

const qualificationsAsync = useAsync<MerchantQualification[]>(async () => {
  try {
    const result = await getMerchantQualifications()
    return result
  } catch (error) {
    ElMessage.error('获取资质信息失败')
    return []
  }
})

const loading = computed(() => qualificationsAsync.loading.value)

const fetchQualifications = async () => {
  const result = await qualificationsAsync.execute()
  if (result) {
    processQualifications(result)
  }
}

const processQualifications = (quals: MerchantQualification[]) => {
  businessLicenseImages.value = []
  otherQualifications.value = []
  
  quals.forEach(q => {
    if (q.type === 'business_license') {
      businessLicenseImages.value.push({
        name: q.fileName || '营业执照',
        url: q.imageUrl
      })
    } else {
      otherQualifications.value.push(q)
    }
  })
}

const handleBusinessLicenseUpload = async (file: UploadFile) => {
  const isImage = file.raw?.type.startsWith('image/')
  const isLt2M = (file.raw?.size || 0) / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }

  try {
    const formData = new FormData()
    formData.append('file', file.raw!)
    formData.append('type', 'business_license')
    
    const result = await uploadQualificationImage(formData)
    
    businessLicenseImages.value.push({
      name: file.name || '营业执照',
      url: result.imageUrl
    })
    
    ElMessage.success('上传成功')
    await fetchQualifications()
  } catch (error) {
    ElMessage.error('上传失败，请稍后重试')
  }
  
  return false
}

const handleOtherQualificationUpload = async (file: UploadFile) => {
  const isImage = file.raw?.type.startsWith('image/')
  const isLt2M = (file.raw?.size || 0) / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }

  cropData.value = {
    x: 0,
    y: 0,
    width: 0,
    height: 0
  }
  currentImage.value = URL.createObjectURL(file.raw!)
  cropDialogVisible.value = true
  
  return false
}

const handleCropConfirm = async () => {
  try {
    const formData = new FormData()
    formData.append('type', 'other')
    formData.append('name', '资质认证')
    
    const result = await uploadQualificationImage(formData)
    
    otherQualifications.value.push({
      id: result.id,
      type: 'other',
      name: '资质认证',
      imageUrl: result.imageUrl,
      status: 'pending',
      uploadedAt: new Date().toISOString()
    })
    
    ElMessage.success('上传成功')
    cropDialogVisible.value = false
    await fetchQualifications()
  } catch (error) {
    ElMessage.error('上传失败，请稍后重试')
  }
}

const handlePreview = (url: string) => {
  currentImage.value = url
  previewVisible.value = true
}

const handleDelete = async (qualification: MerchantQualification) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除该资质吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateMerchantQualifications(qualification.id, {
      status: 'deleted'
    })
    
    ElMessage.success('删除成功')
    await fetchQualifications()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '审核中',
    approved: '已通过',
    rejected: '已拒绝',
    deleted: '已删除'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchQualifications()
})
</script>

<template>
  <div class="shop-qualification">
    <div class="page-header">
      <h2 class="page-title">资质管理</h2>
    </div>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card v-loading="loading" class="qualification-card">
          <template #header>
            <div class="card-header">
              <el-icon><Document /></el-icon>
              <span>营业执照</span>
            </div>
          </template>

          <div class="upload-section">
            <el-upload
              :show-file-list="false"
              :on-change="handleBusinessLicenseUpload"
              accept="image/*"
              :disabled="loading"
            >
              <el-button type="primary" :icon="Upload" :disabled="loading">
                上传营业执照
              </el-button>
            </el-upload>
            <div class="upload-tip">
              支持 JPG、PNG 格式，大小不超过 2MB
            </div>
          </div>

          <el-divider />

          <div class="image-list">
            <div
              v-for="(img, index) in businessLicenseImages"
              :key="index"
              class="image-item"
            >
              <el-image
                :src="img.url"
                fit="cover"
                class="qualification-image"
                :preview-src-list="[img.url]"
              >
                <template #placeholder>
                  <div class="image-loading">
                    <el-icon class="is-loading"><Refresh /></el-icon>
                  </div>
                </template>
              </el-image>
              <div class="image-info">
                <span class="image-name">{{ img.name }}</span>
                <div class="image-actions">
                  <el-button
                    type="primary"
                    :icon="ZoomIn"
                    circle
                    size="small"
                    @click="handlePreview(img.url)"
                  />
                </div>
              </div>
            </div>
            <el-empty v-if="businessLicenseImages.length === 0" description="暂无营业执照" />
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card v-loading="loading" class="qualification-card">
          <template #header>
            <div class="card-header">
              <el-icon><Document /></el-icon>
              <span>其他资质认证</span>
            </div>
          </template>

          <div class="upload-section">
            <el-upload
              :show-file-list="false"
              :on-change="handleOtherQualificationUpload"
              accept="image/*"
              :disabled="loading"
            >
              <el-button type="primary" :icon="Upload" :disabled="loading">
                上传资质
              </el-button>
            </el-upload>
            <div class="upload-tip">
              支持 JPG、PNG 格式，大小不超过 2MB
            </div>
          </div>

          <el-divider />

          <el-table :data="otherQualifications" style="width: 100%">
            <el-table-column prop="name" label="资质名称" />
            <el-table-column label="预览" width="100">
              <template #default="{ row }">
                <el-image
                  :src="row.imageUrl"
                  fit="cover"
                  style="width: 60px; height: 60px; cursor: pointer;"
                  :preview-src-list="[row.imageUrl]"
                />
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="uploadedAt" label="上传时间">
              <template #default="{ row }">
                {{ formatDate(row.uploadedAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  :icon="ZoomIn"
                  circle
                  size="small"
                  @click="handlePreview(row.imageUrl)"
                />
                <el-button
                  v-if="row.status !== 'deleted'"
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click="handleDelete(row)"
                />
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="otherQualifications.length === 0" description="暂无其他资质" />
        </el-card>
      </el-col>
    </el-row>

    <el-card v-loading="loading" class="qualification-card mt-4">
      <template #header>
        <div class="card-header">
          <el-icon><Document /></el-icon>
          <span>资质审核状态</span>
        </div>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="营业执照数量">
          {{ businessLicenseImages.length }}
        </el-descriptions-item>
        <el-descriptions-item label="其他资质数量">
          {{ otherQualifications.length }}
        </el-descriptions-item>
        <el-descriptions-item label="已通过数量">
          {{ otherQualifications.filter(q => q.status === 'approved').length }}
        </el-descriptions-item>
        <el-descriptions-item label="审核中数量">
          {{ otherQualifications.filter(q => q.status === 'pending').length }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-dialog
      v-model="previewVisible"
      title="图片预览"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="preview-container">
        <el-image
          :src="currentImage"
          fit="contain"
          style="width: 100%; max-height: 600px;"
        />
      </div>
    </el-dialog>

    <el-dialog
      v-model="cropDialogVisible"
      title="裁剪图片"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="crop-container">
        <div class="crop-placeholder">
          <el-image
            :src="currentImage"
            fit="contain"
            style="width: 100%; max-height: 400px;"
          />
          <p class="tip">图片裁剪功能占位符</p>
          <p class="tip">实际项目中可使用 vue-cropper 等库实现</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="cropDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCropConfirm">
          确认裁剪
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.shop-qualification {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.qualification-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.upload-section {
  text-align: center;
  padding: 20px 0;
}

.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.image-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  padding: 20px 0;
}

.image-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
}

.image-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.qualification-image {
  width: 100%;
  height: 200px;
}

.image-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  background: #f5f7fa;
}

.image-info {
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
}

.image-name {
  font-size: 14px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image-actions {
  display: flex;
  gap: 8px;
}

.preview-container {
  text-align: center;
}

.crop-container {
  text-align: center;
  padding: 20px 0;
}

.crop-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.crop-placeholder .tip {
  font-size: 12px;
  color: #909399;
}

.mt-4 {
  margin-top: 20px;
}

:deep(.el-empty__description) {
  color: #909399;
  font-size: 14px;
}
</style>
