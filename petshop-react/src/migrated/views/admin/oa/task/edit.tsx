// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/task/edit.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCompat, ElDatePicker, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElSelect, ElTag, ElUpload } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { getTaskDetail, updateTask, type Task, type TaskPriority, type TaskType } from '@/api/admin/oa/task'
import { ArrowLeft } from '@/migration/compat/icons'
import { useRoute, useRouter } from '@/migration/compat/router'
import './edit.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)

const formData = reactive({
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

const formRef = ref()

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
  { id: 1, name: '张三', department: '技术部' },
  { id: 2, name: '李四', department: '运营部' },
  { id: 3, name: '王五', department: '销售部' },
  { id: 4, name: '赵六', department: '财务部' },
  { id: 5, name: '钱七', department: '人力资源部' }
])

const rules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  assigneeId: [{ required: true, message: '请选择执行人', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择截止日期', trigger: 'change' }]
}

const loadTaskDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('任务 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getTaskDetail(parseInt(id))
    formData.title = data.title
    formData.description = data.description || ''
    formData.type = data.type
    formData.priority = data.priority
    formData.assigneeId = data.assigneeId
    formData.dueDate = data.dueDate
    formData.startDate = data.startDate || ''
    formData.estimatedHours = data.estimatedHours || 0
    formData.tags = data.tags || []
    formData.attachments = data.attachments || []
  } catch (error) {
    ElMessage.error('加载任务详情失败')
    console.error('Error loading task detail:', error)
  } finally {
    loading.value = false
  }
}

const handleStartTimeChange = (value: string) => {
  if (value && formData.dueDate) {
    const start = new Date(value).getTime()
    const due = new Date(formData.dueDate).getTime()
    if (start >= due) {
      formData.startDate = ''
      ElMessage.warning('开始时间必须早于截止日期')
    }
  }
}

const handleDueDateChange = (value: string) => {
  if (value && formData.startDate) {
    const start = new Date(formData.startDate).getTime()
    const due = new Date(value).getTime()
    if (start >= due) {
      formData.dueDate = ''
      ElMessage.warning('截止日期必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    submitLoading.value = true
    try {
      const id = route.query.id as string
      await updateTask(parseInt(id), {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        priority: formData.priority,
        assigneeId: formData.assigneeId,
        dueDate: formData.dueDate,
        startDate: formData.startDate,
        estimatedHours: formData.estimatedHours || undefined,
        tags: formData.tags,
        attachments: formData.attachments
      })
      ElMessage.success('任务更新成功')
      router.push({
        path: '/admin/oa/task/detail',
        query: { id: route.query.id }
      })
    } catch (error) {
      ElMessage.error('任务更新失败')
      console.error('Error updating task:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

const handleTagInput = (value: string) => {
  if (value && !formData.tags.includes(value)) {
    formData.tags.push(value)
  }
}

const handleRemoveTag = (tag: string) => {
  formData.tags = formData.tags.filter(t => t !== tag)
}

const handleRemoveAttachment = (index: number) => {
  formData.attachments.splice(index, 1)
}

onMounted(() => {
  loadTaskDetail()
})

    return { __jsx: () => (
<div className={"vs-mgenbd task-edit"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/task' }}>任务管理</ElBreadcrumbItem>
<ElBreadcrumbItem >编辑任务</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"form-card"} loading={loading.value} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >编辑任务</span>
<ElButton onClick={handleBack}><ElIcon ><ArrowLeft  /></ElIcon>
 返回 </ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={formData} rules={rules} label-width={"120px"}><ElFormItem label={"任务标题"} prop={"title"}><ElInput modelValue={formData.title} onUpdate={(v) => { formData.title = v }} placeholder={"请输入任务标题"} clearable={true} maxLength={"200"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"任务类型"} prop={"type"}><ElSelect modelValue={formData.type} onUpdate={(v) => { formData.type = v }} placeholder={"请选择任务类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(typeOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"优先级"} prop={"priority"}><ElSelect modelValue={formData.priority} onUpdate={(v) => { formData.priority = v }} placeholder={"请选择优先级"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(priorityOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value}><span className={cn("", ['priority-indicator', `priority-${item.value}`])} />
 
{item.label}</ElOption>))}</ElSelect></ElFormItem>
<ElFormItem label={"执行人"} prop={"assigneeId"}><ElSelect modelValue={formData.assigneeId} onUpdate={(v) => { formData.assigneeId = v }} placeholder={"请选择执行人"} filterable={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(assigneeOptions.value)?.map((person) => (<ElOption key={person.id} label={`${person.name} (${person.department})`} value={person.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"开始时间"}><ElDatePicker modelValue={formData.startDate} onUpdate={(v) => { formData.startDate = v }} type={"datetime"} placeholder={"请选择开始时间（可选）"} value-format={"YYYY-MM-DDTHH:mm:ss"} onChange={handleStartTimeChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"截止日期"} prop={"dueDate"}><ElDatePicker modelValue={formData.dueDate} onUpdate={(v) => { formData.dueDate = v }} type={"datetime"} placeholder={"请选择截止日期"} value-format={"YYYY-MM-DDTHH:mm:ss"} onChange={handleDueDateChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"预计工时"}><ElInputNumber modelValue={formData.estimatedHours} onUpdate={(v) => { formData.estimatedHours = v }} min={0} max={1000} step={0.5} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"unit"}>小时</span></ElFormItem>
<ElFormItem label={"任务描述"}><ElInput modelValue={formData.description} onUpdate={(v) => { formData.description = v }} type={"textarea"} placeholder={"请输入任务描述"} rows={6} maxLength={"2000"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"标签"}>{(formData.tags)?.map((tag) => (<ElTag key={tag} closable={true} disableTransitions={false} onClose={(e) => { handleRemoveTag(tag) }} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag}</ElTag>))}
{formData.tags.length < 10 ? (<ElInput className={"input-new-tag"} modelValue={formData.tags[formData.tags.length]} onUpdate={(v) => { formData.tags[formData.tags.length] = v }} placeholder={"输入标签后按回车"} size={"small"} onKeyUp={(e) => { if (e.key !== "Enter") return; handleTagInput(e.target.value); e.target.value = '' }} />) : null}</ElFormItem>
<ElFormItem label={"任务附件"}><ElUpload action={"#"} autoUpload={false} limit={10} onChange={(file) => {
              formData.attachments.push({
                name: file.name,
                url: '#',
                size: file.size,
                type: file.raw?.type || ''
              })
            }} vSlotTip={() => (<><div className={"el-upload__tip"}> 支持多种文件类型，单个文件不超过 10MB </div></>)}><ElButton type={"primary"}>选择文件</ElButton></ElUpload>
{formData.attachments.length > 0 ? (<div className={"attachment-list"}>{(formData.attachments)?.map((file, index) => (<div className={"attachment-item"} key={index}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
<span className={"file-name"}>{file.name}</span>
<span className={"file-size"}>{(file.size / 1024).toFixed(1)}
 KB</span>
<ElButton type={"danger"} size={"small"} onClick={(e) => { handleRemoveAttachment(index) }}> 删除 </ElButton></div>))}</div>) : null}</ElFormItem>
<ElFormItem ><ElButton type={"primary"} loading={submitLoading.value} onClick={handleSubmit}> 保存修改 </ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
