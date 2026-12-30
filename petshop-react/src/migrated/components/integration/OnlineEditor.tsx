// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/OnlineEditor.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef, __compatRefs } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import axios from 'axios'

export const OnlineEditor = OnlineEditorPage
export default function OnlineEditorPage() {
  const __vm = useCompatSetup(() => {
const imageInput = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */
const $refs = __compatRefs({ get imageInput() { return imageInput } })









const editorMode = ref('document')
const documentTitle = ref('')
const documentType = ref('txt')
const documentContent = ref('')
const imageUrl = ref('')
const imageWidth = ref(800)
const imageHeight = ref(600)
const imageFilter = ref('none')
const imageOpacity = ref(100)
const saving = ref(false)
const restoring = ref(false)
const editHistory = ref<any[]>([])
const sessionId = ref('')

const switchMode = (mode: string) => {
  editorMode.value = mode
}

const createDocument = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'create_document',
      params: {
        documentType: documentType.value,
        title: documentTitle.value,
        content: documentContent.value
      }
    })
    
    if (response.data.success) {
      sessionId.value = response.data.data.sessionId
      toast.success('文档创建成功')
      loadHistory()
    }
  } catch (error: any) {
    toast.error('创建文档失败: ' + error.message)
  }
}

const saveDocument = async () => {
  if (!sessionId.value) {
    await createDocument()
    return
  }
  
  saving.value = true
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'edit_document',
      params: {
        sessionId: sessionId.value,
        content: documentContent.value
      }
    })
    
    if (response.data.success) {
      toast.success('保存成功')
      loadHistory()
    }
  } catch (error: any) {
    toast.error('保存失败: ' + error.message)
  } finally {
    saving.value = false
  }
}

const exportDocument = async () => {
  if (!sessionId.value) {
    toast.warning('请先保存文档')
    return
  }
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'export',
      params: {
        sessionId: sessionId.value,
        format: documentType.value
      }
    })
    
    if (response.data.success) {
      toast.success('导出成功: ' + response.data.data.exportPath)
    }
  } catch (error: any) {
    toast.error('导出失败: ' + error.message)
  }
}

const handleImageSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10
  
  if (!isImage) {
    toast.error('只能上传图片文件!')
    return
  }
  if (!isLt10M) {
    toast.error('图片大小不能超过 10MB!')
    return
  }

  const formData = new FormData()
  formData.append('file', file)
  
  try {
    const uploadResponse = await axios.post('/api/upload', formData)
    imageUrl.value = uploadResponse.data.url
    
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'create_image',
      params: {
        imageUrl: imageUrl.value,
        width: imageWidth.value,
        height: imageHeight.value
      }
    })
    
    if (response.data.success) {
      sessionId.value = response.data.data.sessionId
      toast.success('图片上传成功')
    }
  } catch (error: any) {
    toast.error('上传失败: ' + error.message)
  }
}

const applyImageEdits = async () => {
  if (!sessionId.value) {
    toast.warning('请先上传图片')
    return
  }
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'edit_image',
      params: {
        sessionId: sessionId.value,
        edits: {
          width: imageWidth.value,
          height: imageHeight.value,
          filters: {
            type: imageFilter.value,
            opacity: imageOpacity.value
          }
        }
      }
    })
    
    if (response.data.success) {
      toast.success('修改已应用')
    }
  } catch (error: any) {
    toast.error('应用修改失败: ' + error.message)
  }
}

const loadHistory = async () => {
  if (!sessionId.value) return
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'get_history',
      params: {
        sessionId: sessionId.value
      }
    })
    
    if (response.data.success) {
      editHistory.value = response.data.data.history
    }
  } catch (error: any) {
    console.error('加载历史失败:', error)
  }
}

const restoreVersion = async (version: number) => {
  restoring.value = true
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'restore_version',
      params: {
        sessionId: sessionId.value,
        version: version
      }
    })
    
    if (response.data.success) {
      documentContent.value = response.data.data.content
      toast.success('版本恢复成功')
      loadHistory()
    }
  } catch (error: any) {
    toast.error('恢复版本失败: ' + error.message)
  } finally {
    restoring.value = false
  }
}

