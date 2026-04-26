<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getExceptionDetail,
  handleException,
  getExceptionHandlingHistory,
  type ExceptionRecord,
  type ExceptionHandlingRecord
} from '@/api/admin/exception-management'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const exception = ref<ExceptionRecord | null>(null)
const handlingHistory = ref<ExceptionHandlingRecord[]>([])
const comment = ref('')
const processing = ref(false)

const exceptionId = computed(() => {
  return Number(route.params.id)
})

// 异常类型映射
const exceptionTypeMap: Record<string, any> = {
  system: { label: '系统异常', type: 'danger', icon: 'fa fa-exclamation-triangle' },
  business: { label: '业务异常', type: 'warning', icon: 'fa fa-briefcase' },
  data: { label: '数据异常', type: 'info', icon: 'fa fa-database' },
  security: { label: '安全异常', type: 'danger', icon: 'fa fa-shield' },
  performance: { label: '性能异常', type: 'warning', icon: 'fa fa-tachometer' },
  other: { label: '其他异常', type: 'info', icon: 'fa fa-question-circle' }
}

// 异常级别映射
const exceptionLevelMap: Record<string, any> = {
  critical: { label: '严重', type: 'danger' },
  major: { label: '主要', type: 'warning' },
  minor: { label: '次要', type: 'info' },
  warning: { label: '警告', type: 'warning' },
  info: { label: '提示', type: 'info' }
}

// 异常状态映射
const exceptionStatusMap: Record<string, any> = {
  pending: { label: '待处理', type: 'warning' },
  processing: { label: '处理中', type: 'primary' },
  resolved: { label: '已解决', type: 'success' },
  ignored: { label: '已忽略', type: 'info' },
  escalated: { label: '已升级', type: 'danger' }
}

// 获取异常详情
const fetchExceptionDetail = async () => {
  loading.value = true
  try {
    exception.value = await getExceptionDetail(exceptionId.value)
  } catch (error) {
    ElMessage.error('获取异常详情失败')
    console.error('Error fetching exception detail:', error)
  } finally {
    loading.value = false
  }
}

// 获取处理历史
const fetchHandlingHistory = async () => {
  try {
    handlingHistory.value = await getExceptionHandlingHistory(exceptionId.value)
  } catch (error) {
    console.error('Error fetching handling history:', error)
  }
}

// 处理异常
const handleProcess = async () => {
  if (!comment.value.trim()) {
    ElMessage.warning('请输入处理说明')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'process',
      comment: comment.value
    })
    ElMessage.success('处理成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    ElMessage.error('处理失败')
  } finally {
    processing.value = false
  }
}

// 解决异常
const handleResolve = async () => {
  if (!comment.value.trim()) {
    ElMessage.warning('请输入解决方案')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'resolve',
      comment: comment.value
    })
    ElMessage.success('解决成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    ElMessage.error('解决失败')
  } finally {
    processing.value = false
  }
}

// 忽略异常
const handleIgnore = async () => {
  if (!comment.value.trim()) {
    ElMessage.warning('请输入忽略原因')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'ignore',
      comment: comment.value
    })
    ElMessage.success('忽略成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    ElMessage.error('忽略失败')
  } finally {
    processing.value = false
  }
}

// 返回列表
const handleBack = () => {
  router.push('/admin/exceptions')
}

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 获取操作类型标签
const getActionTagType = (action: string) => {
  const actionMap: Record<string, string> = {
    assign: 'primary',
    process: 'success',
    resolve: 'success',
    ignore: 'info',
    escalate: 'danger',
    comment: 'warning'
  }
  return actionMap[action] || 'info'
}

onMounted(() => {
  fetchExceptionDetail()
  fetchHandlingHistory()
})
</script>

