// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/approvals/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef, __compatRefs } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Upload, FileText } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CreateApprovalData, Staff } from '@/api/oa'
import { createApproval, getStaffList } from '@/api/oa'

export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
const fileInput = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */
const $refs = __compatRefs({ get fileInput() { return fileInput } })










const router = useRouter()
const submitting = ref(false)

const formData = reactive<CreateApprovalData>({
  type: '',
  name: '',
  reason: '',
  attachments: [],
  nodes: []
})

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

const staffList = ref<Staff[]>([])
const attachmentFiles = ref<File[]>([])

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const addNode = () => {
  formData.nodes.push({ approverId: 0 })
}

const removeNode = (index: number) => {
  formData.nodes.splice(index, 1)
}

const handleFileUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    for (const file of Array.from(input.files)) {
      attachmentFiles.value.push(file)
      if (!formData.attachments) formData.attachments = []
      formData.attachments.push(file.name)
    }
    toast.success(`已添加 ${input.files.length} 个文件`)
  }
}

const removeAttachment = (index: number) => {
  if (formData.attachments) {
    formData.attachments.splice(index, 1)
    attachmentFiles.value.splice(index, 1)
  }
}

const submitForm = async () => {
  if (!formData.type || !formData.name || !formData.reason) {
    toast.error('请填写必填项')
    return
  }
  
  if (formData.nodes.length === 0) {
    toast.warning('请至少添加一个审批节点')
    return
  }
  
  submitting.value = true
  try {
    await createApproval(formData)
    toast.success('创建审批成功')
    router.push('/merchant/oa/approvals')
  } catch (error) {
    console.error('创建审批失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  getStaffListData()
})

    return { __jsx: () => (
<div className={"vs-nfzyq9 approval-create max-w-3xl mx-auto"}><Card ><CardHeader ><div className={"flex items-center gap-4"}><Button className={"flex items-center gap-2"} variant={"ghost"} onClick={goBack}><ArrowLeft className={"w-4 h-4"} />
 返回 </Button>
<h2 className={"text-xl font-semibold flex-1"}>创建审批</h2></div></CardHeader>
<CardContent ><div className={"space-y-6 max-w-xl"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>审批类型 
<span className={"text-red-500"}>*</span></label>
<Select value={formData.type} onValueChange={(v) => { formData.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择审批类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审批名称 
<span className={"text-red-500"}>*</span></label>
<input className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} value={formData.name ?? ''} onChange={(e) => { formData.name = e.target.value }} placeholder={"请输入审批名称"} maxLength={"100"} />
<div className={"text-xs text-muted-foreground text-right"}>{formData.name?.length || 0}
/100</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>申请原因 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-ring"} value={formData.reason ?? ''} onChange={(e) => { formData.reason = e.target.value }} placeholder={"请输入申请原因"} maxLength={"1000"} />
<div className={"text-xs text-muted-foreground text-right"}>{formData.reason?.length || 0}
/1000</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>附件上传</label>
<div className={"border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"} onClick={(e) => { $refs.fileInput?.click() }}><Upload className={"w-8 h-8 mx-auto mb-2 text-muted-foreground"} />
<div className={"text-sm text-muted-foreground"}>将文件拖到此处，或
<em className={"text-primary"}>点击上传</em></div>
<div className={"text-xs text-muted-foreground mt-1"}>只能上传 jpg/png/pdf 文件，且不超过 10MB</div>
<input className={"hidden"} ref={__bindRef(fileInput)} type={"file"} multiple={true} accept={".jpg,.jpeg,.png,.pdf"} onChange={handleFileUpload} /></div>
{formData.attachments && formData.attachments.length > 0 ? (<div className={"space-y-2"}>{(formData.attachments)?.map((file, index) => (<div className={"flex items-center justify-between p-3 bg-muted rounded-md"} key={index}><div className={"flex items-center gap-2"}><FileText className={"w-4 h-4 text-muted-foreground"} />
<span className={"text-sm"}>{file}</span></div>
<Button className={"text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { removeAttachment(index) }}><Trash2 className={"w-4 h-4"} /></Button></div>))}</div>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审批节点配置</label>
<div className={"space-y-3"}>{(formData.nodes)?.map((node, index) => (<div className={"flex items-center gap-3 p-3 bg-muted rounded-md"} key={index}><span className={"text-sm font-medium w-16"}>节点 
{index + 1}</span>
<Select value={node.approverId} onValueChange={(v) => { node.approverId = v }}><SelectTrigger className={"flex-1"}><SelectValue placeholder={"请选择审批人"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select>
{formData.nodes.length > 1 ? (<Button className={"text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { removeNode(index) }}><Trash2 className={"w-4 h-4"} /></Button>) : null}</div>))}
<Button className={"flex items-center gap-2"} variant={"outline"} onClick={addNode}><Plus className={"w-4 h-4"} />
 添加节点 </Button></div></div>
<div className={"flex gap-2 pt-4"}><Button onClick={submitForm} loading={submitting.value}>提交审批</Button>
<Button variant={"outline"} onClick={goBack}>取消</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
