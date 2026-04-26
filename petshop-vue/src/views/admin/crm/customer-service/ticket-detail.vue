<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type {
  TicketDetail,
  Conversation,
  TicketLog
} from '@/api/admin/crm/customer-service'
import {
  getTicketById,
  assignTicket,
  processTicket,
  updateTicketStatus,
  closeTicket,
  reopenTicket
} from '@/api/admin/crm/customer-service'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const ticket = ref<TicketDetail | null>(null)
const replyText = ref('')
const assignDialogVisible = ref(false)
const assignForm = reactive({
  agentId: 0,
  note: ''
})

const statusMap: Record<string, { text: string; type: string }> = {
  pending: { text: '待处理', type: 'warning' },
  assigned: { text: '已分配', type: 'info' },
  processing: { text: '处理中', type: 'primary' },
  resolved: { text: '已解决', type: 'success' },
  closed: { text: '已关闭', type: 'info' }
}

const priorityMap: Record<string, { text: string; type: string }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: 'warning' },
  high: { text: '高', type: 'danger' },
  urgent: { text: '紧急', type: 'danger' }
}

const typeMap: Record<string, { text: string; type: string }> = {
  consultation: { text: '咨询', type: '' },
  complaint: { text: '投诉', type: 'danger' },
  suggestion: { text: '建议', type: 'success' },
  refund: { text: '退款', type: 'warning' },
  other: { text: '其他', type: 'info' }
}

const fetchTicket = async () => {
  const ticketId = Number(route.params.id)
  if (!ticketId) {
    ElMessage.error('工单 ID 无效')
    return
  }

  loading.value = true
  try {
    const response = await getTicketById(ticketId)
    ticket.value = response.data
  } catch (error) {
    ElMessage.error('获取工单详情失败')
    console.error('Error fetching ticket:', error)
  } finally {
    loading.value = false
  }
}

const handleAssign = () => {
  assignForm.agentId = 0
  assignForm.note = ''
  assignDialogVisible.value = true
}

const handleSubmitAssign = async () => {
  if (!assignForm.agentId) {
    ElMessage.warning('请选择客服人员')
    return
  }

  if (!ticket.value) return

  try {
    await assignTicket(ticket.value.id, assignForm)
    ElMessage.success('工单分配成功')
    assignDialogVisible.value = false
    fetchTicket()
  } catch (error) {
    ElMessage.error('工单分配失败')
    console.error('Error assigning ticket:', error)
  }
}

const handleReply = async () => {
  if (!replyText.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  if (!ticket.value) return

  try {
    await processTicket(ticket.value.id, { message: replyText.value })
    ElMessage.success('回复成功')
    replyText.value = ''
    fetchTicket()
  } catch (error) {
    ElMessage.error('回复失败')
    console.error('Error replying to ticket:', error)
  }
}

const handleStatusChange = async (status: string) => {
  if (!ticket.value) return

  const statusText = statusMap[status]?.text || status
  try {
    await ElMessageBox.confirm(`确定要将工单状态改为${statusText}吗？`, '提示', {
      type: 'warning'
    })

    await updateTicketStatus(ticket.value.id, { status, note: '手动变更状态' })
    ElMessage.success('状态更新成功')
    fetchTicket()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
      console.error('Error updating status:', error)
    }
  }
}

const handleClose = async () => {
  if (!ticket.value) return

  try {
    await ElMessageBox.confirm('确定要关闭此工单吗？关闭后用户将无法继续回复。', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })

    await closeTicket(ticket.value.id, '管理员关闭工单')
    ElMessage.success('工单已关闭')
    fetchTicket()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('关闭工单失败')
      console.error('Error closing ticket:', error)
    }
  }
}

const handleReopen = async () => {
  if (!ticket.value) return

  try {
    await ElMessageBox.confirm('确定要重新打开此工单吗？', '提示', {
      type: 'warning'
    })

    await reopenTicket(ticket.value.id, '重新打开工单')
    ElMessage.success('工单已重新打开')
    fetchTicket()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('重新打开工单失败')
      console.error('Error reopening ticket:', error)
    }
  }
}

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getSenderTypeClass = (senderType: string) => {
  switch (senderType) {
    case 'user':
      return 'message-user'
    case 'agent':
      return 'message-agent'
    case 'system':
      return 'message-system'
    default:
      return ''
  }
}

const getSenderTypeName = (senderType: string) => {
  switch (senderType) {
    case 'user':
      return '用户'
    case 'agent':
      return '客服'
    case 'system':
      return '系统'
    default:
      return ''
  }
}

const getActionName = (action: string) => {
  const actionMap: Record<string, string> = {
    create: '创建',
    assign: '分配',
    status_change: '状态变更',
    priority_change: '优先级变更',
    close: '关闭',
    reopen: '重新打开'
  }
  return actionMap[action] || action
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchTicket()
})
</script>

