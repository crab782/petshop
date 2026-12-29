// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/approvals/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Check, X } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Approval, ApprovalRecord } from '@/api/oa'
import { getApprovalById, approveApproval, getApprovalRecords } from '@/api/oa'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const submitting = ref(false)

const approval = ref<Approval | null>(null)
const records = ref<ApprovalRecord[]>([])
const opinion = ref('')

const getApprovalDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('审批 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    approval.value = await getApprovalById(Number(id))
  } catch (error) {
    console.error('获取审批详情失败:', error)
  } finally {
    loading.value = false
  }
}

const getRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    records.value = await getApprovalRecords(Number(id))
  } catch (error) {
    console.error('获取审批记录失败:', error)
  }
}

const handleApprove = async (approved: boolean) => {
  if (!approval.value) return

  submitting.value = true
  try {
    await approveApproval(approval.value.id, approved, opinion.value || undefined)
    toast.success(approved ? '审批通过' : '已拒绝')
    getApprovalDetail()
    getRecords()
    opinion.value = ''
  } catch (error) {
    console.error('审批操作失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    leave: '请假审批',
    expense: '费用报销',
    purchase: '采购申请',
    contract: '合同审批',
    other: '其他'
  }
  return types[type] || type
}

const getStatusInfo = (status: string) => {
  const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '待审批', variant: 'outline' },
    processing: { label: '审批中', variant: 'default' },
    approved: { label: '已通过', variant: 'secondary' },
    rejected: { label: '已拒绝', variant: 'destructive' },
    withdrawn: { label: '已撤回', variant: 'outline' }
  }
  return statusMap[status] || { label: status, variant: 'default' }
}

onMounted(() => {
  getApprovalDetail()
  getRecords()
})

    return { __jsx: () => (
<div className={"vs-gc6jru approval-detail max-w-4xl mx-auto"}><Card ><CardContent className={"py-12 flex justify-center"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></CardContent></Card>
null</div>
    ) }
  })
  return __vm.__jsx()
}
