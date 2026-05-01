<template>
  <div class="p-5">
    <Card class="min-h-[600px]">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>在线编辑器</CardTitle>
        <div class="flex gap-2">
          <div class="flex border rounded-md overflow-hidden">
            <Button
              :variant="editorMode === 'document' ? 'default' : 'ghost'"
              class="rounded-none"
              @click="switchMode('document')"
            >
              文档编辑
            </Button>
            <Button
              :variant="editorMode === 'image' ? 'default' : 'ghost'"
              class="rounded-none border-l"
              @click="switchMode('image')"
            >
              图片编辑
            </Button>
          </div>
          <Button :disabled="saving" @click="saveDocument">
            {{ saving ? '保存中...' : '保存' }}
          </Button>
          <Button variant="outline" @click="exportDocument">导出</Button>
        </div>
      </CardHeader>

      <CardContent>
        <div v-if="editorMode === 'document'" class="space-y-4">
          <Input
            v-model="documentTitle"
            placeholder="请输入文档标题"
          />
          <Select v-model="documentType">
            <SelectTrigger class="w-48">
              <SelectValue placeholder="选择文档类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="txt">文本文档</SelectItem>
              <SelectItem value="docx">Word文档</SelectItem>
              <SelectItem value="pdf">PDF文档</SelectItem>
            </SelectContent>
          </Select>
          <textarea
            v-model="documentContent"
            rows="20"
            placeholder="请输入文档内容"
            class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div v-else class="space-y-4">
          <div 
            class="border-2 border-dashed rounded-lg h-[400px] flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden"
            @click="$refs.imageInput?.click()"
          >
            <img v-if="imageUrl" :src="imageUrl" class="w-full h-full object-contain" />
            <div v-else class="text-center text-muted-foreground">
              <Plus class="h-8 w-8 mx-auto mb-2" />
              <p>点击上传图片</p>
            </div>
            <input
              ref="imageInput"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleImageSelect"
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>宽度</Label>
              <Input type="number" v-model="imageWidth" :min="100" :max="4000" />
            </div>
            <div class="space-y-2">
              <Label>高度</Label>
              <Input type="number" v-model="imageHeight" :min="100" :max="4000" />
            </div>
            <div class="space-y-2">
              <Label>滤镜</Label>
              <Select v-model="imageFilter">
                <SelectTrigger>
                  <SelectValue placeholder="选择滤镜" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">无</SelectItem>
                  <SelectItem value="grayscale">黑白</SelectItem>
                  <SelectItem value="sepia">复古</SelectItem>
                  <SelectItem value="blur">模糊</SelectItem>
                  <SelectItem value="brightness">亮度</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>透明度: {{ imageOpacity }}%</Label>
              <input
                type="range"
                v-model="imageOpacity"
                min="0"
                max="100"
                class="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
          <Button @click="applyImageEdits">应用修改</Button>
        </div>

        <div class="mt-8 pt-6 border-t">
          <h4 class="text-sm font-medium mb-4 text-center text-muted-foreground">编辑历史</h4>
          <div class="space-y-4">
            <div
              v-for="history in editHistory"
              :key="history.version"
              class="relative pl-6 pb-4 border-l-2 border-muted last:border-l-0 last:pb-0"
            >
              <div class="absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full" />
              <div class="text-xs text-muted-foreground mb-1">{{ history.modifiedAt }}</div>
              <Card class="p-4">
                <p class="text-sm mb-1">版本: {{ history.version }}</p>
                <p class="text-sm text-muted-foreground mb-2">操作: {{ history.operation }}</p>
                <Button size="sm" variant="outline" :disabled="restoring" @click="restoreVersion(history.version)">
                  {{ restoring ? '恢复中...' : '恢复此版本' }}
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import axios from 'axios'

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
</script>
