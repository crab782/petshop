// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/customer-service/ticket-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDescriptions, ElDescriptionsItem, ElDialog, ElDropdown, ElDropdownItem, ElDropdownMenu, ElForm, ElFormItem, ElInput, ElOption, ElPageHeader, ElRow, ElSelect, ElTag, ElTimeline, ElTimelineItem } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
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
import './ticket-detail.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export default function TicketDetailPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-r9sjmu ticket-detail"} loading={loading.value}><div className={"header-section"}><ElPageHeader onBack={goBack} vSlotContent={() => (<><div className={"header-content"}><span className={"header-title"}>工单详情</span>
<ElTag size={"large"} type={statusMap[ticket.value?.status || '']?.type}>{statusMap[ticket.value?.status || '']?.text}</ElTag></div></>)} vSlotExtra={() => (<><div className={"header-actions"}>{ticket.value?.status === 'pending' ? (<ElButton type={"success"} onClick={handleAssign}><i className={"fas fa-user-plus"} />
 分配工单 </ElButton>) : null}
{['assigned', 'processing'].includes(ticket.value?.status || '') ? (<ElDropdown trigger={"click"} vSlotDropdown={() => (<><ElDropdownMenu ><ElDropdownItem command={"processing"} onClick={(e) => { handleStatusChange('processing') }} disabled={ticket.value?.status !== 'assigned'}> 开始处理 </ElDropdownItem>
<ElDropdownItem command={"resolved"} onClick={(e) => { handleStatusChange('resolved') }} disabled={ticket.value?.status !== 'processing'}> 标记解决 </ElDropdownItem>
<ElDropdownItem command={"closed"} onClick={handleClose} disabled={!['resolved', 'processing'].includes(ticket.value?.status || '')}> 关闭工单 </ElDropdownItem></ElDropdownMenu></>)}><ElButton type={"primary"}> 更多操作
<i className={"fas fa-caret-down"} /></ElButton></ElDropdown>) : null}
{['closed', 'resolved'].includes(ticket.value?.status || '') ? (<ElButton type={"warning"} onClick={handleReopen}><i className={"fas fa-redo"} />
 重新打开 </ElButton>) : null}</div></>)} /></div>
{ticket.value ? (<div className={"content-section"}><ElRow gutter={20}><ElCol span={16}><ElCard className={"info-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>工单基本信息</span></div></>)}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"工单号"}>{ticket.value?.ticketNo}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{formatTime(ticket.value?.createdAt)}</ElDescriptionsItem>
<ElDescriptionsItem label={"工单类型"}><ElTag type={typeMap[ticket.value?.type]?.type}>{typeMap[ticket.value?.type]?.text}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"优先级"}><ElTag type={priorityMap[ticket.value?.priority]?.type}>{priorityMap[ticket.value?.priority]?.text}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}><ElTag type={statusMap[ticket.value?.status]?.type}>{statusMap[ticket.value?.status]?.text}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"当前客服"}>{ticket.value?.agentName || '未分配'}</ElDescriptionsItem>
<ElDescriptionsItem label={"部门"} span={2}>{ticket.value?.departmentName || '未分配'}</ElDescriptionsItem>
<ElDescriptionsItem label={"主题"} span={2}>{ticket.value?.subject}</ElDescriptionsItem></ElDescriptions></ElCard>
<ElCard className={"conversation-card"} shadow={"hover"} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>沟通记录</span></div></>)}><div className={"conversation-list"}>{(ticket.value?.conversation)?.map((conversation) => (<div key={conversation.id} className={cn("", ['conversation-item', getSenderTypeClass(conversation.senderType)])}><div className={"conversation-avatar"}>{conversation.senderType === 'user' ? (<i className={"fas fa-user"} />) : ((conversation.senderType === 'agent' ? (<i className={"fas fa-headset"} />) : (<i className={"fas fa-robot"} />)))}
{conversation.senderType === 'agent' ? (<i className={"fas fa-headset"} />) : (<i className={"fas fa-robot"} />)}
null</div>
<div className={"conversation-content"}><div className={"conversation-header"}><span className={"conversation-sender"}>{getSenderTypeName(conversation.senderType)}
 
{conversation.senderName ? `- ${conversation.senderName}` : ''}</span>
<span className={"conversation-time"}>{formatTime(conversation.createdAt)}</span></div>
<div className={"conversation-message"}>{conversation.message}</div></div></div>))}</div>
{ticket.value?.status !== 'closed' ? (<div className={"reply-section"}><ElInput modelValue={replyText.value} onUpdate={(v) => { replyText.value = v }} type={"textarea"} rows={4} placeholder={"输入回复内容..."} />
<div className={"reply-actions"}><ElButton type={"primary"} onClick={handleReply}><i className={"fas fa-paper-plane"} />
 发送回复 </ElButton></div></div>) : null}</ElCard>
