<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ElCard, ElDescriptions, ElDescriptionsItem, ElButton, ElSpace, ElTag,
  ElMessage, ElForm, ElFormItem, ElInput, ElTimeline, ElTimelineItem,
  ElAvatar, ElDivider, ElRate, Breadcrumb, BreadcrumbItem
} from 'element-plus'
import { ArrowLeft, Edit, Check } from '@element-plus/icons-vue'
import {
  getServiceRequestDetail, updateServiceRequest, type ServiceRequest
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'

const router = useRouter()
const route = useRoute()

const requestId = ref<number>(Number(route.params.id))
const requestDetail = ref<ServiceRequest | null>(null)
const responseFormVisible = ref(false)
const responseContent = ref('')

const typeMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' | 'info' }> = {
  complaint: { text: '投诉', type: 'danger' },
  suggestion: { text: '建议', type: 'primary' },
  consultation: { text: '咨询', type: 'info' },
  after_sales: { text: '售后', type: 'warning' }
}

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  pending: { text: '待处理', type: 'warning' },
  processing: { text: '处理中', type: 'primary' },
  resolved: { text: '已解决', type: 'success' },
  closed: { text: '已关闭', type: 'info' }
}

const priorityMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: 'primary' },
  high: { text: '高', type: 'warning' },
  urgent: { text: '紧急', type: 'danger' }
}

const { loading, error, execute } = useAsync(() => getServiceRequestDetail(requestId.value))

const fetchRequestDetail = async () => {
  const result = await execute()
  if (result) {
    requestDetail.value = result
  }

  if (error.value) {
    ElMessage.error('获取请求详情失败')
  }
}

const handleBack = () => {
  router.back()
}

