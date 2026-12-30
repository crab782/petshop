// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/materials/upload.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Upload, X, File as FileIcon } from '@/migration/compat/icons'
import type { UploadMaterialData } from '@/api/oa'
import { uploadMaterial } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

export default function UploadPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const formRef = ref<HTMLFormElement>()

const submitting = ref(false)
const uploadProgress = ref(0)

const formData = reactive<Partial<UploadMaterialData>>({
  title: '',
  category: 'document',
  permission: 'internal'
})

const fileList = ref<File[]>([])

const categoryOptions = [
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'other', label: '其他' }
]

const permissionOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'private', label: '私有' }
]

const fileInputRef = ref<HTMLInputElement>()
const isDragging = ref(false)

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = () => {
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
  if (event.dataTransfer?.files) {
    addFiles(Array.from(event.dataTransfer.files))
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    addFiles(Array.from(target.files))
  }
}

const addFiles = (files: File[]) => {
  files.forEach(file => {
    if (file.size > 100 * 1024 * 1024) {
      toast.error(`${file.name} 文件大小不能超过 100MB`)
      return
    }
    fileList.value.push(file)
  })
}

const removeFile = (index: number) => {
  fileList.value.splice(index, 1)
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.title || formData.title.length < 2 || formData.title.length > 200) {
    toast.error('请输入2到200个字符的资料标题')
    return
  }
  if (!formData.category) {
    toast.error('请选择资料分类')
    return
  }
  if (fileList.value.length === 0) {
    toast.warning('请选择要上传的文件')
    return
  }

  submitting.value = true
  try {
    const uploadFormData = new FormData()
    uploadFormData.append('file', fileList.value[0])
    uploadFormData.append('title', formData.title!)
    uploadFormData.append('category', formData.category!)
    uploadFormData.append('permission', formData.permission || 'internal')

    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += 10
      }
    }, 200)

    await uploadMaterial(uploadFormData)

    clearInterval(progressInterval)
    uploadProgress.value = 100

    toast.success('上传成功')
    router.push('/merchant/oa/materials')
  } catch (error) {
    console.error('上传资料失败:', error)
    uploadProgress.value = 0
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

    return { __jsx: () => (
<div className={"vs-czac5i p-6 max-w-4xl mx-auto"}><Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl"}>上传资料</CardTitle></CardHeader>
<CardContent ><form className={"space-y-6"} ref={__bindRef(formRef)}><div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>资料标题</label>
<Input value={formData.title ?? ''} onChange={(e) => { formData.title = e.target?.value ?? e }} placeholder={"请输入资料标题"} maxLength={"200"} />
<p className={"text-xs text-muted-foreground"}>{(formData.title || '').length}
/200</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>资料分类</label>
<Select value={formData.category} onValueChange={(v) => { formData.category = v }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择资料分类"} /></SelectTrigger>
<SelectContent >{(categoryOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px]"}>权限设置</label>
<Select value={formData.permission} onValueChange={(v) => { formData.permission = v }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择权限"} /></SelectTrigger>
<SelectContent >{(permissionOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<div className={"mt-3 rounded-md border bg-muted p-4"}><p className={"text-sm font-medium mb-2"}>权限说明</p>
<p className={"text-xs text-muted-foreground"}>公开：所有人可见</p>
<p className={"text-xs text-muted-foreground"}>内部：仅内部员工可见</p>
<p className={"text-xs text-muted-foreground"}>私有：仅自己可见</p></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium inline-block w-[120px] align-top pt-2"}>文件上传</label>
<div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={(e) => { fileInputRef.value?.click() }} className={cn("relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors cursor-pointer", isDragging.value ? 'border-primary bg-primary/5' : 'border-border')}><input className={"hidden"} ref={__bindRef(fileInputRef)} type={"file"} multiple={true} onChange={handleFileSelect} />
<Upload className={"h-10 w-10 text-muted-foreground mx-auto"} />
<p className={"mt-2 text-sm text-muted-foreground"}> 将文件拖到此处，或
<em className={"text-primary"}>点击上传</em></p>
<p className={"mt-1 text-xs text-muted-foreground"}> 支持各种文件格式，单个文件不超过 100MB </p></div>
{fileList.value?.length > 0 ? (<div className={"space-y-2 mt-4"}>{(fileList.value)?.map((file, index) => (<div className={"flex items-center justify-between rounded-md border bg-muted p-3"} key={index}><div className={"flex items-center gap-3"}><FileIcon className={"h-5 w-5 text-muted-foreground"} />
<div ><p className={"text-sm font-medium"}>{file.name}</p>
<p className={"text-xs text-muted-foreground"}>{formatFileSize(file.size)}</p></div></div>
<Button className={"text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { removeFile(index) }}><X className={"h-4 w-4"} /></Button></div>))}</div>) : null}</div>
{uploadProgress.value > 0 && uploadProgress.value < 100 ? (<div className={"space-y-2"}><div className={"flex justify-between text-sm"}><span >上传进度</span>
<span >{uploadProgress.value}
%</span></div>
<div className={"w-full h-2 bg-muted rounded-full overflow-hidden"}><div className={"h-full bg-primary transition-all duration-300"} style={[{ width: uploadProgress.value + '%' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></div>) : null}
<div className={"flex gap-3"}><Button type={"button"} variant={"default"} loading={submitting.value} onClick={submitForm}> 上传 </Button>
<Button type={"button"} variant={"outline"} onClick={goBack}>取消</Button></div></form></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
