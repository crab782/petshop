// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/ToolSelector.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, markRaw } from '@/migration/compat'
import { toast } from 'sonner'
import { RefreshCw, Edit, FileText, Video } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import axios from 'axios'
import { OnlineEditor } from '@/components/integration/OnlineEditor'
import { DocCollaboration } from '@/components/integration/DocCollaboration'
import { VideoEditor } from '@/components/integration/VideoEditor'
import { DynamicComponent } from '@/migration/compat/jsx'



export const ToolSelector = ToolSelectorPage
export default function ToolSelectorPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const availableTools = ref<any[]>([
  {
    key: 'editor:online',
    name: '在线编辑器',
    description: '文档和图片在线编辑工具',
    icon: Edit,
    available: true,
    component: markRaw(OnlineEditor)
  },
  {
    key: 'collaboration:doc',
    name: '文档协作',
    description: '多人实时协作编辑工具',
    icon: FileText,
    available: true,
    component: markRaw(DocCollaboration)
  },
  {
    key: 'video:editor',
    name: '视频剪辑',
    description: '在线视频剪辑和编辑工具',
    icon: Video,
    available: true,
    component: markRaw(VideoEditor)
  }
])
const selectedTools = ref<any[]>([])
const showToolDialog = ref(false)
const currentTool = ref<any>(null)

const refreshTools = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/integration/tool/available')
    
    if (response.data.success) {
      const availableKeys = response.data.data
      
      availableTools.value.forEach(tool => {
        tool.available = availableKeys.includes(tool.key)
      })
      
      toast.success('工具状态已更新')
    }
  } catch (error: any) {
    toast.error('刷新工具状态失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const selectTool = (tool: any) => {
  if (!tool.available) {
    toast.warning('该工具当前不可用')
    return
  }
  
  const exists = selectedTools.value.find(t => t.key === tool.key)
  if (exists) {
    currentTool.value = tool
    showToolDialog.value = true
    return
  }
  
  selectedTools.value.push(tool)
  currentTool.value = tool
  showToolDialog.value = true
  toast.success('已选择工具: ' + tool.name)
}

const removeTool = (tool: any) => {
  const index = selectedTools.value.findIndex(t => t.key === tool.key)
  if (index > -1) {
    selectedTools.value.splice(index, 1)
    toast.info('已移除工具: ' + tool.name)
  }
}

onMounted(() => {
  refreshTools()
})

    return { __jsx: () => (
<div className={"vs-88c658 p-5"}><Card className={"min-h-[600px"}><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle >工具集成中心</CardTitle>
<Button variant={"outline"} loading={loading.value} onClick={refreshTools}><RefreshCw className={"h-4 w-4 mr-2"} />
 刷新 </Button></CardHeader>
<CardContent className={"space-y-6"}><div className={"grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4"}>{(availableTools.value)?.map((tool) => (<Card key={tool.key} onClick={(e) => { selectTool(tool) }} className={cn("", cn(
              'cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
              !tool.available && 'opacity-60 cursor-not-allowed hover:translate-y-0 hover:shadow-none'
            ))}><CardContent className={"pt-6 text-center"}><div className={"flex justify-center mb-4 text-primary"}><DynamicComponent className={"h-12 w-12"} is={tool.icon} /></div>
<h3 className={"text-base font-medium mb-2"}>{tool.name}</h3>
<p className={"text-sm text-muted-foreground mb-3"}>{tool.description}</p>
<Badge variant={tool.available ? 'default' : 'secondary'}>{tool.available ? '可用' : '不可用'}</Badge></CardContent></Card>))}</div>
<div className={"border-t pt-6"}><h3 className={"text-sm font-medium mb-4"}>已选工具</h3>
{selectedTools.value?.length > 0 ? (<div className={"flex flex-wrap gap-2"}>{(selectedTools.value)?.map((tool) => (<Badge className={"flex items-center gap-2 py-2 px-3 cursor-pointer hover:bg-muted"} key={tool.key} variant={"outline"}><DynamicComponent className={"h-4 w-4"} is={tool.icon} />
 
{tool.name}
 
<button className={"ml-1 hover:text-destructive"} onClick={(e) => { e.stopPropagation(); removeTool(tool) }}> × </button></Badge>))}</div>) : (<div className={"flex flex-col items-center justify-center py-8 text-muted-foreground"}><FileText className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p className={"text-sm"}>暂未选择任何工具</p></div>)}
null</div></CardContent></Card>
<Dialog open={showToolDialog.value} onOpenChange={(e) => { showToolDialog.value = e }}><DialogContent className={"max-w-[90vw] max-h-[85vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{currentTool.value?.name}</DialogTitle></DialogHeader>
{currentTool.value ? (<DynamicComponent is={currentTool.value?.component} key={currentTool.value?.key} />) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
