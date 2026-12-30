// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-api-applications/audit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDivider, ElForm, ElFormItem, ElImage, ElInput, ElRadio, ElRadioGroup, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getApplicationById, auditApplication, type Application } from '@/api/open-api/application'
import './audit.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Audit = AuditPage
export default function AuditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const isAudit = computed(() => route.query.action === 'audit')

const application = reactive<Application>({
  id: 0,
  name: '',
  description: '',
  icon: '',
  ownerId: 0,
  ownerName: '',
  category: '',
  status: 'pending',
  callbackUrl: '',
  ipWhitelist: [],
  createdAt: '',
  updatedAt: ''
})

const auditForm = reactive({
  status: 'approved' as 'approved' | 'rejected',
  reason: ''
})

const submitting = ref(false)

const fetchData = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('应用 ID 无效')
    return
  }

  try {
    const data = await getApplicationById(id)
    Object.assign(application, data)
  } catch (error) {
    ElMessage.error('获取应用详情失败')
  }
}

const handleSubmitAudit = async () => {
  if (auditForm.status === 'rejected' && !auditForm.reason) {
    ElMessage.warning('请输入拒绝原因')
    return
  }

  submitting.value = true
  try {
    await auditApplication(application.id, auditForm)
    ElMessage.success('审核成功')
    handleBack()
  } catch (error) {
    ElMessage.error('审核失败')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-i99bog app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >{isAudit.value ? '应用审核' : '应用详情'}</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElDescriptions title={"应用信息"} column={2} border={true}><ElDescriptionsItem label={"应用 ID"}>{application.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"应用名称"}>{application.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"图标"}>{application.icon ? (<ElImage src={application.icon} previewSrcList={[application.icon]} style={["width: 50px; height: 50px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null}</ElDescriptionsItem>
<ElDescriptionsItem label={"分类"}>{application.category}</ElDescriptionsItem>
<ElDescriptionsItem label={"所有者"}>{application.ownerName}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}><ElTag type={getStatusType(application.status)}>{getStatusText(application.status)}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"描述"} span={2}>{application.description}</ElDescriptionsItem>
<ElDescriptionsItem label={"回调地址"} span={2}>{application.callbackUrl}</ElDescriptionsItem>
<ElDescriptionsItem label={"IP 白名单"} span={2}>{(application.ipWhitelist)?.map((ip) => (<ElTag key={ip} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{ip}</ElTag>))}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{application.createdAt}</ElDescriptionsItem>
<ElDescriptionsItem label={"更新时间"}>{application.updatedAt}</ElDescriptionsItem></ElDescriptions>
<ElDivider  />
{isAudit.value && application.status === 'pending' ? (<ElForm model={auditForm} label-width={"100px"} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><h3 >审核操作</h3>
<ElFormItem label={"审核结果"}><ElRadioGroup modelValue={auditForm.status} onUpdate={(v) => { auditForm.status = v }}><ElRadio label={"approved"}>通过</ElRadio>
<ElRadio label={"rejected"}>拒绝</ElRadio></ElRadioGroup></ElFormItem>
{auditForm.status === 'rejected' ? (<ElFormItem label={"拒绝原因"}><ElInput modelValue={auditForm.reason} onUpdate={(v) => { auditForm.reason = v }} type={"textarea"} rows={4} placeholder={"请输入拒绝原因"} /></ElFormItem>) : null}
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmitAudit} loading={submitting.value}>提交审核</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm>) : null}</ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
