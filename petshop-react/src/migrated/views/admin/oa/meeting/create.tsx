// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/meeting/create.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  createMeeting,
  getMeetingRoomList,
  type MeetingRoom
} from '@/api/admin/oa/meeting'
import { ArrowLeft, FileText } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileUpload } from '@/components/ui/file-upload'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const meetingRoomList = ref<MeetingRoom[]>([])

const formData = ref({
  roomId: 0,
  theme: '',
  type: 'internal',
  content: '',
  startTime: '',
  endTime: '',
  participantIds: [] as number[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const typeOptions = [
  { value: 'internal', label: '内部会议' },
  { value: 'external', label: '外部会议' },
  { value: 'training', label: '培训' },
  { value: 'interview', label: '面试' },
  { value: 'video', label: '视频会议' },
  { value: 'other', label: '其他' }
]

const participantOptions = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
  { id: 5, name: '钱七' }
])

const loadMeetingRooms = async () => {
  loading.value = true
  try {
    const params = {
      page: 1,
      pageSize: 100,
      status: 'available'
    }
    const response = await getMeetingRoomList(params)
    meetingRoomList.value = response.data || []
  } catch (error) {
    toast.error('加载会议室列表失败')
    console.error('Error loading meeting rooms:', error)
  } finally {
    loading.value = false
  }
}

const handleStartTimeChange = (value: string) => {
  if (value && formData.value.endTime) {
    const start = new Date(value).getTime()
    const end = new Date(formData.value.endTime).getTime()
    if (end <= start) {
      formData.value.endTime = ''
      toast.warning('结束时间必须晚于开始时间')
    }
  }
}

const handleEndTimeChange = (value: string) => {
  if (value && formData.value.startTime) {
    const start = new Date(formData.value.startTime).getTime()
    const end = new Date(value).getTime()
    if (end <= start) {
      formData.value.endTime = ''
      toast.warning('结束时间必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formData.value.theme.trim()) {
    toast.warning('请输入会议主题')
    return
  }
  if (!formData.value.roomId) {
    toast.warning('请选择会议室')
    return
  }
  if (!formData.value.startTime) {
    toast.warning('请选择开始时间')
    return
  }
  if (!formData.value.endTime) {
    toast.warning('请选择结束时间')
    return
  }
  if (formData.value.participantIds.length === 0) {
    toast.warning('请至少选择一名参会人员')
    return
  }

  submitLoading.value = true
  try {
    await createMeeting({
      roomId: formData.value.roomId,
      theme: formData.value.theme,
      type: formData.value.type,
      content: formData.value.content,
      startTime: formData.value.startTime,
      endTime: formData.value.endTime,
      participantIds: formData.value.participantIds,
      attachments: formData.value.attachments
    })
    toast.success('会议创建成功')
    router.push('/admin/oa/meeting')
  } catch (error) {
    toast.error('会议创建失败')
    console.error('Error creating meeting:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleParticipantToggle = (id: number) => {
  const index = formData.value.participantIds.indexOf(id)
  if (index > -1) {
    formData.value.participantIds.splice(index, 1)
  } else {
    formData.value.participantIds.push(id)
  }
}

const isParticipantSelected = (id: number) => {
  return formData.value.participantIds.includes(id)
}

const handleFileUpload = (file: File) => {
  formData.value.attachments.push({
    name: file.name,
    url: '#',
    size: file.size,
    type: file.type
  })
}

const handleRemoveAttachment = (index: number) => {
  formData.value.attachments.splice(index, 1)
}

onMounted(() => {
  loadMeetingRooms()
})

    return { __jsx: () => (
<div className={"vs-qifrur p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={"/admin/oa/meeting"}>会议管理</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>创建会议</span></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >创建会议</CardTitle>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></CardHeader>
<CardContent ><div className={"space-y-6 max-w-3xl"}><div className={"space-y-2"}><Label htmlFor={"theme"}>会议主题 
<span className={"text-red-500"}>*</span></Label>
<Input id={"theme"} value={formData.value?.theme ?? ''} onChange={(e) => { formData.value.theme = e.target?.value ?? e }} placeholder={"请输入会议主题"} maxLength={"100"} />
<p className={"text-xs text-muted-foreground text-right"}>{formData.value?.theme.length}
/100</p></div>
<div className={"space-y-2"}><Label >会议类型</Label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择会议类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >会议室 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.value?.roomId} onValueChange={(v) => { formData.value.roomId = v }}><SelectTrigger ><SelectValue placeholder={"请选择会议室"} /></SelectTrigger>
<SelectContent >{(meetingRoomList.value)?.map((room) => (<SelectItem key={room.id} value={room.id}><div className={"flex items-center gap-4"}><span >{room.name}</span>
<span className={"text-xs text-muted-foreground"}>{room.location}</span>
<span className={"text-xs text-muted-foreground"}>容纳：
{room.capacity}
人</span></div></SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始时间 
<span className={"text-red-500"}>*</span></Label>
<Input type={"datetime-local"} value={formData.value?.startTime ?? ''} onChange={(e) => { formData.value.startTime = e.target?.value ?? e }} onChange={(e) => { handleStartTimeChange(formData.value?.startTime) }} /></div>
<div className={"space-y-2"}><Label >结束时间 
<span className={"text-red-500"}>*</span></Label>
<Input type={"datetime-local"} value={formData.value?.endTime ?? ''} onChange={(e) => { formData.value.endTime = e.target?.value ?? e }} onChange={(e) => { handleEndTimeChange(formData.value?.endTime) }} /></div>
<div className={"space-y-2"}><Label >会议内容</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.value?.content ?? ''} onChange={(e) => { formData.value.content = e.target.value }} placeholder={"请输入会议内容/议程"} rows={"6"} maxLength={"2000"} />
<p className={"text-xs text-muted-foreground text-right"}>{formData.value?.content.length}
/2000</p></div>
<div className={"space-y-2"}><Label >参会人员</Label>
<div className={"flex flex-wrap gap-2"}>{(participantOptions.value)?.map((person) => (<Button key={person.id} variant={isParticipantSelected(person.id) ? 'default' : 'outline'} size={"sm"} onClick={(e) => { handleParticipantToggle(person.id) }}>{person.name}</Button>))}</div>
<p className={"text-xs text-muted-foreground"}>已选择 
{formData.value?.participantIds.length}
 人</p></div>
<div className={"space-y-2"}><Label >会议附件</Label>
<FileUpload onUpload={handleFileUpload} />
<p className={"text-xs text-muted-foreground"}>支持多种文件类型，单个文件不超过 10MB</p>
{formData.value?.attachments.length > 0 ? (<div className={"space-y-2 mt-3"}>{(formData.value?.attachments)?.map((file, index) => (<div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-md"} key={index}><FileText className={"w-5 h-5 text-gray-400"} />
<span className={"flex-1 text-sm"}>{file.name}</span>
<span className={"text-xs text-muted-foreground"}>{(file.size / 1024).toFixed(1)}
 KB</span>
<Button className={"text-red-500"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveAttachment(index) }}> 删除 </Button></div>))}</div>) : null}</div>
<div className={"flex gap-3 pt-4"}><Button disabled={submitLoading.value} onClick={handleSubmit}> 立即创建 </Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
