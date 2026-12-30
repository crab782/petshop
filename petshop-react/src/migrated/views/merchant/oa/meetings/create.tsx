// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/meetings/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import type { Meeting, CreateMeetingData, Staff } from '@/api/oa'
import { createMeeting, updateMeeting, getMeetingById, getStaffList } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const formRef = ref<HTMLFormElement>()

const loading = ref(false)
const submitting = ref(false)

const formData = reactive<CreateMeetingData>({
  theme: '',
  content: '',
  location: '',
  startTime: '',
  endTime: '',
  participantIds: []
})

const staffList = ref<Staff[]>([])
const isEdit = ref(false)
const meetingId = ref<number | undefined>()

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const getMeetingDetail = async (id: number) => {
  loading.value = true
  try {
    const meeting = await getMeetingById(id)
    formData.theme = meeting.theme
    formData.content = meeting.content || ''
    formData.location = meeting.location
    formData.startTime = meeting.startTime
    formData.endTime = meeting.endTime
    formData.participantIds = meeting.participantIds || []
  } catch (error) {
    console.error('获取会议详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.theme || formData.theme.length < 2 || formData.theme.length > 200) {
    toast.error('请输入2到200个字符的会议主题')
    return
  }
  if (!formData.location) {
    toast.error('请输入会议地点')
    return
  }
  if (!formData.startTime) {
    toast.error('请选择开始时间')
    return
  }
  if (!formData.endTime) {
    toast.error('请选择结束时间')
    return
  }
  if (formData.startTime && formData.endTime && new Date(formData.endTime) <= new Date(formData.startTime)) {
    toast.error('结束时间必须晚于开始时间')
    return
  }
  if (!formData.participantIds || formData.participantIds.length === 0) {
    toast.error('请选择参会人员')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && meetingId.value) {
      await updateMeeting(meetingId.value, formData as Partial<Meeting>)
      toast.success('更新成功')
    } else {
      await createMeeting(formData)
      toast.success('创建成功')
    }
    router.push('/merchant/oa/meetings')
  } catch (error) {
    console.error('提交会议失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  await getStaffListData()

  const id = route.query.id as string
  if (id) {
    isEdit.value = true
    meetingId.value = Number(id)
    await getMeetingDetail(meetingId.value)
  }
})

    return { __jsx: () => (
<div className={"vs-1avuyb p-6 max-w-4xl mx-auto"}>{!loading.value ? (<Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl"}>{isEdit.value ? '编辑会议' : '创建会议'}</CardTitle></CardHeader>
<CardContent ><form className={"space-y-6"} ref={__bindRef(formRef)}><div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>会议主题</label>
<Input value={formData.theme ?? ''} onChange={(e) => { formData.theme = e.target?.value ?? e }} placeholder={"请输入会议主题"} maxLength={"200"} />
<p className={"text-xs text-muted-foreground"}>{formData.theme.length}
/200</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px] align-top pt-2"}>会议内容</label>
<textarea className={"flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.content ?? ''} onChange={(e) => { formData.content = e.target.value }} placeholder={"请输入会议内容（选填）"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>会议地点</label>
<Input value={formData.location ?? ''} onChange={(e) => { formData.location = e.target?.value ?? e }} placeholder={"请输入会议地点"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>开始时间</label>
<Input className={"w-full"} value={formData.startTime ?? ''} onChange={(e) => { formData.startTime = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>结束时间</label>
<Input className={"w-full"} value={formData.endTime ?? ''} onChange={(e) => { formData.endTime = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>参会人员</label>
<Select value={(formData.participantIds)} onValueChange={(v) => { (formData.participantIds) = v }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择参会人员"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={(staff.id as any)}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-3"}><Button type={"button"} variant={"default"} loading={submitting.value} onClick={submitForm}>{isEdit.value ? '保存' : '创建'}</Button>
<Button type={"button"} variant={"outline"} onClick={goBack}>取消</Button></div></form></CardContent></Card>) : (<div className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