<template>
  <div class="exception-detail-page">
    <el-page-header @back="handleBack">
      <template #content>
        <div class="header-content">
          <span class="header-title">异常详情</span>
          <el-tag v-if="exception" :type="exceptionStatusMap[exception.status]?.type" size="large">
            {{ exceptionStatusMap[exception.status]?.label }}
          </el-tag>
        </div>
      </template>
    </el-page-header>

    <div v-loading="loading" class="content-wrapper">
      <div v-if="exception" class="detail-grid">
        <!-- 基本信息 -->
        <el-card shadow="hover" class="info-card">
          <template #header>
            <div class="card-header">
              <i class="fa fa-info-circle"></i>
              <span class="card-title">基本信息</span>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="异常 ID">{{ exception.id }}</el-descriptions-item>
            <el-descriptions-item label="异常标题">{{ exception.title }}</el-descriptions-item>
            <el-descriptions-item label="异常类型">
              <el-tag :type="exceptionTypeMap[exception.type]?.type">
                <i :class="exceptionTypeMap[exception.type]?.icon"></i>
                {{ exceptionTypeMap[exception.type]?.label }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="异常级别">
              <el-tag :type="exceptionLevelMap[exception.level]?.type" size="small">
                {{ exceptionLevelMap[exception.level]?.label }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="异常状态">
              <el-tag :type="exceptionStatusMap[exception.status]?.type">
                {{ exceptionStatusMap[exception.status]?.label }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="所属模块">{{ exception.module }}</el-descriptions-item>
            <el-descriptions-item label="错误码">{{ exception.errorCode || '-' }}</el-descriptions-item>
            <el-descriptions-item label="Request ID">{{ exception.requestId || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 异常描述 -->
        <el-card shadow="hover" class="description-card">
          <template #header>
            <div class="card-header">
              <i class="fa fa-file-text"></i>
              <span class="card-title">异常描述</span>
            </div>
          </template>

          <div class="description-content">
            <p>{{ exception.description }}</p>
          </div>
        </el-card>

        <!-- 堆栈跟踪 -->
        <el-card v-if="exception.stackTrace" shadow="hover" class="stack-card">
          <template #header>
            <div class="card-header">
              <i class="fa fa-code"></i>
              <span class="card-title">堆栈跟踪</span>
            </div>
          </template>

          <pre class="stack-trace">{{ exception.stackTrace }}</pre>
        </el-card>

        <!-- 关联信息 -->
        <el-card shadow="hover" class="relation-card">
          <template #header>
            <div class="card-header">
              <i class="fa fa-link"></i>
              <span class="card-title">关联信息</span>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户">
              {{ exception.userName || exception.userId ? `${exception.userName || '未知用户'} (${exception.userId})` : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="商家">
              {{ exception.merchantName || exception.merchantId ? `${exception.merchantName || '未知商家'} (${exception.merchantId})` : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="订单">
              {{ exception.orderNo || exception.orderId ? `${exception.orderNo || '未知订单'} (${exception.orderId})` : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="IP 地址">{{ exception.ipAddress || '-' }}</el-descriptions-item>
            <el-descriptions-item label="发生时间">{{ formatDate(exception.occurredAt) }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(exception.createdAt) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 处理信息 -->
        <el-card shadow="hover" class="handling-card">
          <template #header>
            <div class="card-header">
              <i class="fa fa-wrench"></i>
              <span class="card-title">处理信息</span>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="当前处理人">
              {{ exception.assignedToName || exception.assignedTo ? `${exception.assignedToName || '未分配'} (${exception.assignedTo})` : '未分配' }}
            </el-descriptions-item>
            <el-descriptions-item label="分配时间">
              {{ exception.assignedAt ? formatDate(exception.assignedAt) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="解决人">
              {{ exception.resolvedByName || exception.resolvedBy ? `${exception.resolvedByName || '未知'} (${exception.resolvedBy})` : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="解决时间">
              {{ exception.resolvedAt ? formatDate(exception.resolvedAt) : '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 元数据 -->
        <el-card v-if="exception.metadata" shadow="hover" class="metadata-card">
          <template #header>
            <div class="card-header">
              <i class="fa fa-database"></i>
              <span class="card-title">元数据</span>
            </div>
          </template>

          <pre class="metadata-content">{{ JSON.stringify(JSON.parse(exception.metadata), null, 2) }}</pre>
        </el-card>
      </div>

      <!-- 处理操作 -->
      <el-card v-if="exception && exception.status !== 'resolved'" shadow="hover" class="action-card">
        <template #header>
          <div class="card-header">
            <i class="fa fa-edit"></i>
            <span class="card-title">处理操作</span>
          </div>
        </template>

        <div class="action-form">
          <el-input
            v-model="comment"
            type="textarea"
            :rows="4"
            placeholder="请输入处理说明、解决方案或忽略原因..."
            maxlength="2000"
            show-word-limit
          />
          <div class="action-buttons">
            <el-button
              v-if="exception.status !== 'processing'"
              type="primary"
              :loading="processing"
              @click="handleProcess"
            >
              <i class="fa fa-bolt"></i>
              开始处理
            </el-button>
            <el-button
              v-if="exception.status !== 'resolved'"
              type="success"
              :loading="processing"
              @click="handleResolve"
            >
              <i class="fa fa-check-circle"></i>
              确认解决
            </el-button>
            <el-button
              v-if="exception.status !== 'ignored' && exception.status !== 'resolved'"
              type="info"
              :loading="processing"
              @click="handleIgnore"
            >
              <i class="fa fa-times-circle"></i>
              忽略异常
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- 处理历史 -->
      <el-card shadow="hover" class="history-card">
        <template #header>
          <div class="card-header">
            <i class="fa fa-history"></i>
            <span class="card-title">处理历史</span>
          </div>
        </template>

        <el-timeline v-if="handlingHistory.length > 0">
          <el-timeline-item
            v-for="record in handlingHistory"
            :key="record.id"
            :type="getActionTagType(record.action)"
            :timestamp="formatDate(record.handledAt)"
            placement="top"
          >
            <el-card>
              <div class="timeline-item-header">
                <span class="handler-name">{{ record.handlerName }}</span>
                <el-tag :type="getActionTagType(record.action)" size="small">
                  {{ record.action }}
                </el-tag>
              </div>
              <p v-if="record.comment" class="timeline-item-comment">{{ record.comment }}</p>
              <div v-if="record.attachments && record.attachments.length > 0" class="timeline-item-attachments">
                <el-tag
                  v-for="(attachment, index) in record.attachments"
                  :key="index"
                  size="small"
                  class="attachment-tag"
                >
                  <i class="fa fa-paperclip"></i>
                  {{ attachment }}
                </el-tag>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>

        <el-empty v-else description="暂无处理记录" />
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.exception-detail-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-title {
  font-size: 18px;
  font-weight: bold;
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

@media (max-width: 1200px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

.info-card,
.description-card,
.stack-card,
.relation-card,
.handling-card,
.metadata-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header i {
  color: var(--el-color-primary);
}

.card-title {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.description-content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  line-height: 1.6;
}

.stack-trace {
  background: #282c34;
  color: #abb2bf;
  padding: 16px;
  border-radius: 4px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
  line-height: 1.5;
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}

.metadata-content {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
  line-height: 1.5;
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}

.action-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.history-card {
  border-radius: 8px;
  overflow: hidden;
}

.timeline-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.handler-name {
  font-weight: bold;
  color: #333333;
}

.timeline-item-comment {
  color: #666666;
  margin: 8px 0;
  line-height: 1.5;
}

.timeline-item-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.attachment-tag {
  cursor: pointer;
}
</style>
