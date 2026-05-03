<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Upload, X, File as FileIcon } from 'lucide-vue-next'
import type { UploadMaterialData } from '@/api/oa'
import { uploadMaterial } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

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
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto">
    <Card class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl">上传资料</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref="formRef" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">资料标题</label>
            <Input
              v-model="formData.title"
              placeholder="请输入资料标题"
              maxlength="200"
            />
            <p class="text-xs text-muted-foreground">{{ (formData.title || '').length }}/200</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">资料分类</label>
            <Select v-model:model-value="formData.category as any">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择资料分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in categoryOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">权限设置</label>
            <Select v-model:model-value="formData.permission as any">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择权限" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in permissionOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <div class="mt-3 rounded-md border bg-muted p-4">
              <p class="text-sm font-medium mb-2">权限说明</p>
              <p class="text-xs text-muted-foreground">公开：所有人可见</p>
              <p class="text-xs text-muted-foreground">内部：仅内部员工可见</p>
              <p class="text-xs text-muted-foreground">私有：仅自己可见</p>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px] align-top pt-2">文件上传</label>
            <div
              class="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors cursor-pointer"
              :class="isDragging ? 'border-primary bg-primary/5' : 'border-border'"
              @dragover="handleDragOver"
              @dragleave="handleDragLeave"
              @drop="handleDrop"
              @click="fileInputRef?.click()"
            >
              <input
                ref="fileInputRef"
                type="file"
                class="hidden"
                multiple
                @change="handleFileSelect"
              />
              <Upload class="h-10 w-10 text-muted-foreground mx-auto" />
              <p class="mt-2 text-sm text-muted-foreground">
                将文件拖到此处，或<em class="text-primary">点击上传</em>
              </p>
              <p class="mt-1 text-xs text-muted-foreground">
                支持各种文件格式，单个文件不超过 100MB
              </p>
            </div>

            <div v-if="fileList.length > 0" class="space-y-2 mt-4">
              <div
                v-for="(file, index) in fileList"
                :key="index"
                class="flex items-center justify-between rounded-md border bg-muted p-3"
              >
                <div class="flex items-center gap-3">
                  <FileIcon class="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p class="text-sm font-medium">{{ file.name }}</p>
                    <p class="text-xs text-muted-foreground">{{ formatFileSize(file.size) }}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" class="text-destructive" @click="removeFile(index)">
                  <X class="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div v-if="uploadProgress > 0 && uploadProgress < 100" class="space-y-2">
            <div class="flex justify-between text-sm">
              <span>上传进度</span>
              <span>{{ uploadProgress }}%</span>
            </div>
            <div class="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                class="h-full bg-primary transition-all duration-300"
                :style="{ width: uploadProgress + '%' }"
              />
            </div>
          </div>

          <div class="flex gap-3">
            <Button type="button" variant="default" :loading="submitting" @click="submitForm">
              上传
            </Button>
            <Button type="button" variant="outline" @click="goBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
