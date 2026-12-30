// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/meetings/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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
const route = useRoute()
const router = useRouter()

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
{loading.value ? (<CardContent className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></CardContent>) : ((meeting.value ? (<CardContent className={"space-y-6"}><div className={"rounded-lg border p-4 bg-muted/50"}><h3 className={"text-sm font-semibold mb-3 border-l-4 border-primary pl-3"}>会议信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>会议 ID</span>
<span className={"text-sm"}>{meeting.value?.id}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>会议状态</span>
<Badge variant={getStatusVariant(meeting.value?.status)}>{getStatusName(meeting.value?.status)}</Badge></div>
<div className={"flex items-start gap-2 col-span-2"}><span className={"text-sm text-muted-foreground w-24"}>会议主题</span>
<span className={"text-sm"}>{meeting.value?.theme}</span></div>
<div className={"flex items-start gap-2 col-span-2"}><span className={"text-sm text-muted-foreground w-24"}>会议内容</span>
<span className={"text-sm"}>{meeting.value?.content || '无'}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>会议地点</span>
<span className={"text-sm"}>{meeting.value?.location}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>组织者</span>
<span className={"text-sm"}>{meeting.value?.organizerName}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>开始时间</span>
<span className={"text-sm"}>{formatDateTime(meeting.value?.startTime)}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>结束时间</span>
<span className={"text-sm"}>{formatDateTime(meeting.value?.endTime)}</span></div></div></div>
<div ><h3 className={"text-base font-semibold mb-3 border-l-4 border-primary pl-3 flex items-center gap-2"}><User className={"w-4 h-4"} />
 参会人员 </h3>
{meeting.value?.participantNames && meeting.value?.participantNames.length > 0 ? (<div className={"flex flex-wrap gap-2"}>{(meeting.value?.participantNames)?.map((name, index) => (<Badge key={index} variant={"secondary"}>{name}</Badge>))}</div>) : (<div className={"text-muted-foreground text-sm"}>暂无参会人员</div>)}
null</div>
<div ><h3 className={"text-base font-semibold mb-3 border-l-4 border-primary pl-3"}>会议纪要</h3>
<textarea className={"flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={summary.value ?? ''} onChange={(e) => { summary.value = e.target.value }} placeholder={"请输入会议纪要"} disabled={meeting.value?.status !== 'completed' && meeting.value?.status !== 'in_progress'} />
{meeting.value?.status === 'completed' || meeting.value?.status === 'in_progress' ? (<Button className={"mt-3"} variant={"default"} loading={submitting.value} onClick={saveSummary}> 保存纪要 </Button>) : null}
{meeting.value?.summary ? (<div className={"mt-5 p-4 bg-muted rounded-lg"}><h4 className={"text-sm font-medium text-muted-foreground mb-3"}>已保存的纪要：</h4>
<div className={"leading-relaxed text-sm text-foreground whitespace-pre-wrap"}>{meeting.value?.summary}</div></div>) : null}</div></CardContent>) : null))}
{meeting.value ? (<CardContent className={"space-y-6"}><div className={"rounded-lg border p-4 bg-muted/50"}><h3 className={"text-sm font-semibold mb-3 border-l-4 border-primary pl-3"}>会议信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>会议 ID</span>
<span className={"text-sm"}>{meeting.value?.id}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>会议状态</span>
<Badge variant={getStatusVariant(meeting.value?.status)}>{getStatusName(meeting.value?.status)}</Badge></div>
<div className={"flex items-start gap-2 col-span-2"}><span className={"text-sm text-muted-foreground w-24"}>会议主题</span>
<span className={"text-sm"}>{meeting.value?.theme}</span></div>
<div className={"flex items-start gap-2 col-span-2"}><span className={"text-sm text-muted-foreground w-24"}>会议内容</span>
<span className={"text-sm"}>{meeting.value?.content || '无'}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>会议地点</span>
<span className={"text-sm"}>{meeting.value?.location}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>组织者</span>
<span className={"text-sm"}>{meeting.value?.organizerName}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>开始时间</span>
<span className={"text-sm"}>{formatDateTime(meeting.value?.startTime)}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>结束时间</span>
<span className={"text-sm"}>{formatDateTime(meeting.value?.endTime)}</span></div></div></div>
<div ><h3 className={"text-base font-semibold mb-3 border-l-4 border-primary pl-3 flex items-center gap-2"}><User className={"w-4 h-4"} />
 参会人员 </h3>
{meeting.value?.participantNames && meeting.value?.participantNames.length > 0 ? (<div className={"flex flex-wrap gap-2"}>{(meeting.value?.participantNames)?.map((name, index) => (<Badge key={index} variant={"secondary"}>{name}</Badge>))}</div>) : (<div className={"text-muted-foreground text-sm"}>暂无参会人员</div>)}
null</div>
<div ><h3 className={"text-base font-semibold mb-3 border-l-4 border-primary pl-3"}>会议纪要</h3>
<textarea className={"flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={summary.value ?? ''} onChange={(e) => { summary.value = e.target.value }} placeholder={"请输入会议纪要"} disabled={meeting.value?.status !== 'completed' && meeting.value?.status !== 'in_progress'} />
{meeting.value?.status === 'completed' || meeting.value?.status === 'in_progress' ? (<Button className={"mt-3"} variant={"default"} loading={submitting.value} onClick={saveSummary}> 保存纪要 </Button>) : null}
{meeting.value?.summary ? (<div className={"mt-5 p-4 bg-muted rounded-lg"}><h4 className={"text-sm font-medium text-muted-foreground mb-3"}>已保存的纪要：</h4>
<div className={"leading-relaxed text-sm text-foreground whitespace-pre-wrap"}>{meeting.value?.summary}</div></div>) : null}</div></CardContent>) : null}</Card></div>
    ) }
  })
  return __vm.__jsx()
}
