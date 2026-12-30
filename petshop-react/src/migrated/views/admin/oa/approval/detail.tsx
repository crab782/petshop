// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/approval/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCol, ElCompat, ElDescriptions, ElDescriptionsItem, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElRow, ElTag, ElTimeline, ElTimelineItem } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Check, X, RefreshCw, Download, User, Building2, Clock, FileText } from '@/migration/compat/icons'
import './detail.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Close } from '@/migration/compat/icons'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const approvalId = ref<number>(Number(route.params.id))

const loading = ref(false)
const approvalDetail = ref<any>(null)
const approvalRecords = ref<any[]>([])
const approvalNodes = ref<any[]>([])
const showOpinionDialog = ref(false)
const opinionText = ref('')
const currentAction = ref<'approve' | 'reject'>('approve')

// 状态标签映射
const statusMap: Record<string, { type: string, label: string }> = {
  pending: { type: 'warning', label: '待审批' },
  approving: { type: 'primary', label: '审批中' },
  approved: { type: 'success', label: '已通过' },
  rejected: { type: 'danger', label: '已拒绝' },
  revoked: { type: 'info', label: '已撤回' },
  cancelled: { type: 'info', label: '已取消' }
}

// 优先级标签映射
const priorityMap: Record<string, { type: string, label: string }> = {
  low: { type: 'info', label: '低' },
  normal: { type: '', label: '普通' },
  urgent: { type: 'warning', label: '紧急' },
  very_urgent: { type: 'danger', label: '非常紧急' }
}

// 审批记录动作映射
const actionMap: Record<string, { type: string, label: string, icon: string }> = {
  approve: { type: 'success', label: '同意', icon: 'Check' },
  reject: { type: 'danger', label: '拒绝', icon: 'Close' },
  delegate: { type: 'warning', label: '转交', icon: 'User' },
  transfer: { type: 'primary', label: '移交', icon: 'Refresh' },
  revoke: { type: 'info', label: '撤回', icon: 'Refresh' },
  cc: { type: '', label: '抄送', icon: 'Document' }
}

const canOperate = computed(() => {
  return approvalDetail.value && 
         ['pending', 'approving'].includes(approvalDetail.value.status)
})

const handleBack = () => {
  router.push('/admin/oa/approval')
}

const handleApprove = () => {
  currentAction.value = 'approve'
  opinionText.value = ''
  showOpinionDialog.value = true
}

const handleReject = () => {
  currentAction.value = 'reject'
  opinionText.value = ''
  showOpinionDialog.value = true
}

const submitOpinion = async () => {
  try {
    const endpoint = currentAction.value === 'approve' ? 'approve' : 'reject'
    const response = await fetch(`/api/admin/oa/approvals/${approvalId.value}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        opinion: opinionText.value,
        ...(currentAction.value === 'reject' && { reason: opinionText.value })
      })
    })
    
    if (!response.ok) throw new Error('操作失败')
    
    ElMessage.success(currentAction.value === 'approve' ? '审批通过' : '已拒绝')
    showOpinionDialog.value = false
    loadApprovalDetail()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error submitting opinion:', error)
  }
}

const handleWithdraw = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要撤回该审批吗？',
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/oa/approvals/${approvalId.value}/withdraw`, {
      method: 'POST'
    })
    
    if (!response.ok) throw new Error('撤回失败')
    
    ElMessage.success('撤回成功')
    loadApprovalDetail()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
      console.error('Error withdrawing:', error)
    }
  }
}

