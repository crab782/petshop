// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/exit/status.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDivider, ElEmpty, ElStep, ElSteps, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { getExitById } from '@/api/merchant/merchant-exit'
import './status.migrated.css'

export const Status = StatusPage
export default function StatusPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const loading = ref(false)
const exitInfo = ref<any>(null)

const currentStep = computed(() => {
  if (!exitInfo.value) return 0

  const statusMap: Record<string, number> = {
    'applying': 0,
    'reviewing': 1,
    'approved': 2,
    'settling': 2,
    'completed': 4,
    'rejected': 0
  }

  return statusMap[exitInfo.value.reviewStatus] || 0
})

const getReviewStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'applying': 'info',
    'reviewing': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'completed': 'success'
  }
  return typeMap[status] || 'info'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'frozen': 'danger',
    'settling': 'warning',
    'cancelled': 'info'
  }
  return typeMap[status] || 'info'
}

const loadExitInfo = async () => {
  loading.value = true
  try {
    const exitId = 1
    const res = await getExitById(exitId)
    exitInfo.value = res
  } catch (error) {
    ElMessage.error('加载退出信息失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadExitInfo()
})

    return { __jsx: () => (
<div className={"vs-tjxov0 merchant-exit-status-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >退出进度</span></div></>)}><div loading={loading.value}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"退出申请编号"}>{exitInfo.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出类型"}><ElTag type={exitInfo.value?.exitType === 'voluntary' ? 'primary' : 'danger'}>{exitInfo.value?.exitTypeLabel}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"退出原因"}>{exitInfo.value?.exitReason}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请时间"}>{exitInfo.value?.applyTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核状态"}><ElTag type={getReviewStatusType(exitInfo.value?.reviewStatus)}>{exitInfo.value?.reviewStatusLabel}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"当前状态"}><ElTag type={getStatusType(exitInfo.value?.status)}>{exitInfo.value?.statusLabel}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"结算金额"}> ¥
{exitInfo.value?.settlementAmount}</ElDescriptionsItem>
<ElDescriptionsItem label={"待退款金额"}> ¥
{exitInfo.value?.pendingRefundAmount}</ElDescriptionsItem>
<ElDescriptionsItem label={"资质已注销"}><ElTag type={exitInfo.value?.qualificationsCancelled ? 'success' : 'info'}>{exitInfo.value?.qualificationsCancelled ? '是' : '否'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"账户已关闭"}><ElTag type={exitInfo.value?.accountClosed ? 'success' : 'info'}>{exitInfo.value?.accountClosed ? '是' : '否'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"审核时间"}>{exitInfo.value?.reviewedAt}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核人"}>{exitInfo.value?.reviewerName}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核意见"} span={2}>{exitInfo.value?.reviewComment}</ElDescriptionsItem></ElDescriptions>
<ElDivider content-position={"left"}>退出流程进度</ElDivider>
<ElSteps active={currentStep.value} finish-status={"success"} style={["margin: 20px 0"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElStep title={"提交申请"} description={"商户提交退出申请"} />
<ElStep title={"平台审核"} description={"平台管理员审核"} />
<ElStep title={"结算中"} description={"资金结算"} />
<ElStep title={"注销资质"} description={"注销经营资质"} />
<ElStep title={"完成退出"} description={"退出流程完成"} /></ElSteps>
<div style={["margin-top: 20px; text-align: center"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElButton type={"primary"} onClick={(e) => { router.back() }}>返回</ElButton></div></div>
null</ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
