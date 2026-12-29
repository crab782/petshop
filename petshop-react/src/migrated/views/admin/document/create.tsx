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
import { getRouter, getRoute } from '@/migration/compat/router'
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
const router = getRouter()
const route = getRoute()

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
<Card ><CardContent className={"pt-6"}><div className={"text-center py-10 text-gray-500"}>加载中...</div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