const loadApprovalDetail = async () => {
  loading.value = true
  try {
    // 获取审批详情
    const detailResponse = await fetch(`/api/admin/oa/approvals/${approvalId.value}`)
    if (!detailResponse.ok) throw new Error('获取审批详情失败')
    const detail = await detailResponse.json()
    approvalDetail.value = {
      id: detail.id,
      instanceNo: detail.instanceNo,
      title: detail.title,
      processName: detail.processName,
      processCode: detail.processCode,
      applicantName: detail.applicantName,
      applicantDepartment: detail.applicantDepartment,
      applicantPosition: detail.applicantPosition,
      reason: detail.reason,
      content: detail.content,
      status: detail.status,
      priority: detail.priority,
      expectedAmount: detail.expectedAmount,
      actualAmount: detail.actualAmount,
      attachments: detail.attachments,
      remark: detail.remark,
      createdAt: detail.createdAt ? new Date(detail.createdAt).toLocaleString('zh-CN') : '',
      updatedAt: detail.updatedAt ? new Date(detail.updatedAt).toLocaleString('zh-CN') : '',
      finishedAt: detail.finishedAt ? new Date(detail.finishedAt).toLocaleString('zh-CN') : ''
    }
    
    // 获取审批记录
    const recordsResponse = await fetch(`/api/admin/oa/approvals/${approvalId.value}/records`)
    if (recordsResponse.ok) {
      const records = await recordsResponse.json()
      approvalRecords.value = records.map((record: any) => ({
        id: record.id,
        nodeName: record.nodeName,
        nodeOrder: record.nodeOrder,
        approverName: record.approverName,
        action: record.action,
        opinion: record.opinion,
        rejectReason: record.rejectReason,
        approvalTime: record.approvalTime ? new Date(record.approvalTime).toLocaleString('zh-CN') : '',
        isTimeout: record.isTimeout
      }))
    }
    
    // 获取审批节点
    const nodesResponse = await fetch(`/api/admin/oa/approvals/${approvalId.value}/nodes`)
    if (nodesResponse.ok) {
      const nodes = await nodesResponse.json()
      approvalNodes.value = nodes.map((node: any) => ({
        id: node.id,
        nodeName: node.nodeName,
        nodeType: node.nodeType,
        approverName: node.approverName,
        status: node.status,
        opinion: node.opinion,
        operatedAt: node.operatedAt ? new Date(node.operatedAt).toLocaleString('zh-CN') : '',
        sort: node.sort
      })).sort((a: any, b: any) => a.sort - b.sort)
    }
  } catch (error) {
    ElMessage.error('加载审批详情失败')
    console.error('Error loading approval detail:', error)
  } finally {
    loading.value = false
  }
}

const downloadAttachment = (url: string) => {
  window.open(url, '_blank')
}

