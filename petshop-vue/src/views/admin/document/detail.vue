<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getDocumentDetail,
  getReadStats,
  getReadRecords,
  readDocument,
  type Document,
  type DocumentReadRecord
} from '@/api/admin/oa'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Download, User, Read } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const document = ref<Document | null>(null)
const readStats = ref<any>(null)
const readRecords = ref<DocumentReadRecord[]>([])
const activeTab = ref('info')

const typeMap: Record<string, { label: string; type: string }> = {
  notice: { label: '通知', type: 'primary' },
  announcement: { label: '公告', type: 'success' },
  policy: { label: '制度', type: 'warning' },
  report: { label: '报告', type: 'info' },
  circular: { label: '通报', type: '' },
  decision: { label: '决定', type: 'danger' },
  other: { label: '其他', type: 'info' }
}

const statusMap: Record<string, { label: string; type: string }> = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待发布', type: 'warning' },
  published: { label: '已发布', type: 'success' },
  archived: { label: '已归档', type: '' },
  withdrawn: { label: '已撤回', type: 'danger' }
}

const secretLevelMap: Record<string, { label: string; type: string }> = {
  public: { label: '公开', type: '' },
  internal: { label: '内部', type: 'info' },
  confidential: { label: '机密', type: 'warning' },
  secret: { label: '秘密', type: 'danger' },
  top_secret: { label: '绝密', type: 'danger' }
}

const priorityMap: Record<string, { label: string; type: string }> = {
  normal: { label: '普通', type: '' },
  urgent: { label: '紧急', type: 'warning' },
  very_urgent: { label: '特急', type: 'danger' }
}

const loadDocument = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getDocumentDetail(parseInt(id))
    document.value = data
    
    await readDocument(parseInt(id))
    
    loadStats(parseInt(id))
    loadReadRecords(parseInt(id))
  } catch (error) {
    ElMessage.error('加载公文详情失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async (id: number) => {
  try {
    readStats.value = await getReadStats(id)
  } catch (error) {
    console.error('加载统计数据失败', error)
  }
}

const loadReadRecords = async (id: number) => {
  try {
    const response = await getReadRecords(id, { page: 1, pageSize: 100 })
    readRecords.value = response.data
  } catch (error) {
    console.error('加载阅读记录失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  if (document.value) {
    router.push({ path: '/admin/document/create', query: { id: document.value.id } })
  }
}

const handleDownload = () => {
  ElMessage.info('下载功能开发中')
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

onMounted(() => {
  loadDocument()
})
</script>

<template>
  <div class="document-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/document' }">公文管理</el-breadcrumb-item>
      <el-breadcrumb-item>公文详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="detail-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button type="primary" @click="handleBack">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
          <div class="header-actions">
            <el-button
              v-if="document?.status === 'draft'"
              type="primary"
              @click="handleEdit"
            >
              编辑
            </el-button>
            <el-button type="success" @click="handleDownload">
              <el-icon><Download /></el-icon> 下载
            </el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab" v-if="document">
        <el-tab-pane label="公文信息" name="info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="公文标题" :span="2">{{ document.title }}</el-descriptions-item>
            <el-descriptions-item label="公文 ID">{{ document.id }}</el-descriptions-item>
            <el-descriptions-item label="公文类型">
              <el-tag :type="typeMap[document.type]?.type || 'info'" size="small">
                {{ typeMap[document.type]?.label || document.type }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="statusMap[document.status]?.type || 'info'" size="small">
                {{ statusMap[document.status]?.label || document.status }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="密级">
              <el-tag :type="secretLevelMap[document.secretLevel]?.type || 'info'" size="small">
                {{ secretLevelMap[document.secretLevel]?.label || document.secretLevel }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="紧急程度">
              <el-tag :type="priorityMap[document.priority]?.type || 'info'" size="small">
                {{ priorityMap[document.priority]?.label || document.priority }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="发布部门">{{ document.publisherDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="发布人">{{ document.publisherName }}</el-descriptions-item>
            <el-descriptions-item label="发布时间">{{ document.publishedAt || '-' }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ document.createdAt }}</el-descriptions-item>
            <el-descriptions-item label="阅读人数">{{ document.readCount }}</el-descriptions-item>
            <el-descriptions-item label="归档时间">{{ document.archivedAt || '-' }}</el-descriptions-item>
            <el-descriptions-item label="阅读范围" :span="2">
              {{ document.readScopeNames?.join('、') || '全员可见' }}
            </el-descriptions-item>
            <el-descriptions-item label="标签" :span="2">
              <el-tag
                v-for="tag in document.tags"
                :key="tag"
                size="small"
                style="margin-right: 8px"
              >
                {{ tag }}
              </el-tag>
              <span v-if="!document.tags || document.tags.length === 0">无</span>
            </el-descriptions-item>
          </el-descriptions>

          <el-divider>公文内容</el-divider>
          <div class="document-content">
            <pre>{{ document.content }}</pre>
          </div>

          <el-divider v-if="document.attachments && document.attachments.length > 0">附件</el-divider>
          <div class="attachments" v-if="document.attachments && document.attachments.length > 0">
            <el-card
              v-for="(attachment, index) in document.attachments"
              :key="attachment.id"
              class="attachment-item"
              shadow="hover"
            >
              <div class="attachment-info">
                <el-icon size="24"><Download /></el-icon>
                <div class="attachment-detail">
                  <div class="attachment-name">{{ attachment.name }}</div>
                  <div class="attachment-meta">
                    {{ formatFileSize(attachment.size) }} · {{ attachment.type }}
                  </div>
                </div>
                <el-button type="primary" size="small">下载</el-button>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="阅读统计" name="stats">
          <el-row :gutter="20" v-if="readStats">
            <el-col :span="8">
              <el-statistic title="总阅读人数" :value="readStats.totalReads">
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-statistic>
            </el-col>
            <el-col :span="8">
              <el-statistic title="阅读率" :value="readStats.readRate" :precision="2" suffix="%">
                <template #prefix>
                  <el-icon><Read /></el-icon>
                </template>
              </el-statistic>
            </el-col>
          </el-row>

          <el-divider>部门阅读统计</el-divider>
          <el-table
            :data="readStats?.departmentReads || []"
            stripe
            style="width: 100%"
          >
            <el-table-column prop="departmentName" label="部门" min-width="150" />
            <el-table-column prop="totalMembers" label="总人数" width="100" />
            <el-table-column prop="readMembers" label="已读人数" width="100" />
            <el-table-column label="阅读率" width="120">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.readRate"
                  :color="row.readRate >= 80 ? '#67c23a' : row.readRate >= 50 ? '#e6a23c' : '#f56c6c'"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="阅读记录" name="records">
          <el-table
            :data="readRecords"
            stripe
            style="width: 100%"
          >
            <el-table-column prop="readerName" label="阅读人" width="120" />
            <el-table-column prop="readerDepartment" label="部门" width="120" />
            <el-table-column prop="readAt" label="阅读时间" width="180" />
            <el-table-column label="阅读时长" width="120">
              <template #default="{ row }">
                {{ row.readDuration ? row.readDuration + '秒' : '-' }}
              </template>
            </el-table-column>
          </el-table>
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
  gap: 10px;
}

.document-content {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin: 20px 0;
}

.document-content pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
  margin: 0;
}

.attachments {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.attachment-item {
  margin-bottom: 10px;
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.attachment-detail {
  flex: 1;
}

.attachment-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.attachment-meta {
  font-size: 12px;
  color: #909399;
}
</style>