<ElCard className={"timeline-card"} shadow={"hover"} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>处理记录</span></div></>)}><ElTimeline >{(ticket.value?.logs)?.map((log) => (<ElTimelineItem key={log.id} timestamp={formatTime(log.createdAt)} placement={"top"}><ElCard ><div className={"timeline-item"}><div className={"timeline-title"}><i className={"fas fa-circle"} />
 
{getActionName(log.action)}</div>
<div className={"timeline-detail"}>{log.operatorName ? (<span >操作人：
{log.operatorName}</span>) : null}
{log.oldStatus && log.newStatus ? (<span >{statusMap[log.oldStatus]?.text}
 → 
{statusMap[log.newStatus]?.text}</span>) : null}</div>
{log.note ? (<div className={"timeline-note"}>{log.note}</div>) : null}</div></ElCard></ElTimelineItem>))}</ElTimeline></ElCard></ElCol>
<ElCol span={8}><ElCard className={"user-info-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>用户信息</span></div></>)}><div className={"user-info"}><div className={"user-avatar"}><i className={"fas fa-user-circle"} /></div>
<div className={"user-detail"}><div className={"user-name"}>{ticket.value?.userName}</div>
<div className={"user-contact"}>{ticket.value?.userPhone ? (<div className={"contact-item"}><i className={"fas fa-phone"} />
 
{ticket.value?.userPhone}</div>) : null}
{ticket.value?.userEmail ? (<div className={"contact-item"}><i className={"fas fa-envelope"} />
 
{ticket.value?.userEmail}</div>) : null}</div></div></div></ElCard>
{ticket.value?.rating ? (<ElCard className={"satisfaction-card"} shadow={"hover"} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>满意度评价</span></div></>)}><div className={"satisfaction-content"}><div className={"rating-stars"}>{(5)?.map((i) => (<i key={i} className={cn("", ['fas', i <= (ticket.value?.rating || 0) ? 'fa-star' : 'fa-star-o'])} style={[{ color: i <= (ticket.value?.rating || 0) ? '#f7ba2a' : '#dcdfe6' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />))}</div>
<div className={"rating-score"}>{ticket.value?.rating}
 / 5 分 </div>
{ticket.value?.satisfaction ? (<div className={"satisfaction-rate"}> 满意度：
{ticket.value?.satisfaction}
% </div>) : null}</div></ElCard>) : null}
{ticket.value?.tags && ticket.value?.tags.length ? (<ElCard className={"tags-card"} shadow={"hover"} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>标签</span></div></>)}><div className={"tags-list"}>{(ticket.value?.tags)?.map((tag) => (<ElTag key={tag} size={"small"}>{tag}</ElTag>))}</div></ElCard>) : null}</ElCol></ElRow></div>) : null}
<ElDialog modelValue={assignDialogVisible.value} onUpdate={(v) => { assignDialogVisible.value = v }} title={"分配工单"} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { assignDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmitAssign}>确定</ElButton></>)}><ElForm model={assignForm} label-width={"80px"}><ElFormItem label={"客服人员"} required={true}><ElSelect modelValue={assignForm.agentId} onUpdate={(v) => { assignForm.agentId = v }} placeholder={"请选择客服人员"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"客服 A"} value={1} />
<ElOption label={"客服 B"} value={2} />
<ElOption label={"客服 C"} value={3} /></ElSelect></ElFormItem>
<ElFormItem label={"备注"}><ElInput modelValue={assignForm.note} onUpdate={(v) => { assignForm.note = v }} type={"textarea"} rows={3} placeholder={"分配说明"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