onMounted(() => {
  loadApprovalDetail()
})

    return { __jsx: () => (
<div className={"vs-utcu80 approval-detail"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/approval' }}>审批管理</ElBreadcrumbItem>
<ElBreadcrumbItem >审批详情</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"header-card"} shadow={"hover"}><div className={"header-content"}><ElButton type={"primary"} icon={ArrowLeft} onClick={handleBack}> 返回 </ElButton>
<div className={"title-section"}><h2 className={"approval-title"}>{approvalDetail.value?.title}</h2>
<div className={"meta-info"}><span className={"instance-no"}>编号：
{approvalDetail.value?.instanceNo}</span>
{approvalDetail.value?.status ? (<ElTag type={statusMap[approvalDetail.value?.status]?.type} size={"large"}>{statusMap[approvalDetail.value?.status]?.label}</ElTag>) : null}
{approvalDetail.value?.priority ? (<ElTag type={priorityMap[approvalDetail.value?.priority]?.type}>{priorityMap[approvalDetail.value?.priority]?.label}</ElTag>) : null}</div></div>
{canOperate.value ? (<div className={"action-section"}><ElButton type={"success"} icon={Check} onClick={handleApprove}> 通过 </ElButton>
<ElButton type={"danger"} icon={Close} onClick={handleReject}> 拒绝 </ElButton>
<ElButton type={"warning"} onClick={handleWithdraw}> 撤回 </ElButton></div>) : null}</div></ElCard>
<ElRow className={"content-row"} gutter={20}><ElCol span={16}><ElCard className={"detail-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >审批信息</span></div></>)}><ElDescriptions column={2} border={true} loading={loading.value}><ElDescriptionsItem label={"流程类型"}>{approvalDetail.value?.processName}</ElDescriptionsItem>
<ElDescriptionsItem label={"流程编码"}>{approvalDetail.value?.processCode}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请人"}><ElIcon ><User  /></ElIcon>
 
{approvalDetail.value?.applicantName}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请部门"}><ElIcon ><ElCompat __tag="Office"></ElCompat></ElIcon>
 
{approvalDetail.value?.applicantDepartment}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请时间"}><ElIcon ><ElCompat __tag="Time"></ElCompat></ElIcon>
 
{approvalDetail.value?.createdAt}</ElDescriptionsItem>
<ElDescriptionsItem label={"更新时间"}>{approvalDetail.value?.updatedAt}</ElDescriptionsItem>
{approvalDetail.value?.expectedAmount ? (<ElDescriptionsItem label={"预期金额"}> ¥
{approvalDetail.value?.expectedAmount.toFixed(2)}</ElDescriptionsItem>) : null}
{approvalDetail.value?.actualAmount ? (<ElDescriptionsItem label={"实际金额"}> ¥
{approvalDetail.value?.actualAmount.toFixed(2)}</ElDescriptionsItem>) : null}
<ElDescriptionsItem label={"申请原因"} span={2}>{approvalDetail.value?.reason}</ElDescriptionsItem>
<ElDescriptionsItem label={"详细内容"} span={2}><div className={"content-text"}>{approvalDetail.value?.content}</div></ElDescriptionsItem>
{approvalDetail.value?.attachments && approvalDetail.value?.attachments.length > 0 ? (<ElDescriptionsItem label={"附件"} span={2}><div className={"attachments"}>{(approvalDetail.value?.attachments)?.map((attachment, index) => (<ElTag className={"attachment-tag"} key={index} type={"info"} onClick={(e) => { downloadAttachment(attachment) }}><ElIcon ><Download  /></ElIcon>
 附件
{index + 1}</ElTag>))}</div></ElDescriptionsItem>) : null}
{approvalDetail.value?.remark ? (<ElDescriptionsItem label={"备注"} span={2}>{approvalDetail.value?.remark}</ElDescriptionsItem>) : null}</ElDescriptions></ElCard>
<ElCard className={"detail-card"} shadow={"hover"} style={["margin-top: 20px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><div className={"card-header"}><span >审批流程</span></div></>)}><div className={"approval-flow"} loading={loading.value}>{(approvalNodes.value)?.map((node, index) => (<div key={node.id} className={cn("flow-node", {
                'node-pending': node.status === 'pending',
                'node-approved': node.status === 'approved',
                'node-rejected': node.status === 'rejected',
                'node-current': index === approvalNodes.value?.findIndex(n => n.status === 'pending')
              })}><div className={"node-icon"}>{node.status === 'approved' ? (<ElIcon color={"#67C23A"}><Check  /></ElIcon>) : ((node.status === 'rejected' ? (<ElIcon color={"#F56C6C"}><ElCompat __tag="Close"></ElCompat></ElIcon>) : (<ElIcon color={"#909399"}><User  /></ElIcon>)))}
{node.status === 'rejected' ? (<ElIcon color={"#F56C6C"}><ElCompat __tag="Close"></ElCompat></ElIcon>) : (<ElIcon color={"#909399"}><User  /></ElIcon>)}
null</div>
<div className={"node-info"}><div className={"node-name"}>{node.nodeName}</div>
{node.approverName ? (<div className={"node-approver"}> 审批人：
{node.approverName}</div>) : null}
{node.status ? (<div className={"node-status"}><ElTag type={statusMap[node.status]?.type} size={"small"}>{statusMap[node.status]?.label}</ElTag></div>) : null}
{node.opinion ? (<div className={"node-opinion"}> 审批意见：
{node.opinion}</div>) : null}
{node.operatedAt ? (<div className={"node-time"}>{node.operatedAt}</div>) : null}</div>
{index < approvalNodes.value?.length - 1 ? (<div className={"flow-arrow"}> → </div>) : null}</div>))}</div></ElCard></ElCol>
<ElCol span={8}><ElCard className={"detail-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >审批记录</span></div></>)}><div className={"timeline"} loading={loading.value}><ElTimeline >{(approvalRecords.value)?.map((record) => (<ElTimelineItem key={record.id} type={actionMap[record.action]?.type} icon={actionMap[record.action]?.icon} timestamp={record.approvalTime} placement={"top"}><ElCard ><div className={"record-header"}><span className={"record-node"}>{record.nodeName}</span>
<ElTag type={actionMap[record.action]?.type} size={"small"}>{actionMap[record.action]?.label}</ElTag></div>
<div className={"record-approver"}> 审批人：
{record.approverName}</div>
{record.opinion ? (<div className={"record-opinion"}> 审批意见：
{record.opinion}</div>) : null}
{record.rejectReason ? (<div className={"record-reason"}> 拒绝原因：
{record.rejectReason}</div>) : null}</ElCard></ElTimelineItem>))}</ElTimeline></div></ElCard></ElCol></ElRow>
<ElDialog modelValue={showOpinionDialog.value} onUpdate={(v) => { showOpinionDialog.value = v }} title={currentAction.value === 'approve' ? '审批通过' : '拒绝审批'} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { showOpinionDialog.value = false }}>取消</ElButton>
<ElButton type={currentAction.value === 'approve' ? 'success' : 'danger'} onClick={submitOpinion}> 确定 </ElButton></>)}><ElForm ><ElFormItem label={"审批意见"}><ElInput modelValue={opinionText.value} onUpdate={(v) => { opinionText.value = v }} type={"textarea"} rows={4} placeholder={currentAction.value === 'approve' ? '请输入审批意见' : '请输入拒绝原因'} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
