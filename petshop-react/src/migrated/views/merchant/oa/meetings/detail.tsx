// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/meetings/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, User, Check } from '@/migration/compat/icons'
import type { Meeting } from '@/api/oa'
import { getMeetingById, updateMeetingSummary } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const submitting = ref(false)

const meeting = ref<Meeting | null>(null)
const summary = ref('')
const isRead = ref(false)

const getMeetingDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('会议 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    meeting.value = await getMeetingById(Number(id))
    summary.value = meeting.value.summary || ''
    isRead.value = true
  } catch (error) {
    console.error('获取会议详情失败:', error)
  } finally {
    loading.value = false
  }
}

const saveSummary = async () => {
  if (!meeting.value) return

  submitting.value = true
  try {
    await updateMeetingSummary(meeting.value.id, summary.value)
    toast.success('保存成功')
    if (meeting.value) {
      meeting.value.summary = summary.value
    }
  } catch (error) {
    console.error('保存会议纪要失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', { 
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    scheduled: 'default',
    in_progress: 'secondary',
    completed: 'outline',
    cancelled: 'destructive'
  }
  return variantMap[status] || 'outline'
}

onMounted(() => {
  getMeetingDetail()
})

    return { __jsx: () => (
<div className={"vs-ty1oiq p-6 max-w-5xl mx-auto"}><Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl flex-1"}>会议详情</CardTitle></CardHeader>
<CardContent className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></CardContent>
null</Card></div>
    ) }
  })
  return __vm.__jsx()
}
