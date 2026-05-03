<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  createDocument,
  updateDocument,
  getDocumentDetail,
  type Document
} from '@/api/admin/oa'
import { useRouter, useRoute } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/ui/file-upload'
import { X, FileText } from 'lucide-vue-next'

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
</script>

<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <router-link to="/admin/document" class="hover:text-foreground">公文管理</router-link>
      <span>/</span>
      <span class="text-foreground">{{ isEdit ? '编辑公文' : '创建公文' }}</span>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="text-center py-10 text-gray-500">加载中...</div>
        
        <div v-else class="space-y-6 max-w-3xl">
          <div class="space-y-2">
            <Label for="title">公文标题 <span class="text-red-500">*</span></Label>
            <Input
              id="title"
              v-model="formData.title"
              placeholder="请输入公文标题"
              maxlength="200"
            />
            <p class="text-xs text-muted-foreground text-right">{{ formData.title.length }}/200</p>
          </div>

          <div class="space-y-2">
            <Label>公文类型 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择公文类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in typeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>密级</Label>
              <Select v-model="formData.secretLevel">
                <SelectTrigger>
                  <SelectValue placeholder="请选择密级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in secretLevelOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>紧急程度</Label>
              <Select v-model="formData.priority">
                <SelectTrigger>
                  <SelectValue placeholder="请选择紧急程度" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in priorityOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="space-y-2">
            <Label>阅读范围</Label>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="option in readScopeOptions"
                :key="option.value"
                :variant="isScopeSelected(option.value) ? 'default' : 'outline'"
                size="sm"
                @click="handleScopeToggle(option.value)"
              >
                {{ option.label }}
              </Button>
            </div>
          </div>

          <div class="space-y-2">
            <Label>标签</Label>
            <div class="flex flex-wrap gap-2 mb-2">
              <Badge
                v-for="tag in formData.tags"
                :key="tag"
                variant="secondary"
                class="cursor-pointer"
                @click="handleRemoveTag(tag)"
              >
                {{ tag }}
                <X class="w-3 h-3 ml-1" />
              </Badge>
            </div>
            <div class="flex gap-2">
              <Input
                v-model="tagInput"
                placeholder="输入标签后按 Enter 键添加"
                class="w-64"
                @keyup.enter="handleAddTag"
              />
              <Button variant="outline" size="sm" @click="handleAddTag">添加</Button>
            </div>
          </div>

          <div class="space-y-2">
            <Label>公文内容 <span class="text-red-500">*</span></Label>
            <textarea
              v-model="formData.content"
              placeholder="请输入公文内容"
              rows="15"
              maxlength="10000"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
            <p class="text-xs text-muted-foreground text-right">{{ formData.content.length }}/10000</p>
          </div>

          <div class="space-y-2">
            <Label>附件</Label>
            <FileUpload @upload="handleFileUpload" />
            <p class="text-xs text-muted-foreground">支持 pdf, doc, docx, xls, xlsx, jpg, png 等格式，文件大小不超过 10MB</p>
            <div v-if="formData.attachments.length > 0" class="space-y-2 mt-3">
              <div
                v-for="(file, index) in formData.attachments"
                :key="index"
                class="flex items-center gap-3 p-3 bg-gray-50 rounded-md"
              >
                <FileText class="w-5 h-5 text-gray-400" />
                <span class="flex-1 text-sm">{{ file.name }}</span>
                <span class="text-xs text-muted-foreground">{{ (file.size / 1024).toFixed(1) }} KB</span>
                <Button variant="ghost" size="sm" class="text-red-500" @click="handleRemoveAttachment(index)">
                  删除
                </Button>
              </div>
            </div>
          </div>

          <div class="flex gap-3 pt-4">
            <Button :disabled="submitLoading" @click="handleSubmit">
              {{ isEdit ? '保存修改' : '创建公文' }}
            </Button>
            <Button variant="outline" @click="handleCancel">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
