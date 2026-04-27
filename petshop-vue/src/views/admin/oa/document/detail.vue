<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Document,
  User,
  OfficeBuilding,
  Clock,
  View,
  Download,
  Print,
  Edit,
  RefreshLeft
} from '@element-plus/icons-vue'
import { getDocumentDetail, getReadRecords, withdrawDocument } from '@/api/admin/oa/document'

interface DocumentDetail {
  id: number
  title: string
  docNumber: string
  type: 'notice' | 'announcement' | 'regulation' | 'plan'
  status: 'draft' | 'published' | 'archived'
  department: string
  author: string
  content: string
  publishDate: string
  readCount: number
  unreadCount: number
  attachments?: Array<{
    id: number
    name: string
    url: string
    size: number
    uploadTime: string
  }>
  createdAt: string
  updatedAt: string
}

interface ReadRecord {
  id: number
  userId: number
  userName: string
  department: string
  readTime: string
  readDuration: number
  status: 'read' | 'unread'
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const documentData = ref<DocumentDetail | null>(null)
const readRecords = ref<ReadRecord[]>([])
const activeTab = ref('detail')
const readRecordsLoading = ref(false)
const readRecordsPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const docTypes = [
  { label: '通知', value: 'notice' },
  { label: '公告', value: 'announcement' },
  { label: '制度', value: 'regulation' },
  { label: '计划', value: 'plan' }
]

const statusOptions = [
  { label: '草稿', value: 'draft', type: 'info' },
  { label: '已发布', value: 'published', type: 'success' },
  { label: '已归档', value: 'archived', type: 'gray' }
]

const departments = [
  { label: '总经办', value: 'general_manager' },
  { label: '人力资源部', value: 'hr' },
  { label: '财务部', value: 'finance' },
  { label: '行政部', value: 'admin' },
  { label: '市场部', value: 'marketing' },
  { label: '技术部', value: 'tech' },
  { label: '运营部', value: 'operation' }
]

const documentId = computed(() => {
  return Number(route.params.id)
})

const loadDocument = async () => {
  loading.value = true
  try {
    const res = await getDocumentDetail(documentId.value)
    documentData.value = res.data
  } catch (error) {
    ElMessage.error('加载公文详情失败')
    console.error('Error loading document:', error)
  } finally {
    loading.value = false
  }
}

const loadReadRecords = async () => {
  readRecordsLoading.value = true
  try {
    const res = await getReadRecords(documentId.value, {
      page: readRecordsPagination.value.current,
      pageSize: readRecordsPagination.value.pageSize
    })
    readRecords.value = res.data?.list || []
    readRecordsPagination.value.total = res.data?.total || readRecords.value.length
  } catch (error) {
    console.error('Error loading read records:', error)
  } finally {
    readRecordsLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/oa/document/edit/${documentId.value}`)
}

const handlePrint = () => {
  window.print()
}

const handleDownload = (attachment: any) => {
  window.open(attachment.url, '_blank')
}

const handleWithdraw = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要撤回此公文吗？撤回后将变为草稿状态，已通知的人员将收到撤回通知。',
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await withdrawDocument(documentId.value)
    ElMessage.success('撤回成功')
    loadDocument()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
    }
  }
}

const getStatusTag = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.type || 'info'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getTypeLabel = (type: string) => {
  const option = docTypes.find(opt => opt.value === type)
  return option?.label || type
}

const getDepartmentLabel = (department: string) => {
  const option = departments.find(opt => opt.value === department)
  return option?.label || department
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (minutes > 0) {
    return `${minutes}分${remainingSeconds}秒`
  }
  return `${remainingSeconds}秒`
}

const handleReadRecordsPageChange = (page: number) => {
  readRecordsPagination.value.current = page
  loadReadRecords()
}

const handleReadRecordsPageSizeChange = (size: number) => {
  readRecordsPagination.value.pageSize = size
  readRecordsPagination.value.current = 1
  loadReadRecords()
}

onMounted(async () => {
  await loadDocument()
  if (documentData.value) {
    await loadReadRecords()
  }
})
</script>

<template>
  <div class="document-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa' }">OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/document' }">公文管理</el-breadcrumb-item>
      <el-breadcrumb-item>公文详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="detail-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
          <div class="header-actions">
            <el-button
              v-if="documentData?.status === 'draft' || documentData?.status === 'archived'"
              type="warning"
              :icon="Edit"
              @click="handleEdit"
            >
              编辑
            </el-button>
            <el-button
              v-if="documentData?.status === 'published'"
              type="warning"
              :icon="RefreshLeft"
              @click="handleWithdraw"
            >
              撤回
            </el-button>
            <el-button :icon="Print" @click="handlePrint">打印</el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab" v-if="documentData">
        <el-tab-pane label="公文详情" name="detail">
          <div class="document-content">
            <div class="document-header">
              <h1 class="document-title">{{ documentData.title }}</h1>
              <div class="document-meta">
                <div class="meta-item">
                  <el-icon><Document /></el-icon>
                  <span>发文字号：{{ documentData.docNumber }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><User /></el-icon>
                  <span>作者：{{ documentData.author }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><OfficeBuilding /></el-icon>
                  <span>部门：{{ getDepartmentLabel(documentData.department) }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><Clock /></el-icon>
                  <span>发布日期：{{ formatDate(documentData.publishDate) }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><View /></el-icon>
                  <span>阅读统计：{{ documentData.readCount }}人已读 / {{ documentData.unreadCount }}人未读</span>
                </div>
              </div>
              <div class="document-status">
                <el-tag :type="getStatusTag(documentData.status)" size="large">
                  {{ getStatusText(documentData.status) }}
                </el-tag>
                <el-tag type="info" size="large" style="margin-left: 12px">
                  {{ getTypeLabel(documentData.type) }}
                </el-tag>
              </div>
            </div>

            <el-divider />

            <div class="document-body">
              <div class="content-text" v-html="documentData.content"></div>
            </div>

            <el-divider v-if="documentData.attachments && documentData.attachments.length > 0" />

            <div v-if="documentData.attachments && documentData.attachments.length > 0" class="attachments-section">
              <h3 class="section-title">附件列表</h3>
              <el-table :data="documentData.attachments" stripe>
                <el-table-column prop="name" label="附件名称" min-width="200">
                  <template #default="{ row }">
                    <el-link type="primary" :underline="false" @click="handleDownload(row)">
                      <el-icon><Document /></el-icon>
                      {{ row.name }}
                    </el-link>
                  </template>
                </el-table-column>
                <el-table-column prop="size" label="文件大小" width="120">
                  <template #default="{ row }">
                    {{ formatFileSize(row.size) }}
                  </template>
                </el-table-column>
                <el-table-column prop="uploadTime" label="上传时间" width="180">
                  <template #default="{ row }">
                    {{ formatDate(row.uploadTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="120">
                  <template #default="{ row }">
                    <el-button type="primary" size="small" :icon="Download" @click="handleDownload(row)">
                      下载
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div class="document-footer">
              <div class="footer-item">
                <span class="label">创建时间：</span>
                <span class="value">{{ formatDate(documentData.createdAt) }}</span>
              </div>
              <div class="footer-item">
                <span class="label">更新时间：</span>
                <span class="value">{{ formatDate(documentData.updatedAt) }}</span>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="阅读记录" name="records">
          <div class="read-records-section">
            <el-table
              v-loading="readRecordsLoading"
              :data="readRecords"
              stripe
              style="width: 100%"
            >
              <el-table-column prop="userId" label="用户 ID" width="100" />
              <el-table-column prop="userName" label="用户姓名" width="120" />
              <el-table-column prop="department" label="部门" width="140">
                <template #default="{ row }">
                  {{ getDepartmentLabel(row.department) }}
                </template>
              </el-table-column>
              <el-table-column prop="readTime" label="阅读时间" width="180">
                <template #default="{ row }">
                  {{ formatDate(row.readTime) }}
                </template>
              </el-table-column>
              <el-table-column prop="readDuration" label="阅读时长" width="120">
                <template #default="{ row }">
                  {{ formatDuration(row.readDuration) }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.status === 'read' ? 'success' : 'warning'" size="small">
                    {{ row.status === 'read' ? '已读' : '未读' }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-wrapper">
              <el-pagination
                v-model:current-page="readRecordsPagination.current"
                v-model:page-size="readRecordsPagination.pageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="readRecordsPagination.total"
                layout="total, sizes, prev, pager, next, jumper"
                @current-change="handleReadRecordsPageChange"
                @size-change="handleReadRecordsPageSizeChange"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<style scoped>
.document-detail {
  padding: 0;
}

.detail-card {
  margin-top: 20px;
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

.document-content {
  padding: 20px;
}

.document-header {
  margin-bottom: 24px;
}

.document-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0 0 20px 0;
  text-align: center;
}

.document-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.meta-item .el-icon {
  color: #409eff;
}

.document-status {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
}

.document-body {
  margin: 24px 0;
}

.content-text {
  line-height: 2;
  color: #333;
  font-size: 15px;
  min-height: 200px;
}

.attachments-section {
  margin-top: 24px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin: 0 0 16px 0;
}

.document-footer {
  margin-top: 32px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.footer-item {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 14px;
}

.footer-item .label {
  color: #909399;
}

.footer-item .value {
  color: #606266;
}

.read-records-section {
  padding: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media print {
  .card-header,
  .el-tabs__header,
  .pagination-wrapper,
  .el-button {
    display: none !important;
  }

  .document-content {
    padding: 0;
  }

  .document-title {
    font-size: 20px;
  }
}
</style>
