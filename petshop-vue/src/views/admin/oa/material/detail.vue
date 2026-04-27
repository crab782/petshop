<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Download,
  Star,
  Edit,
  Delete,
  Clock,
  User,
  Folder,
  View,
  Document,
  Picture,
  VideoCamera,
  Headset
} from '@element-plus/icons-vue'
import {
  getMaterialDetail,
  getDownloadRecords,
  getMaterialVersions,
  type Material,
  type MaterialDownloadRecord,
  type MaterialVersion
} from '@/api/admin/oa/material'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const material = ref<Material | null>(null)
const downloadRecords = ref<MaterialDownloadRecord[]>([])
const versions = ref<MaterialVersion[]>([])

const activeTab = ref('detail')
const dialogVisible = ref(false)
const previewUrl = ref('')

const permissionTagType = (permission: string) => {
  const map: Record<string, string> = {
    public: 'success',
    internal: 'warning',
    private: 'danger',
    department: 'info'
  }
  return map[permission] || 'info'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    active: 'success',
    archived: 'info',
    disabled: 'danger'
  }
  return map[status] || 'info'
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (date: string) => {
  return date?.replace('T', ' ').substring(0, 19)
}

const loadMaterialDetail = async () => {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error('素材 ID 无效')
    return
  }

  loading.value = true
  try {
    const res = await getMaterialDetail(id)
    material.value = res.data || null
  } catch (error) {
    console.error('加载素材详情失败:', error)
    ElMessage.error('加载素材详情失败')
  } finally {
    loading.value = false
  }
}

const loadDownloadRecords = async () => {
  const id = Number(route.params.id)
  if (!id) return

  try {
    const res = await getDownloadRecords(id, { page: 1, pageSize: 10 })
    downloadRecords.value = res.data?.data || []
  } catch (error) {
    console.error('加载下载记录失败:', error)
  }
}

