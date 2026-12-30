// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/document/create.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  createDocument,
  updateDocument,
  getDocumentDetail,
  type Document
} from '@/api/admin/oa'
import { useRouter, useRoute } from '@/migration/compat/router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/ui/file-upload'
import { X, FileText } from '@/migration/compat/icons'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const currentId = ref<number | null>(null)

const formData = ref({
  title: '',
  type: '',
  secretLevel: 'public',
  priority: 'normal',
  content: '',
  readScope: [] as number[],
  tags: [] as string[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const tagInput = ref('')

const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '制度' },
  { value: 'report', label: '报告' },
  { value: 'circular', label: '通报' },
  { value: 'decision', label: '决定' },
  { value: 'other', label: '其他' }
]

const secretLevelOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'confidential', label: '机密' },
  { value: 'secret', label: '秘密' },
  { value: 'top_secret', label: '绝密' }
]

const priorityOptions = [
  { value: 'normal', label: '普通' },
  { value: 'urgent', label: '紧急' },
  { value: 'very_urgent', label: '特急' }
]

const readScopeOptions = [
  { value: 1, label: '全体员工' },
  { value: 2, label: '管理层' },
  { value: 3, label: '财务部' },
  { value: 4, label: '人事部' },
  { value: 5, label: '技术部' },
  { value: 6, label: '销售部' }
]

const loadDocument = async () => {
  const id = route.query.id as string
  if (!id) {
    isEdit.value = false
    return
  }

  isEdit.value = true
  currentId.value = parseInt(id)
  loading.value = true

  try {
    const data = await getDocumentDetail(currentId.value)
    formData.value = {
      title: data.title,
      type: data.type,
      secretLevel: data.secretLevel,
      priority: data.priority,
      content: data.content,
      readScope: data.readScope || [],
      tags: data.tags || [],
      attachments: data.attachments?.map(a => ({
        name: a.name,
        url: a.url,
        size: a.size,
        type: a.type
      })) || []
    }
  } catch (error) {
    toast.error('加载公文详情失败')
  } finally {
    loading.value = false
  }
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
  toast.success(`文件 ${file.name} 上传成功`)
}

const handleRemoveAttachment = (index: number) => {
  formData.value.attachments.splice(index, 1)
}

const handleScopeToggle = (value: number) => {
  const index = formData.value.readScope.indexOf(value)
  if (index > -1) {
    formData.value.readScope.splice(index, 1)
  } else {
    formData.value.readScope.push(value)
  }
}

const isScopeSelected = (value: number) => {
  return formData.value.readScope.includes(value)
}

const handleSubmit = async () => {
  if (!formData.value.title.trim()) {
    toast.warning('请输入公文标题')
    return
  }
  if (!formData.value.type) {
    toast.warning('请选择公文类型')
    return
  }
  if (!formData.value.content.trim()) {
    toast.warning('请输入公文内容')
    return
  }

  submitLoading.value = true

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateDocument(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await createDocument(formData.value)
      toast.success('创建成功')
    }
    router.push('/admin/document')
  } catch (error) {
    toast.error('保存失败')
  } finally {
    submitLoading.value = false
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  loadDocument()
})

    return { __jsx: () => (
<div className={"vs-3nlj40 p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={"/admin/document"}>公文管理</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>{isEdit.value ? '编辑公文' : '创建公文'}</span></div>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"text-center py-10 text-gray-500"}>加载中...</div>) : (<div className={"space-y-6 max-w-3xl"}><div className={"space-y-2"}><Label htmlFor={"title"}>公文标题 
<span className={"text-red-500"}>*</span></Label>
<Input id={"title"} value={formData.value?.title ?? ''} onChange={(e) => { formData.value.title = e.target?.value ?? e }} placeholder={"请输入公文标题"} maxLength={"200"} />
<p className={"text-xs text-muted-foreground text-right"}>{formData.value?.title.length}
/200</p></div>
<div className={"space-y-2"}><Label >公文类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择公文类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >密级</Label>
<Select value={formData.value?.secretLevel} onValueChange={(v) => { formData.value.secretLevel = v }}><SelectTrigger ><SelectValue placeholder={"请选择密级"} /></SelectTrigger>
<SelectContent >{(secretLevelOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >紧急程度</Label>
<Select value={formData.value?.priority} onValueChange={(v) => { formData.value.priority = v }}><SelectTrigger ><SelectValue placeholder={"请选择紧急程度"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"space-y-2"}><Label >阅读范围</Label>
<div className={"flex flex-wrap gap-2"}>{(readScopeOptions)?.map((option) => (<Button key={option.value} variant={isScopeSelected(option.value) ? 'default' : 'outline'} size={"sm"} onClick={(e) => { handleScopeToggle(option.value) }}>{option.label}</Button>))}</div></div>
<div className={"space-y-2"}><Label >标签</Label>
<div className={"flex flex-wrap gap-2 mb-2"}>{(formData.value?.tags)?.map((tag) => (<Badge className={"cursor-pointer"} key={tag} variant={"secondary"} onClick={(e) => { handleRemoveTag(tag) }}>{tag}
 
<X className={"w-3 h-3 ml-1"} /></Badge>))}</div>
<div className={"flex gap-2"}><Input className={"w-64"} value={tagInput.value ?? ''} onChange={(e) => { tagInput.value = e.target?.value ?? e }} placeholder={"输入标签后按 Enter 键添加"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleAddTag)(e) }} />
<Button variant={"outline"} size={"sm"} onClick={handleAddTag}>添加</Button></div></div>
<div className={"space-y-2"}><Label >公文内容 
<span className={"text-red-500"}>*</span></Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.value?.content ?? ''} onChange={(e) => { formData.value.content = e.target.value }} placeholder={"请输入公文内容"} rows={"15"} maxLength={"10000"} />
<p className={"text-xs text-muted-foreground text-right"}>{formData.value?.content.length}
/10000</p></div>
<div className={"space-y-2"}><Label >附件</Label>
<FileUpload onUpload={handleFileUpload} />
<p className={"text-xs text-muted-foreground"}>支持 pdf, doc, docx, xls, xlsx, jpg, png 等格式，文件大小不超过 10MB</p>
{formData.value?.attachments.length > 0 ? (<div className={"space-y-2 mt-3"}>{(formData.value?.attachments)?.map((file, index) => (<div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-md"} key={index}><FileText className={"w-5 h-5 text-gray-400"} />
<span className={"flex-1 text-sm"}>{file.name}</span>
<span className={"text-xs text-muted-foreground"}>{(file.size / 1024).toFixed(1)}
 KB</span>
<Button className={"text-red-500"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveAttachment(index) }}> 删除 </Button></div>))}</div>) : null}</div>
<div className={"flex gap-3 pt-4"}><Button disabled={submitLoading.value} onClick={handleSubmit}>{isEdit.value ? '保存修改' : '创建公文'}</Button>
<Button variant={"outline"} onClick={handleCancel}>取消</Button></div></div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