onMounted(() => {
  if (sessionId.value) {
    loadHistory()
  }
})

    return { __jsx: () => (
<div className={"vs-q6s4v9 p-5"}><Card className={"min-h-[600px]"}><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle >在线编辑器</CardTitle>
<div className={"flex gap-2"}><div className={"flex border rounded-md overflow-hidden"}><Button className={"rounded-none"} variant={editorMode.value === 'document' ? 'default' : 'ghost'} onClick={(e) => { switchMode('document') }}> 文档编辑 </Button>
<Button className={"rounded-none border-l"} variant={editorMode.value === 'image' ? 'default' : 'ghost'} onClick={(e) => { switchMode('image') }}> 图片编辑 </Button></div>
<Button disabled={saving.value} onClick={saveDocument}>{saving.value ? '保存中...' : '保存'}</Button>
<Button variant={"outline"} onClick={exportDocument}>导出</Button></div></CardHeader>
<CardContent >{editorMode.value === 'document' ? (<div className={"space-y-4"}><Input value={documentTitle.value ?? ''} onChange={(e) => { documentTitle.value = e.target?.value ?? e }} placeholder={"请输入文档标题"} />
<Select value={documentType.value} onValueChange={(v) => { documentType.value = v }}><SelectTrigger className={"w-48"}><SelectValue placeholder={"选择文档类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"txt"}>文本文档</SelectItem>
<SelectItem value={"docx"}>Word文档</SelectItem>
<SelectItem value={"pdf"}>PDF文档</SelectItem></SelectContent></Select>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={documentContent.value ?? ''} onChange={(e) => { documentContent.value = e.target.value }} rows={"20"} placeholder={"请输入文档内容"} /></div>) : (<div className={"space-y-4"}><div className={"border-2 border-dashed rounded-lg h-[400px] flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden"} onClick={(e) => { $refs.imageInput?.click() }}>{imageUrl.value ? (<img className={"w-full h-full object-contain"} src={imageUrl.value} />) : (<div className={"text-center text-muted-foreground"}><Plus className={"h-8 w-8 mx-auto mb-2"} />
<p >点击上传图片</p></div>)}
null
<input className={"hidden"} ref={__bindRef(imageInput)} type={"file"} accept={"image/*"} onChange={handleImageSelect} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >宽度</Label>
<Input type={"number"} value={imageWidth.value ?? ''} onChange={(e) => { imageWidth.value = e.target?.value ?? e }} min={100} max={4000} /></div>
<div className={"space-y-2"}><Label >高度</Label>
<Input type={"number"} value={imageHeight.value ?? ''} onChange={(e) => { imageHeight.value = e.target?.value ?? e }} min={100} max={4000} /></div>
<div className={"space-y-2"}><Label >滤镜</Label>
<Select value={imageFilter.value} onValueChange={(v) => { imageFilter.value = v }}><SelectTrigger ><SelectValue placeholder={"选择滤镜"} /></SelectTrigger>
<SelectContent ><SelectItem value={"none"}>无</SelectItem>
<SelectItem value={"grayscale"}>黑白</SelectItem>
<SelectItem value={"sepia"}>复古</SelectItem>
<SelectItem value={"blur"}>模糊</SelectItem>
<SelectItem value={"brightness"}>亮度</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >透明度: 
{imageOpacity.value}
%</Label>
<input className={"w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"} type={"range"} value={imageOpacity.value ?? ''} onChange={(e) => { imageOpacity.value = e.target.value }} min={"0"} max={"100"} /></div></div>
<Button onClick={applyImageEdits}>应用修改</Button></div>)}
null
<div className={"mt-8 pt-6 border-t"}><h4 className={"text-sm font-medium mb-4 text-center text-muted-foreground"}>编辑历史</h4>
<div className={"space-y-4"}>{(editHistory.value)?.map((history) => (<div className={"relative pl-6 pb-4 border-l-2 border-muted last:border-l-0 last:pb-0"} key={history.version}><div className={"absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full"} />
<div className={"text-xs text-muted-foreground mb-1"}>{history.modifiedAt}</div>
<Card className={"p-4"}><p className={"text-sm mb-1"}>版本: 
{history.version}</p>
<p className={"text-sm text-muted-foreground mb-2"}>操作: 
{history.operation}</p>
<Button size={"sm"} variant={"outline"} disabled={restoring.value} onClick={(e) => { restoreVersion(history.version) }}>{restoring.value ? '恢复中...' : '恢复此版本'}</Button></Card></div>))}</div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