const loadVersions = async () => {
  const id = Number(route.params.id)
  if (!id) return

  try {
    const res = await getMaterialVersions(id)
    versions.value = res.data || []
  } catch (error) {
    console.error('加载版本历史失败:', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/oa/material/edit/${material.value?.id}`)
}

const handleDownload = async () => {
  if (!material.value) return

  try {
    const res = await fetch(material.value.fileUrl, { mode: 'cors' })
    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = material.value.fileName
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  }
}

const handleFavorite = () => {
  ElMessage.success('收藏成功')
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除该素材吗？', '提示', {
      type: 'warning'
    })
    ElMessage.success('删除成功')
    router.back()
  } catch {
    // 用户取消
  }
}

const handlePreview = () => {
  if (!material.value) return

  if (material.value.type === 'image') {
    previewUrl.value = material.value.fileUrl
    dialogVisible.value = true
  } else if (material.value.type === 'video') {
    previewUrl.value = material.value.fileUrl
    dialogVisible.value = true
  } else {
    window.open(material.value.fileUrl, '_blank')
  }
}

const handleVersionRestore = async (version: MaterialVersion) => {
  try {
    await ElMessageBox.confirm(`确定要恢复到版本 ${version.version} 吗？`, '提示', {
      type: 'warning'
    })
    ElMessage.success('版本恢复成功')
    loadMaterialDetail()
    loadVersions()
  } catch {
    // 用户取消
  }
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  if (tab === 'downloads') {
    loadDownloadRecords()
  } else if (tab === 'versions') {
    loadVersions()
  }
}

onMounted(() => {
  loadMaterialDetail()
})
</script>

<template>
  <div class="material-detail-container">
    <el-card class="header-card">
      <div class="header-content">
        <el-button :icon="ArrowLeft" text @click="handleBack">
          返回
        </el-button>
        <div class="header-actions">
          <el-button :icon="Edit" @click="handleEdit">编辑</el-button>
          <el-button :icon="Delete" type="danger" @click="handleDelete">删除</el-button>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card class="main-card">
          <template #header>
            <div class="card-header">
              <span>素材信息</span>
              <div>
                <el-button :icon="Download" @click="handleDownload">下载</el-button>
                <el-button :icon="Star" @click="handleFavorite">收藏</el-button>
                <el-button :icon="View" @click="handlePreview">预览</el-button>
              </div>
            </div>
          </template>

          <div v-loading="loading" class="material-content">
            <div v-if="material" class="material-preview">
              <div class="preview-icon">
                <el-icon v-if="material.type === 'image'" :size="64"><Picture /></el-icon>
                <el-icon v-else-if="material.type === 'video'" :size="64"><VideoCamera /></el-icon>
                <el-icon v-else-if="material.type === 'audio'" :size="64"><Headset /></el-icon>
                <el-icon v-else-if="material.type === 'document'" :size="64"><Document /></el-icon>
                <el-icon v-else :size="64"><Folder /></el-icon>
              </div>
              <div class="preview-info">
                <h2 class="material-title">{{ material.title }}</h2>
                <div class="material-tags">
                  <el-tag :type="statusTagType(material.status)">
                    {{ material.status === 'active' ? '启用' : material.status === 'archived' ? '已归档' : '已禁用' }}
                  </el-tag>
                  <el-tag :type="permissionTagType(material.permission)" style="margin-left: 8px">
                    {{ material.permissionName }}
                  </el-tag>
                  <el-tag type="info" style="margin-left: 8px">
                    {{ material.typeName }}
                  </el-tag>
                </div>
              </div>
            </div>

            <el-descriptions v-if="material" :column="2" border>
              <el-descriptions-item label="素材 ID">{{ material.id }}</el-descriptions-item>
              <el-descriptions-item label="文件名称">{{ material.fileName }}</el-descriptions-item>
              <el-descriptions-item label="文件大小">{{ formatFileSize(material.fileSize) }}</el-descriptions-item>
              <el-descriptions-item label="文件类型">{{ material.fileType }}</el-descriptions-item>
              <el-descriptions-item label="所属分类">{{ material.categoryName }}</el-descriptions-item>
              <el-descriptions-item label="素材类型">{{ material.typeName }}</el-descriptions-item>
              <el-descriptions-item label="上传人">{{ material.uploaderName }}</el-descriptions-item>
              <el-descriptions-item label="上传部门">{{ material.uploaderDepartment || '-' }}</el-descriptions-item>
              <el-descriptions-item label="下载次数">{{ material.downloadCount }}</el-descriptions-item>
              <el-descriptions-item label="预览次数">{{ material.viewCount }}</el-descriptions-item>
              <el-descriptions-item label="收藏次数">{{ material.favoriteCount }}</el-descriptions-item>
              <el-descriptions-item label="版本号">{{ material.version }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ formatDate(material.createdAt) }}</el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ formatDate(material.updatedAt) }}</el-descriptions-item>
              <el-descriptions-item v-if="material.expiryDate" label="过期时间" :span="2">
                {{ formatDate(material.expiryDate) }}
              </el-descriptions-item>
              <el-descriptions-item v-if="material.tags && material.tags.length" label="标签" :span="2">
                <el-tag
                  v-for="(tag, index) in material.tags"
                  :key="index"
                  size="small"
                  style="margin-right: 8px"
                >
                  {{ tag }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item v-if="material.description" label="描述" :span="2">
                {{ material.description }}
              </el-descriptions-item>
              <el-descriptions-item
                v-if="material.visibleDepartmentNames && material.visibleDepartmentNames.length"
                label="可见部门"
                :span="2"
              >
                {{ material.visibleDepartmentNames.join('、') }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>

        <el-card style="margin-top: 20px">
          <template #header>
            <span>素材描述</span>
          </template>
          <div v-if="material?.description" class="description-content">
            {{ material.description }}
          </div>
          <el-empty v-else description="暂无描述" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-tabs v-model="activeTab" type="border-card" @tab-change="handleTabChange">
          <el-tab-pane label="基本信息" name="detail">
            <div class="stats-panel">
              <el-statistic title="下载次数" :value="material?.downloadCount || 0" />
              <el-statistic title="预览次数" :value="material?.viewCount || 0" style="margin-top: 20px" />
              <el-statistic title="收藏次数" :value="material?.favoriteCount || 0" style="margin-top: 20px" />
            </div>
          </el-tab-pane>

          <el-tab-pane label="下载记录" name="downloads">
            <el-scrollbar height="400px">
              <div v-if="downloadRecords.length > 0" class="record-list">
                <div
                  v-for="record in downloadRecords"
                  :key="record.id"
                  class="record-item"
                >
                  <div class="record-info">
                    <el-icon class="record-icon"><User /></el-icon>
                    <div class="record-detail">
                      <div class="record-name">{{ record.downloaderName }}</div>
                      <div class="record-meta">
                        <span>{{ record.downloaderDepartment || '未知部门' }}</span>
                        <span class="divider">|</span>
                        <span>{{ record.downloadType === 'download' ? '下载' : record.downloadType === 'preview' ? '预览' : '打印' }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="record-time">
                    <el-icon><Clock /></el-icon>
                    <span>{{ formatDate(record.downloadAt) }}</span>
                  </div>
                </div>
              </div>
              <el-empty v-else description="暂无下载记录" />
            </el-scrollbar>
          </el-tab-pane>

          <el-tab-pane label="版本历史" name="versions">
            <el-scrollbar height="400px">
              <div v-if="versions.length > 0" class="version-list">
                <div
                  v-for="version in versions"
                  :key="version.id"
                  class="version-item"
                  :class="{ active: version.version === material?.version }"
                >
                  <div class="version-info">
                    <div class="version-number">
                      <el-tag :type="version.version === material?.version ? 'success' : 'info'" size="small">
                        v{{ version.version }}
                      </el-tag>
                      <el-tag v-if="version.version === material?.version" type="success" size="small" style="margin-left: 8px">
                        当前版本
                      </el-tag>
                    </div>
                    <div class="version-meta">
                      <span>{{ formatFileSize(version.fileSize) }}</span>
                      <span class="divider">|</span>
                      <span>{{ formatDate(version.uploadedAt) }}</span>
                    </div>
                  </div>
                  <div class="version-uploader">
                    {{ version.uploaderName }}
                  </div>
                  <div v-if="version.changeLog" class="version-changelog">
                    {{ version.changeLog }}
                  </div>
                  <div class="version-actions">
                    <el-button
                      v-if="version.version !== material?.version"
                      type="primary"
                      size="small"
                      text
                      @click="handleVersionRestore(version)"
                    >
                      恢复此版本
                    </el-button>
                    <el-button
                      type="primary"
                      size="small"
                      text
                      @click="window.open(version.fileUrl, '_blank')"
                    >
                      下载
                    </el-button>
                  </div>
                </div>
              </div>
              <el-empty v-else description="暂无版本历史" />
            </el-scrollbar>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>

    <el-dialog
      v-model="dialogVisible"
      title="素材预览"
      width="80%"
      :close-on-click-modal="false"
    >
      <div class="preview-dialog-content">
        <img v-if="material?.type === 'image'" :src="previewUrl" alt="预览" style="max-width: 100%" />
        <video v-else-if="material?.type === 'video'" :src="previewUrl" controls style="max-width: 100%" />
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.material-detail-container {
  padding: 20px;
}

.header-card {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.main-card {
  margin-bottom: 20px;
}

.material-content {
  min-height: 400px;
}

.material-preview {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 24px;
}

.preview-icon {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.preview-info {
  flex: 1;
}

.material-title {
  margin: 0 0 12px 0;
  font-size: 20px;
  color: #303133;
}

.material-tags {
  display: flex;
  align-items: center;
}

.description-content {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}

.stats-panel {
  padding: 20px 0;
}

.record-list,
.version-list {
  padding: 12px 0;
}

.record-item,
.version-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.record-item:last-child,
.version-item:last-child {
  border-bottom: none;
}

.version-item.active {
  background: #f0f9eb;
  border-radius: 4px;
}

.record-info,
.version-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.record-icon {
  font-size: 24px;
  color: #409eff;
}

.record-detail,
.version-detail {
  flex: 1;
}

.record-name,
.version-number {
  font-weight: 500;
  color: #303133;
}

.record-meta,
.version-meta {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.version-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.version-uploader {
  font-size: 13px;
  color: #606266;
}

.version-changelog {
  font-size: 13px;
  color: #909399;
  background: #f5f7fa;
  padding: 8px;
  border-radius: 4px;
}

.version-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.record-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
  justify-content: flex-end;
}

.divider {
  margin: 0 4px;
  color: #dcdfe6;
}

.preview-dialog-content {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
