<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Download, Check } from '@element-plus/icons-vue'
import type { Document, DocumentReadRecord } from '@/api/oa'
import { getDocumentById, markDocumentAsRead, getDocumentReadRecords } from '@/api/oa'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)

// 公文详情
const document = ref<Document | null>(null)

// 阅读记录
const readRecords = ref<DocumentReadRecord[]>([])

// 是否已读
const isRead = ref(false)

// 获取公文详情
const getDocumentDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    document.value = await getDocumentById(Number(id))
    // 标记为已读
    await markDocumentAsRead(Number(id))
    isRead.value = true
  } catch (error) {
    console.error('获取公文详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取阅读记录
const getReadRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    readRecords.value = await getDocumentReadRecords(Number(id))
  } catch (error) {
    console.error('获取阅读记录失败:', error)
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取类型名称
const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    notice: '通知',
    announcement: '公告',
    policy: '政策',
    report: '报告',
    other: '其他'
  }
  return types[type] || type
}

// 获取状态名称
const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

onMounted(() => {
  getDocumentDetail()
  getReadRecords()
})
</script>

<template>
  <div class="document-detail">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>公文详情</h2>
          <el-button v-if="!isRead" type="success" :icon="Check" @click="markDocumentAsRead(Number(document?.id))">
            确认已读
          </el-button>
        </div>
      </template>

      <div v-if="document" class="detail-content">
        <!-- 公文基本信息 -->
        <div class="document-header">
          <h1 class="document-title">{{ document.title }}</h1>
          <div class="document-meta">
            <span class="meta-item">
              <el-tag>{{ getTypeName(document.type) }}</el-tag>
            </span>
            <span class="meta-item">
              <el-tag :type="document.status === 'published' ? 'success' : 'info'">
                {{ getStatusName(document.status) }}
              </el-tag>
            </span>
            <span class="meta-item">发布人：{{ document.publisherName }}</span>
            <span class="meta-item">发布时间：{{ document.publishedAt ? formatDate(document.publishedAt) : '-' }}</span>
            <span class="meta-item">阅读数：{{ document.readCount }}</span>
          </div>
        </div>

        <!-- 公文内容 -->
        <div class="document-body">
          <div class="content-label">公文内容</div>
          <div class="content-text" v-html="document.content"></div>
        </div>

        <!-- 阅读记录 -->
        <div class="section">
          <h3>阅读记录</h3>
          <el-table :data="readRecords" border stripe>
            <el-table-column prop="readerName" label="阅读人" width="150" />
            <el-table-column prop="readAt" label="阅读时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.readAt) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.document-detail {
  padding: 20px;
  max-width: 1000px;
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
  flex: 1;
}

.detail-content {
  margin-top: 20px;
}

.document-header {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 20px;
}

.document-title {
  margin: 0 0 15px 0;
  font-size: 24px;
  color: #303133;
  text-align: center;
}

.document-meta {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
  color: #606266;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.document-body {
  margin-bottom: 30px;
}

.content-label {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 15px;
  padding-left: 10px;
  border-left: 4px solid #409EFF;
}

.content-text {
  padding: 20px;
  background-color: #fafafa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  min-height: 300px;
  line-height: 1.8;
  color: #606266;
}

.section {
  margin-top: 30px;
}

.section h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}
</style>
