// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/documents/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import type { Document, CreateDocumentData, Staff } from '@/api/oa'
import { createDocument, updateDocument, getDocumentById, getStaffList } from '@/api/oa'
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

const formData = reactive<CreateDocumentData>({
  title: '',
  type: '',
  content: '',
  readScope: []
})

const rules = {
  title: [
    { required: true, message: '请输入公文标题', trigger: 'blur' },
    { min: 2, max: 255, message: '长度在 2 到 255 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择公文类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入公文内容', trigger: 'blur' }
  ]
}

const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

const staffList = ref<Staff[]>([])
const isEdit = ref(false)
const documentId = ref<number | undefined>()

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const getDocumentDetail = async (id: number) => {
  loading.value = true
  try {
    const doc = await getDocumentById(id)
    formData.title = doc.title
    formData.type = doc.type
    formData.content = doc.content
    formData.readScope = doc.readScope || []
  } catch (error) {
    console.error('获取公文详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.title || formData.title.length < 2 || formData.title.length > 255) {
    toast.error('请输入2到255个字符的公文标题')
    return
  }
  if (!formData.type) {
    toast.error('请选择公文类型')
    return
  }
  if (!formData.content) {
    toast.error('请输入公文内容')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && documentId.value) {
      await updateDocument(documentId.value, formData as Partial<Document>)
      toast.success('更新成功')
    } else {
      await createDocument(formData)
      toast.success('发布成功')
    }
    router.push('/merchant/oa/documents')
  } catch (error) {
    console.error('提交公文失败:', error)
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
    documentId.value = Number(id)
    await getDocumentDetail(documentId.value)
  }
})

    return { __jsx: () => (
<div className={"vs-saeoa1 p-6 max-w-5xl mx-auto"}>{!loading.value ? (<Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl"}>{isEdit.value ? '编辑公文' : '发布公文'}</CardTitle></CardHeader>
<CardContent ><form className={"space-y-6"} ref={__bindRef(formRef)}><div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>公文标题</label>
<Input value={formData.title ?? ''} onChange={(e) => { formData.title = e.target?.value ?? e }} placeholder={"请输入公文标题"} maxLength={"255"} />
<p className={"text-xs text-muted-foreground"}>{(formData.title || '').length}
/255</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>公文类型</label>
<Select value={formData.type} onValueChange={(v) => { formData.type = v }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择公文类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px] align-top pt-2"}>公文内容</label>
<textarea className={"flex min-h-[300px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.content ?? ''} onChange={(e) => { formData.content = e.target.value }} placeholder={"请输入公文内容"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>阅读范围</label>
<Select value={(formData.readScope)} onValueChange={(v) => { (formData.readScope) = v }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择阅读范围（可选）"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={(staff.id as any)}>{staff.name}</SelectItem>))}</SelectContent></Select>
<p className={"text-xs text-muted-foreground"}>不选择则默认为所有人可见</p></div>
<div className={"flex gap-3"}><Button type={"button"} variant={"default"} loading={submitting.value} onClick={submitForm}>{isEdit.value ? '保存' : '发布'}</Button>
<Button type={"button"} variant={"outline"} onClick={goBack}>取消</Button></div></form></CardContent></Card>) : (<div className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
