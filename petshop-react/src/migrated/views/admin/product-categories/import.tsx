// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-categories/import.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { useRouter } from '@/migration/compat/router'
import { ArrowLeft, Upload, Download, FileText, Check, X, AlertCircle } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

export const Import = ImportPage
export default function ImportPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const fileList = ref<any[]>([])
const uploading = ref(false)
const uploadProgress = ref(0)
const importResult = ref<any>(null)
const resultDialogVisible = ref(false)

const handleBack = () => {
  router.push({ path: '/admin/product-categories' })
}

const handleDownloadTemplate = () => {
  const link = document.createElement('a')
  link.href = '/templates/product-categories-import-template.xlsx'
  link.download = '商品类目导入模板.xlsx'
  link.click()
  toast.success('模板下载成功')
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    const file = files[0]
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
    if (!isExcel) {
      toast.error('请上传 Excel 文件（.xlsx 或 .xls）')
      return
    }
    fileList.value = [file]
  }
}

const handleRemoveFile = () => {
  fileList.value = []
  const fileInput = document.getElementById('file-upload') as HTMLInputElement
  if (fileInput) {
    fileInput.value = ''
  }
}

const handleUpload = async () => {
  if (fileList.value.length === 0) {
    toast.warning('请先选择要上传的文件')
    return
  }

  uploading.value = true
  uploadProgress.value = 0
  importResult.value = null

  const formData = new FormData()
  formData.append('file', fileList.value[0])

  try {
    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += 10
      }
    }, 200)

    const response = await fetch('/api/admin/product-categories/import', {
      method: 'POST',
      body: formData
    })

    clearInterval(progressInterval)
    uploadProgress.value = 100

    const result = await response.json()
    
    if (result.code === 200) {
      importResult.value = result.data
      resultDialogVisible.value = true
      toast.success('导入完成')
    } else {
      toast.error(result.message || '导入失败')
    }
  } catch (error: any) {
    toast.error(error.message || '上传失败，请重试')
    console.error('Upload error:', error)
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

const handleCloseResult = () => {
  resultDialogVisible.value = false
  router.push({ path: '/admin/product-categories' })
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

    return { __jsx: () => (
<div className={"vs-ujudhy p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>商品类目导入</h2></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2 space-y-6"}><Card ><CardHeader ><CardTitle >上传文件</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={cn("border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary transition-colors", { 'border-primary bg-primary/5': fileList.value?.length > 0 })}>{fileList.value?.length === 0 ? (<div ><Upload className={"h-12 w-12 mx-auto text-muted-foreground mb-4"} />
<p className={"text-muted-foreground mb-2"}>将文件拖到此处，或点击上传</p>
<p className={"text-sm text-muted-foreground"}>只能上传 xlsx/xls 文件，且不超过 5MB</p>
<input className={"hidden"} id={"file-upload"} type={"file"} accept={".xlsx,.xls"} onChange={handleFileChange} />
<Button className={"mt-4"} variant={"outline"} onClick={(e) => { document.getElementById('file-upload')?.click() }}> 选择文件 </Button></div>) : (<div className={"flex items-center justify-center gap-4"}><FileText className={"h-8 w-8 text-primary"} />
<div className={"text-left"}><p className={"font-medium"}>{fileList.value[0].name}</p>
<p className={"text-sm text-muted-foreground"}>{formatFileSize(fileList.value[0].size)}</p></div>
<Button variant={"ghost"} size={"sm"} onClick={handleRemoveFile}><X className={"h-4 w-4"} /></Button></div>)}
null</div>
{uploading.value ? (<div className={"space-y-2"}><div className={"flex justify-between text-sm"}><span >上传中...</span>
<span >{uploadProgress.value}
%</span></div>
<div className={"w-full bg-muted rounded-full h-2"}><div className={"bg-primary h-2 rounded-full transition-all duration-200"} style={[{ width: uploadProgress.value + '%' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></div>) : null}
<div className={"flex gap-3"}><Button disabled={uploading.value || fileList.value?.length === 0} onClick={handleUpload}><Upload className={"h-4 w-4 mr-2"} />
 
{uploading.value ? '导入中...' : '开始导入'}</Button>
<Button variant={"outline"} onClick={handleDownloadTemplate}><Download className={"h-4 w-4 mr-2"} />
 下载导入模板 </Button></div></div></CardContent></Card></div>
<div className={"space-y-6"}><Card ><CardHeader ><CardTitle >导入说明</CardTitle></CardHeader>
<CardContent ><ul className={"space-y-3 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary font-bold"}>1.</span>
<span >下载导入模板，按照模板格式填写类目数据</span></li>
<li className={"flex items-start gap-2"}><span className={"text-primary font-bold"}>2.</span>
<span >类目名称为必填项，父类目 ID 用于建立层级关系</span></li>
<li className={"flex items-start gap-2"}><span className={"text-primary font-bold"}>3.</span>
<span >排序值越大，显示顺序越靠前</span></li>
<li className={"flex items-start gap-2"}><span className={"text-primary font-bold"}>4.</span>
<span >状态列填写"启用"或"禁用"</span></li>
<li className={"flex items-start gap-2"}><span className={"text-primary font-bold"}>5.</span>
<span >上传文件大小不超过 5MB</span></li>
<li className={"flex items-start gap-2"}><span className={"text-primary font-bold"}>6.</span>
<span >导入时会自动跳过重复的类目名称</span></li></ul></CardContent></Card>
<Card ><CardHeader ><CardTitle >注意事项</CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}><div className={"flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg"}><AlertCircle className={"h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5"} />
<p className={"text-sm text-yellow-700 dark:text-yellow-300"}>导入操作不可撤销，请谨慎操作</p></div>
<div className={"flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg"}><AlertCircle className={"h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5"} />
<p className={"text-sm text-blue-700 dark:text-blue-300"}>建议先导出现有数据进行备份</p></div></div></CardContent></Card></div></div>
<Dialog open={resultDialogVisible.value} onOpenChange={(v) => { resultDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >导入结果</DialogTitle></DialogHeader>
{importResult.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-3 gap-4"}><div className={"text-center p-4 bg-muted rounded-lg"}><div className={"text-2xl font-bold"}>{importResult.value?.total}</div>
<div className={"text-sm text-muted-foreground"}>总记录数</div></div>
<div className={"text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg"}><div className={"text-2xl font-bold text-green-600"}>{importResult.value?.success}</div>
<div className={"text-sm text-green-600"}>成功导入</div></div>
<div className={"text-center p-4 bg-red-50 dark:bg-red-950 rounded-lg"}><div className={"text-2xl font-bold text-red-600"}>{importResult.value?.failed}</div>
<div className={"text-sm text-red-600"}>导入失败</div></div></div>
{importResult.value?.errors && importResult.value?.errors.length > 0 ? (<div ><h4 className={"font-medium mb-2"}>错误详情</h4>
<div className={"max-h-[200px] overflow-y-auto space-y-2"}>{(importResult.value?.errors)?.map((error, index) => (<div className={"text-sm p-2 bg-red-50 dark:bg-red-950 rounded"} key={index}><span className={"font-medium"}>第 
{error.row}
 行：</span>
<span className={"text-red-600"}>{error.message}</span></div>))}</div></div>) : null}</div>) : null}
<DialogFooter ><Button onClick={handleCloseResult}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