<template>
  <div class="ticket-detail" v-loading="loading">
    <div class="header-section">
      <el-page-header @back="goBack">
        <template #content>
          <div class="header-content">
            <span class="header-title">工单详情</span>
            <el-tag size="large" :type="statusMap[ticket?.status || '']?.type">
              {{ statusMap[ticket?.status || '']?.text }}
            </el-tag>
          </div>
        </template>
        <template #extra>
          <div class="header-actions">
            <el-button
              v-if="ticket?.status === 'pending'"
              type="success"
              @click="handleAssign"
            >
              <i class="fas fa-user-plus"></i>
              分配工单
            </el-button>
            <el-dropdown
              v-if="['assigned', 'processing'].includes(ticket?.status || '')"
              trigger="click"
            >
              <el-button type="primary">
                更多操作<i class="fas fa-caret-down"></i>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    command="processing"
                    @click="handleStatusChange('processing')"
                    :disabled="ticket?.status !== 'assigned'"
                  >
                    开始处理
                  </el-dropdown-item>
                  <el-dropdown-item
                    command="resolved"
                    @click="handleStatusChange('resolved')"
                    :disabled="ticket?.status !== 'processing'"
                  >
                    标记解决
                  </el-dropdown-item>
                  <el-dropdown-item
                    command="closed"
                    @click="handleClose"
                    :disabled="!['resolved', 'processing'].includes(ticket?.status || '')"
                  >
                    关闭工单
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button
              v-if="['closed', 'resolved'].includes(ticket?.status || '')"
              type="warning"
              @click="handleReopen"
            >
              <i class="fas fa-redo"></i>
              重新打开
            </el-button>
          </div>
        </template>
      </el-page-header>
    </div>

    <div class="content-section" v-if="ticket">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card shadow="hover" class="info-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">工单基本信息</span>
              </div>
            </template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="工单号">{{ ticket.ticketNo }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">
                {{ formatTime(ticket.createdAt) }}
              </el-descriptions-item>
              <el-descriptions-item label="工单类型">
                <el-tag :type="typeMap[ticket.type]?.type">
                  {{ typeMap[ticket.type]?.text }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="优先级">
                <el-tag :type="priorityMap[ticket.priority]?.type">
                  {{ priorityMap[ticket.priority]?.text }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="statusMap[ticket.status]?.type">
                  {{ statusMap[ticket.status]?.text }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="当前客服">
                {{ ticket.agentName || '未分配' }}
              </el-descriptions-item>
              <el-descriptions-item label="部门" :span="2">
                {{ ticket.departmentName || '未分配' }}
              </el-descriptions-item>
              <el-descriptions-item label="主题" :span="2">
                {{ ticket.subject }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card shadow="hover" class="conversation-card" style="margin-top: 20px">
            <template #header>
              <div class="card-header">
                <span class="card-title">沟通记录</span>
              </div>
            </template>
            <div class="conversation-list">
              <div
                v-for="conversation in ticket.conversation"
                :key="conversation.id"
                :class="['conversation-item', getSenderTypeClass(conversation.senderType)]"
              >
                <div class="conversation-avatar">
                  <i v-if="conversation.senderType === 'user'" class="fas fa-user"></i>
                  <i v-else-if="conversation.senderType === 'agent'" class="fas fa-headset"></i>
                  <i v-else class="fas fa-robot"></i>
                </div>
                <div class="conversation-content">
                  <div class="conversation-header">
                    <span class="conversation-sender">
                      {{ getSenderTypeName(conversation.senderType) }}
                      {{ conversation.senderName ? `- ${conversation.senderName}` : '' }}
                    </span>
                    <span class="conversation-time">{{ formatTime(conversation.createdAt) }}</span>
                  </div>
                  <div class="conversation-message">
                    {{ conversation.message }}
                  </div>
                </div>
              </div>
            </div>

            <div class="reply-section" v-if="ticket.status !== 'closed'">
              <el-input
                v-model="replyText"
                type="textarea"
                :rows="4"
                placeholder="输入回复内容..."
              />
              <div class="reply-actions">
                <el-button type="primary" @click="handleReply">
                  <i class="fas fa-paper-plane"></i>
                  发送回复
                </el-button>
              </div>
            </div>
          </el-card>

          <el-card shadow="hover" class="timeline-card" style="margin-top: 20px">
            <template #header>
              <div class="card-header">
                <span class="card-title">处理记录</span>
              </div>
            </template>
            <el-timeline>
              <el-timeline-item
                v-for="log in ticket.logs"
                :key="log.id"
                :timestamp="formatTime(log.createdAt)"
                placement="top"
              >
                <el-card>
                  <div class="timeline-item">
                    <div class="timeline-title">
                      <i class="fas fa-circle"></i>
                      {{ getActionName(log.action) }}
                    </div>
                    <div class="timeline-detail">
                      <span v-if="log.operatorName">操作人：{{ log.operatorName }}</span>
                      <span v-if="log.oldStatus && log.newStatus">
                        {{ statusMap[log.oldStatus]?.text }} → {{ statusMap[log.newStatus]?.text }}
                      </span>
                    </div>
                    <div v-if="log.note" class="timeline-note">
                      {{ log.note }}
                    </div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card shadow="hover" class="user-info-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">用户信息</span>
              </div>
            </template>
            <div class="user-info">
              <div class="user-avatar">
                <i class="fas fa-user-circle"></i>
              </div>
              <div class="user-detail">
                <div class="user-name">{{ ticket.userName }}</div>
                <div class="user-contact">
                  <div v-if="ticket.userPhone" class="contact-item">
                    <i class="fas fa-phone"></i>
                    {{ ticket.userPhone }}
                  </div>
                  <div v-if="ticket.userEmail" class="contact-item">
                    <i class="fas fa-envelope"></i>
                    {{ ticket.userEmail }}
                  </div>
                </div>
              </div>
            </div>
          </el-card>

          <el-card shadow="hover" class="satisfaction-card" style="margin-top: 20px" v-if="ticket.rating">
            <template #header>
              <div class="card-header">
                <span class="card-title">满意度评价</span>
              </div>
            </template>
            <div class="satisfaction-content">
              <div class="rating-stars">
                <i
                  v-for="i in 5"
                  :key="i"
                  :class="['fas', i <= (ticket.rating || 0) ? 'fa-star' : 'fa-star-o']"
                  :style="{ color: i <= (ticket.rating || 0) ? '#f7ba2a' : '#dcdfe6' }"
                ></i>
              </div>
              <div class="rating-score">
                {{ ticket.rating }} / 5 分
              </div>
              <div v-if="ticket.satisfaction" class="satisfaction-rate">
                满意度：{{ ticket.satisfaction }}%
              </div>
            </div>
          </el-card>

          <el-card shadow="hover" class="tags-card" style="margin-top: 20px" v-if="ticket.tags && ticket.tags.length">
            <template #header>
              <div class="card-header">
                <span class="card-title">标签</span>
              </div>
            </template>
            <div class="tags-list">
              <el-tag v-for="tag in ticket.tags" :key="tag" size="small">
                {{ tag }}
              </el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog v-model="assignDialogVisible" title="分配工单" width="500px">
      <el-form :model="assignForm" label-width="80px">
        <el-form-item label="客服人员" required>
          <el-select v-model="assignForm.agentId" placeholder="请选择客服人员" style="width: 100%">
            <el-option label="客服 A" :value="1" />
            <el-option label="客服 B" :value="2" />
            <el-option label="客服 C" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="assignForm.note" type="textarea" :rows="3" placeholder="分配说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitAssign">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.ticket-detail {
  padding: 20px;
}

.header-section {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.content-section {
  min-height: 500px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.info-card,
.conversation-card,
.timeline-card,
.user-info-card,
.satisfaction-card,
.tags-card {
  border-radius: 8px;
}

.conversation-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 0;
  max-height: 500px;
  overflow-y: auto;
}

.conversation-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background-color: #f5f7fa;
}

.conversation-item.message-user {
  background-color: #ecf5ff;
}

.conversation-item.message-agent {
  background-color: #f0f9eb;
}

.conversation-item.message-system {
  background-color: #fef0f0;
}

.conversation-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #666;
  flex-shrink: 0;
}

.conversation-content {
  flex: 1;
}

.conversation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.conversation-sender {
  font-weight: 600;
  color: #333;
}

.conversation-time {
  font-size: 12px;
  color: #999;
}

.conversation-message {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  white-space: pre-wrap;
}

.reply-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.timeline-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-title {
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline-title i {
  font-size: 8px;
  color: #409eff;
}

.timeline-detail {
  font-size: 13px;
  color: #666;
  display: flex;
  gap: 16px;
}

.timeline-note {
  font-size: 13px;
  color: #999;
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.user-info {
  display: flex;
  gap: 16px;
  align-items: center;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: #666;
  flex-shrink: 0;
}

.user-detail {
  flex: 1;
}

.user-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.user-contact {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.contact-item {
  font-size: 14px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 8px;
}

.contact-item i {
  width: 16px;
  color: #999;
}

.satisfaction-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.rating-stars {
  font-size: 24px;
}

.rating-score {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.satisfaction-rate {
  font-size: 14px;
  color: #67c23a;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

:deep(.el-descriptions__label) {
  width: 120px;
  font-weight: 600;
}

:deep(.el-timeline-item__timestamp) {
  color: #999;
  font-size: 13px;
}
</style>
