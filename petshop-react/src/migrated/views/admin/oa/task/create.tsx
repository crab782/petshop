// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/task/create.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { createTask, type TaskPriority, type TaskType } from '@/api/admin/oa/task'
import { ArrowLeft, X, FileText } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/ui/file-upload'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)

const formData = ref({
  title: '',
  description: '',
  type: 'daily' as TaskType,
  priority: 'medium' as TaskPriority,
  assigneeId: 0,
  dueDate: '',
  startDate: '',
  estimatedHours: 0,
  tags: [] as string[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const tagInput = ref('')

const typeOptions = [
  { value: 'daily', label: '日常工作' },
  { value: 'project', label: '项目任务' },
  { value: 'temporary', label: '临时任务' },
  { value: 'meeting', label: '会议任务' },
  { value: 'document', label: '文档任务' },
  { value: 'other', label: '其他' }
]

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const assigneeOptions = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
  { id: 5, name: '钱七' }
])

const handleStartTimeChange = (value: string) => {
  if (value && formData.value.dueDate) {
    const start = new Date(value).getTime()
    const due = new Date(formData.value.dueDate).getTime()
    if (start >= due) {
      formData.value.startDate = ''
      toast.warning('开始时间必须早于截止日期')
    }
  }
}

const handleDueDateChange = (value: string) => {
  if (value && formData.value.startDate) {
    const start = new Date(formData.value.startDate).getTime()
    const due = new Date(value).getTime()
    if (start >= due) {
      formData.value.dueDate = ''
      toast.warning('截止日期必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formData.value.title.trim()) {
    toast.warning('请输入任务标题')
    return
  }
  if (!formData.value.assigneeId) {
    toast.warning('请选择执行人')
    return
  }
  if (!formData.value.dueDate) {
    toast.warning('请选择截止日期')
    return
  }

  submitLoading.value = true
  try {
    await createTask({
      title: formData.value.title,
      description: formData.value.description,
      type: formData.value.type,
      priority: formData.value.priority,
      assigneeId: formData.value.assigneeId,
      dueDate: formData.value.dueDate,
      startDate: formData.value.startDate,
      estimatedHours: formData.value.estimatedHours || undefined,
      tags: formData.value.tags,
      attachments: formData.value.attachments
    })
    toast.success('任务创建成功')
    router.push('/admin/oa/task')
  } catch (error) {
    toast.error('任务创建失败')
    console.error('Error creating task:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleAddTag = () => {
  if (tagInput.value.trim() && !formData.value.tags.includes(tagInput.value.trim())) {
    formData.value.tags.push(tagInput.value.trim())
    tagInput.value = ''
  }
}

const handleRemoveTag = (tag: string) => {
  formData.value.tags = formData.value.tags.filter(t => t !== tag)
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

const getPriorityColor = (priority: string) => {
  const map: Record<string, string> = {
    low: 'bg-gray-400',
    medium: 'bg-blue-500',
    high: 'bg-yellow-500',
    urgent: 'bg-red-500'
  }
  return map[priority] || 'bg-gray-400'
}

onMounted(() => {
})

    return { __jsx: () => (
<div className={"vs-lgfcx5 p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={"/admin/oa/task"}>任务管理</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>创建任务</span></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >创建任务</CardTitle>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></CardHeader>
<CardContent ><div className={"space-y-6 max-w-3xl"}><div className={"space-y-2"}><Label htmlFor={"title"}>任务标题 
<span className={"text-red-500"}>*</span></Label>
<Input id={"title"} value={formData.value?.title ?? ''} onChange={(e) => { formData.value.title = e.target?.value ?? e }} placeholder={"请输入任务标题"} maxLength={"200"} />
<p className={"text-xs text-muted-foreground text-right"}>{formData.value?.title.length}
/200</p></div>
<div className={"space-y-2"}><Label >任务类型</Label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择任务类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >优先级 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.value?.priority} onValueChange={(v) => { formData.value.priority = v }}><SelectTrigger ><SelectValue placeholder={"请选择优先级"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}><div className={"flex items-center gap-2"}><span className={cn("", ['w-2 h-2 rounded-full', getPriorityColor(item.value)])} />
 
{item.label}</div></SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >执行人 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.value?.assigneeId} onValueChange={(v) => { formData.value.assigneeId = v }}><SelectTrigger ><SelectValue placeholder={"请选择执行人"} /></SelectTrigger>
<SelectContent >{(assigneeOptions.value)?.map((person) => (<SelectItem key={person.id} value={person.id}>{person.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始时间</Label>
<Input type={"datetime-local"} value={formData.value?.startDate ?? ''} onChange={(e) => { formData.value.startDate = e.target?.value ?? e }} onChange={(e) => { handleStartTimeChange(formData.value?.startDate) }} /></div>
<div className={"space-y-2"}><Label >截止日期 
<span className={"text-red-500"}>*</span></Label>
<Input type={"datetime-local"} value={formData.value?.dueDate ?? ''} onChange={(e) => { formData.value.dueDate = e.target?.value ?? e }} onChange={(e) => { handleDueDateChange(formData.value?.dueDate) }} /></div>
<div className={"space-y-2"}><Label >预计工时</Label>
<div className={"flex items-center gap-2"}><Input className={"w-40"} type={"number"} value={formData.value?.estimatedHours ?? ''} onChange={(e) => { formData.value.estimatedHours = e.target?.value ?? e }} min={0} max={1000} step={0.5} />
<span className={"text-sm text-muted-foreground"}>小时</span></div></div>
<div className={"space-y-2"}><Label >任务描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入任务描述"} rows={"6"} maxLength={"2000"} />
<p className={"text-xs text-muted-foreground text-right"}>{formData.value?.description.length}
/2000</p></div>
<div className={"space-y-2"}><Label >标签</Label>
<div className={"flex flex-wrap gap-2 mb-2"}>{(formData.value?.tags)?.map((tag) => (<Badge className={"cursor-pointer"} key={tag} variant={"secondary"} onClick={(e) => { handleRemoveTag(tag) }}>{tag}
 
<X className={"w-3 h-3 ml-1"} /></Badge>))}</div>
{formData.value?.tags.length < 10 ? (<div className={"flex gap-2"}><Input className={"w-48"} value={tagInput.value ?? ''} onChange={(e) => { tagInput.value = e.target?.value ?? e }} placeholder={"输入标签后按回车"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleAddTag)(e) }} />
<Button variant={"outline"} size={"sm"} onClick={handleAddTag}>添加</Button></div>) : null}</div>
<div className={"space-y-2"}><Label >任务附件</Label>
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
