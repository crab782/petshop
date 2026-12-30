// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/tasks/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import type { Task, CreateTaskData, Staff } from '@/api/oa'
import { createTask, updateTask, getTaskById, getStaffList } from '@/api/oa'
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

const formData = reactive<CreateTaskData>({
  title: '',
  description: '',
  assigneeId: 0,
  priority: 'medium',
  dueDate: ''
})

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const staffList = ref<Staff[]>([])
const isEdit = ref(false)
const taskId = ref<number | undefined>()

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const getTaskDetail = async (id: number) => {
  loading.value = true
  try {
    const task = await getTaskById(id)
    formData.title = task.title
    formData.description = task.description || ''
    formData.assigneeId = task.assigneeId
    formData.priority = task.priority
    formData.dueDate = task.dueDate.split('T')[0]
  } catch (error) {
    console.error('获取任务详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  const form = formRef.value
  const titleInput = form.querySelector('[name="title"]') as HTMLInputElement
  const descriptionInput = form.querySelector('[name="description"]') as HTMLTextAreaElement
  const assigneeSelect = form.querySelector('[name="assigneeId"]') as HTMLSelectElement
  const prioritySelect = form.querySelector('[name="priority"]') as HTMLSelectElement
  const dueDateInput = form.querySelector('[name="dueDate"]') as HTMLInputElement

  if (!formData.title || formData.title.length < 2 || formData.title.length > 200) {
    toast.error('请输入2到200个字符的任务标题')
    return
  }
  if (!formData.assigneeId) {
    toast.error('请选择负责人')
    return
  }
  if (!formData.priority) {
    toast.error('请选择优先级')
    return
  }
  if (!formData.dueDate) {
    toast.error('请选择截止时间')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && taskId.value) {
      await updateTask(taskId.value, formData as Partial<Task>)
      toast.success('更新成功')
    } else {
      await createTask(formData)
      toast.success('创建成功')
    }
    router.push('/merchant/oa/tasks')
  } catch (error) {
    console.error('提交任务失败:', error)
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
    taskId.value = Number(id)
    await getTaskDetail(taskId.value)
  }
})

    return { __jsx: () => (
<div className={"vs-w4uvjh p-6 max-w-4xl mx-auto"}>{!loading.value ? (<Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl"}>{isEdit.value ? '编辑任务' : '创建任务'}</CardTitle></CardHeader>
<CardContent ><form className={"space-y-6"} ref={__bindRef(formRef)}><div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>任务标题</label>
<Input value={formData.title ?? ''} onChange={(e) => { formData.title = e.target?.value ?? e }} name={"title"} placeholder={"请输入任务标题"} maxLength={"200"} />
<p className={"text-xs text-muted-foreground"}>{formData.title.length}
/200</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px] align-top pt-2"}>任务描述</label>
<textarea className={"flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.description ?? ''} onChange={(e) => { formData.description = e.target.value }} name={"description"} placeholder={"请输入任务描述（选填）"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>负责人</label>
<Select value={formData.assigneeId} onValueChange={(v) => { formData.assigneeId = v }}><SelectTrigger className={"w-full"} name={"assigneeId"}><SelectValue placeholder={"请选择负责人"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={(staff.id as any)}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>优先级</label>
<Select value={formData.priority} onValueChange={(v) => { formData.priority = v }}><SelectTrigger className={"w-full"} name={"priority"}><SelectValue placeholder={"请选择优先级"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>截止时间</label>
<Input className={"w-full"} value={formData.dueDate ?? ''} onChange={(e) => { formData.dueDate = e.target?.value ?? e }} name={"dueDate"} type={"datetime-local"} /></div>
<div className={"flex gap-3"}><Button type={"button"} variant={"default"} loading={submitting.value} onClick={submitForm}>{isEdit.value ? '保存' : '创建'}</Button>
<Button type={"button"} variant={"outline"} onClick={goBack}>取消</Button></div></form></CardContent></Card>) : (<div className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
