<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Download,
  Back,
  View,
  Star,
  Delete,
  Edit,
  Lock,
  Unlock,
  Folder,
  User,
  Clock,
  Document
} from '@element-plus/icons-vue'
import {
  getMaterialDetail,
  downloadMaterial,
  previewMaterial,
  deleteMaterial,
  updateMaterialPermission,
  getMaterialVersions,
  getDownloadRecords
} from '@/api/admin/oa/material'
import type { Material, MaterialVersion, MaterialDownloadRecord, MaterialPermission } from '@/api/admin/oa/material'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const material = ref<Material | null>(null)
const versions = ref<MaterialVersion[]>([])
const downloadRecords = ref<MaterialDownloadRecord[]>([])
const previewUrl = ref('')
const showPreview = ref(false)
const permissionDialogVisible = ref(false)
const selectedPermission = ref<MaterialPermission>('public')

const materialId = computed(() => Number(route.params.id))

const loadMaterialDetail = async () => {
  loading.value = true
  try {
    const response = await getMaterialDetail(materialId.value)
    material.value = response
    selectedPermission.value = response.permission
  } catch (error) {
    ElMessage.error('加载资料详情失败')
    console.error('Error loading material detail:', error)
  } finally {
    loading.value = false
  }
}

const loadVersions = async () => {
  try {
    versions.value = await getMaterialVersions(materialId.value)
  } catch (error) {
    console.error('加载版本历史失败:', error)
  }
}

const loadDownloadRecords = async () => {
  try {
    const response = await getDownloadRecords(materialId.value, { page: 1, pageSize: 10 })
    downloadRecords.value = response.data
  } catch (error) {
    console.error('加载下载记录失败:', error)
  }
}

const handleDownload = async () => {
  if (!material.value) return

  try {
    const blob = await downloadMaterial(material.value.id)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = material.value.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
    console.error('Error downloading material:', error)
  }
}

const handlePreview = async () => {
  if (!material.value) return

  try {
    const response = await previewMaterial(materialId.value)
    previewUrl.value = response.url
    showPreview.value = true
  } catch (error) {
    ElMessage.error('预览失败')
    console.error('Error previewing material:', error)
  }
}

const handleDelete = async () => {
  if (!material.value) return

  try {
    await deleteMaterial(materialId.value)
    ElMessage.success('删除成功')
    router.back()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error('Error deleting material:', error)
  }
}

const handleUpdatePermission = async () => {
  if (!material.value) return

  try {
    await updateMaterialPermission(materialId.value, selectedPermission.value)
    ElMessage.success('权限更新成功')
    permissionDialogVisible.value = false
    loadMaterialDetail()
  } catch (error) {
    ElMessage.error('权限更新失败')
    console.error('Error updating permission:', error)
  }
}

const handleBack = () => {
  router.back()
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const getTypeIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    document: Document,
    image: View,
    video: View,
    audio: View,
    archive: Folder,
    other: Document
  }
  return iconMap[type] || Document
}

const getPermissionType = (permission: string) => {
  const typeMap: Record<string, string> = {
    public: 'success',
    internal: 'warning',
    private: 'danger',
    department: 'info'
  }
  return typeMap[permission] || 'info'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    active: 'success',
    archived: 'warning',
    disabled: 'danger'
  }
  return typeMap[status] || 'info'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(async () => {
  await loadMaterialDetail()
  await loadVersions()
  await loadDownloadRecords()
})
</script>