const handleUpdateStatus = async (status: ServiceRequest['status']) => {
  if (!requestDetail.value) return

  try {
    await updateServiceRequest(requestDetail.value.id, { status })
    ElMessage.success('更新成功')
    fetchRequestDetail()
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

const handleSubmitResponse = async () => {
  if (!requestDetail.value || !responseContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  try {
    await updateServiceRequest(requestDetail.value.id, {
      response: responseContent.value,
      responseTime: new Date().toISOString()
    })
    ElMessage.success('回复成功')
    responseFormVisible.value = false
    responseContent.value = ''
    fetchRequestDetail()
  } catch (error) {
    ElMessage.error('回复失败')
  }
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchRequestDetail()
})
</script>

<template>
  <div class="request-detail-page">
    <el-card shadow="hover" class="header-card">
      <template #header>
        <div class="card-header">
          <el-space>
            <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
            <span class="page-title">服务请求详情</span>
          </el-space>
          <el-space v-if="requestDetail">
            <el-button
              v-if="requestDetail.status === 'pending'"
              type="warning"
              :icon="Edit"
              @click="handleUpdateStatus('processing')"
            >
              开始处理
            </el-button>
            <el-button
              v-if="requestDetail.status === 'processing'"
              type="success"
              :icon="Check"
              @click="handleUpdateStatus('resolved')"
            >
              标记为已解决
            </el-button>
            <el-button
              v-if="requestDetail.status !== 'closed'"
              type="info"
              @click="handleUpdateStatus('closed')"
            >
              关闭请求
            </el-button>
          </el-space>
        </div>
      </template>
    </el-card>

    <el-row v-if="requestDetail" :gutter="16" class="main-content">
      <el-col :span="16">
        <el-card shadow="hover" class="info-card" v-loading="loading">
          <template #header>
            <span class="card-title">请求信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="请求编号">{{ requestDetail.id }}</el-descriptions-item>
            <el-descriptions-item label="请求类型">
              <el-tag :type="typeMap[requestDetail.type]?.type">
                {{ typeMap[requestDetail.type]?.text }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="优先级">
              <el-tag :type="priorityMap[requestDetail.priority]?.type" size="small">
                {{ priorityMap[requestDetail.priority]?.text }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="statusMap[requestDetail.status]?.type">
                {{ statusMap[requestDetail.status]?.text }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="标题" :span="2">{{ requestDetail.title }}</el-descriptions-item>
            <el-descriptions-item label="内容" :span="2">
              <div class="content-text">{{ requestDetail.content }}</div>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(requestDetail.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(requestDetail.updateTime) }}</el-descriptions-item>
            <el-descriptions-item label="处理人">{{ requestDetail.handlerName || '未分配' }}</el-descriptions-item>
            <el-descriptions-item label="回复时间" v-if="requestDetail.responseTime">
              {{ formatDateTime(requestDetail.responseTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="回复内容" :span="2" v-if="requestDetail.response">
              <div class="content-text">{{ requestDetail.response }}</div>
            </el-descriptions-item>
            <el-descriptions-item label="满意度评分" v-if="requestDetail.satisfaction">
              <el-rate v-model="requestDetail.satisfaction" disabled />
            </el-descriptions-item>
            <el-descriptions-item label="满意度评价" :span="2" v-if="requestDetail.satisfactionComment">
              {{ requestDetail.satisfactionComment }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card shadow="hover" class="response-card" v-if="!responseFormVisible && requestDetail?.status !== 'closed'">
          <template #header>
            <span class="card-title">回复请求</span>
          </template>
          <el-form>
            <el-form-item>
              <el-input
                v-model="responseContent"
                type="textarea"
                :rows="4"
                placeholder="请输入回复内容"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmitResponse">提交回复</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="customer-card">
          <template #header>
            <span class="card-title">客户信息</span>
          </template>
          <div class="customer-info" v-if="requestDetail?.customerName">
            <el-avatar :size="60" :icon="undefined">
              {{ requestDetail.customerName.charAt(0) }}
            </el-avatar>
            <div class="customer-name">{{ requestDetail.customerName }}</div>
          </div>
        </el-card>

        <el-card shadow="hover" class="timeline-card">
          <template #header>
            <span class="card-title">处理记录</span>
          </template>
          <el-timeline>
            <el-timeline-item
              timestamp="创建"
              placement="top"
              color="#409EFF"
            >
              <div class="timeline-item">
                <div>请求创建</div>
                <div class="timeline-time">{{ formatDateTime(requestDetail?.createTime || '') }}</div>
              </div>
            </el-timeline-item>
            <el-timeline-item
              v-if="requestDetail?.handlerName"
              timestamp="分配"
              placement="top"
              color="#E6A23C"
            >
              <div class="timeline-item">
                <div>分配给 {{ requestDetail.handlerName }}</div>
                <div class="timeline-time">{{ formatDateTime(requestDetail.updateTime) }}</div>
              </div>
            </el-timeline-item>
            <el-timeline-item
              v-if="requestDetail?.responseTime"
              timestamp="回复"
              placement="top"
              color="#67C23A"
            >
              <div class="timeline-item">
                <div>已回复</div>
                <div class="timeline-time">{{ formatDateTime(requestDetail.responseTime) }}</div>
              </div>
            </el-timeline-item>
            <el-timeline-item
              v-if="requestDetail?.satisfaction"
              timestamp="评价"
              placement="top"
              color="#F56C6C"
            >
              <div class="timeline-item">
                <div>客户评分：{{ requestDetail.satisfaction }}星</div>
                <div class="timeline-time" v-if="requestDetail.satisfactionComment">
                  {{ requestDetail.satisfactionComment }}
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.request-detail-page {
  padding: 20px;
}

.header-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.main-content {
  margin-top: 16px;
}

.info-card,
.response-card,
.customer-card,
.timeline-card {
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: bold;
}

.content-text {
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.customer-info {
  text-align: center;
  padding: 20px;
}

.customer-name {
  margin-top: 12px;
  font-size: 16px;
  font-weight: bold;
}

.timeline-item {
  font-size: 14px;
}

.timeline-time {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}
</style>