<template>
  <div class="material-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/material' }">资料管理</el-breadcrumb-item>
      <el-breadcrumb-item>资料详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="info-card">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
              <el-button @click="handleBack" :icon="Back">
                返回列表
              </el-button>
            </div>
          </template>

          <div v-loading="loading" class="material-info">
            <template v-if="material">
              <div class="material-header">
                <div class="material-icon">
                  <component :is="getTypeIcon(material.type)" :size="60" color="#409EFF" />
                </div>
                <div class="material-title-info">
                  <h2>{{ material.title }}</h2>
                  <div class="tags">
                    <el-tag :type="getPermissionType(material.permission)">
                      {{ material.permissionName }}
                    </el-tag>
                    <el-tag :type="getStatusLabel(material.status) as any">
                      {{ material.status === 'active' ? '启用' : material.status === 'archived' ? '归档' : '禁用' }}
                    </el-tag>
                    <el-tag type="info">
                      {{ material.typeName }}
                    </el-tag>
                  </div>
                </div>
              </div>

              <el-descriptions :column="2" border>
                <el-descriptions-item label="资料分类">
                  <el-icon><Folder /></el-icon>
                  {{ material.categoryName }}
                </el-descriptions-item>
                <el-descriptions-item label="文件大小">
                  {{ formatFileSize(material.fileSize) }}
                </el-descriptions-item>
                <el-descriptions-item label="上传人">
                  <el-icon><User /></el-icon>
                  {{ material.uploaderName }}
                </el-descriptions-item>
                <el-descriptions-item label="上传部门">
                  {{ material.uploaderDepartment || '-' }}
                </el-descriptions-item>
                <el-descriptions-item label="上传时间">
                  <el-icon><Clock /></el-icon>
                  {{ formatDate(material.createdAt) }}
                </el-descriptions-item>
                <el-descriptions-item label="更新时间">
                  <el-icon><Clock /></el-icon>
                  {{ formatDate(material.updatedAt) }}
                </el-descriptions-item>
                <el-descriptions-item label="版本号">
                  {{ material.version }}
                </el-descriptions-item>
                <el-descriptions-item label="文件类型">
                  {{ material.fileType }}
                </el-descriptions-item>
              </el-descriptions>

              <div v-if="material.description" class="description-section">
                <h4>资料描述</h4>
                <p>{{ material.description }}</p>
              </div>

              <div class="stats-section">
                <el-row :gutter="20">
                  <el-col :span="8">
                    <div class="stat-item">
                      <el-icon :size="24" color="#409EFF"><Download /></el-icon>
                      <div class="stat-info">
                        <span class="stat-value">{{ material.downloadCount }}</span>
                        <span class="stat-label">下载次数</span>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="8">
                    <div class="stat-item">
                      <el-icon :size="24" color="#67C23A"><View /></el-icon>
                      <div class="stat-info">
                        <span class="stat-value">{{ material.viewCount }}</span>
                        <span class="stat-label">浏览次数</span>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="8">
                    <div class="stat-item">
                      <el-icon :size="24" color="#E6A23C"><Star /></el-icon>
                      <div class="stat-info">
                        <span class="stat-value">{{ material.favoriteCount }}</span>
                        <span class="stat-label">收藏次数</span>
                      </div>
                    </div>
                  </el-col>
                </el-row>
              </div>

              <div class="action-buttons">
                <el-button type="primary" :icon="Download" @click="handleDownload">
                  下载资料
                </el-button>
                <el-button type="info" :icon="View" @click="handlePreview">
                  预览资料
                </el-button>
                <el-button type="warning" :icon="Edit" @click="permissionDialogVisible = true">
                  修改权限
                </el-button>
                <el-button type="danger" :icon="Delete" @click="handleDelete">
                  删除资料
                </el-button>
              </div>
            </template>
          </div>
        </el-card>

        <el-card shadow="hover" class="versions-card" style="margin-top: 20px;">
          <template #header>
            <span>版本历史</span>
          </template>

          <el-timeline v-if="versions.length > 0">
            <el-timeline-item
              v-for="(version, index) in versions"
              :key="version.id"
              :timestamp="formatDate(version.uploadedAt)"
              placement="top"
            >
              <el-card>
                <div class="version-item">
                  <div class="version-header">
                    <el-tag :type="index === 0 ? 'primary' : 'info'" size="small">
                      版本 {{ version.version }}
                    </el-tag>
                    <span class="file-size">{{ formatFileSize(version.fileSize) }}</span>
                  </div>
                  <div class="version-info">
                    <span>文件名：{{ version.fileName }}</span>
                    <span>上传人：{{ version.uploaderName }}</span>
                  </div>
                  <p v-if="version.changeLog" class="change-log">
                    更新说明：{{ version.changeLog }}
                  </p>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>

          <el-empty v-else description="暂无版本历史" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="download-records-card">
          <template #header>
            <span>下载记录</span>
          </template>

          <el-table :data="downloadRecords" style="width: 100%" size="small">
            <el-table-column prop="downloaderName" label="下载人" min-width="100" />
            <el-table-column prop="downloadType" label="类型" width="80">
              <template #default="{ row }">
                <el-tag size="small" type="info">
                  {{ row.downloadType === 'download' ? '下载' : row.downloadType === 'preview' ? '预览' : '打印' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="downloadAt" label="时间" width="140">
              <template #default="{ row }">
                {{ formatDate(row.downloadAt) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-card shadow="hover" class="permission-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>权限信息</span>
              <el-icon v-if="material?.permission === 'public'" :size="20" color="#67C23A"><Unlock /></el-icon>
              <el-icon v-else :size="20" color="#F56C6C"><Lock /></el-icon>
            </div>
          </template>

          <div v-if="material" class="permission-info">
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="权限类型">
                <el-tag :type="getPermissionType(material.permission)">
                  {{ material.permissionName }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item
                v-if="material.visibleDepartmentNames && material.visibleDepartmentNames.length > 0"
                label="可见部门"
              >
                <div class="department-tags">
                  <el-tag
                    v-for="(dept, index) in material.visibleDepartmentNames"
                    :key="index"
                    size="small"
                  >
                    {{ dept }}
                  </el-tag>
                </div>
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="permissionDialogVisible"
      title="修改权限"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="权限类型">
          <el-radio-group v-model="selectedPermission">
            <el-radio value="public" border>公开</el-radio>
            <el-radio value="internal" border>内部</el-radio>
            <el-radio value="private" border>私密</el-radio>
            <el-radio value="department" border>指定部门</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpdatePermission">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showPreview"
      title="资料预览"
      width="80%"
      top="5vh"
    >
      <div v-if="previewUrl" class="preview-container">
        <iframe :src="previewUrl" width="100%" height="600px" frameborder="0" />
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.material-detail {
  padding: 0;
}

.content-row {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.material-info {
  min-height: 400px;
}

.material-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%);
  border-radius: 8px;
}

.material-icon {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.material-title-info h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #303133;
}

.tags {
  display: flex;
  gap: 8px;
}

.description-section {
  margin-top: 20px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
}

.description-section h4 {
  margin: 0 0 10px 0;
  color: #606266;
}

.description-section p {
  margin: 0;
  color: #909399;
  line-height: 1.6;
}

.stats-section {
  margin-top: 20px;
  padding: 20px 0;
  border-top: 1px solid #EBEEF5;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.action-buttons {
  margin-top: 20px;
  display: flex;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid #EBEEF5;
}

.version-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.version-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-size {
  color: #909399;
  font-size: 12px;
}

.version-info {
  display: flex;
  gap: 20px;
  color: #606266;
  font-size: 14px;
}

.change-log {
  margin-top: 8px;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
  color: #606266;
  font-size: 13px;
}

.download-records-card {
  max-height: 400px;
  overflow-y: auto;
}

.permission-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.department-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.preview-container {
  width: 100%;
  height: 600px;
  background: #f5f7fa;
  border-radius: 4px;
}
</style>
