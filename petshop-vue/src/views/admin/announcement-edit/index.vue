<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getAnnouncementDetail,
  addAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  type Announcement
} from '@/api/announcement'

defineOptions({
  name: 'AnnouncementEdit'
})

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const isEdit = ref(false)
const currentId = ref<number | null>(null)

const formData = ref({
  title: '',
  content: '',
  type: 'notice'
})

const formErrors = ref<Record<string, string>>({})

const announcementTypes = [
  { value: 'notice', label: '通知' },
  { value: 'news', label: '新闻' },
  { value: 'promotion', label: '促销' },
  { value: 'system', label: '系统维护' }
]

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.title.trim()) {
    formErrors.value.title = '请输入公告标题'
  }
  if (!formData.value.content.trim()) {
    formErrors.value.content = '请输入公告内容'
  }
  return Object.keys(formErrors.value).length === 0
}

const loadAnnouncement = async () => {
  const id = route.query.id as string
  if (!id) return

  isEdit.value = true
  currentId.value = parseInt(id)

  loading.value = true
  try {
    const data = await getAnnouncementDetail(currentId.value)
    formData.value = {
      title: data.title,
      content: data.content,
      type: data.type || 'notice'
    }
  } catch (error) {
    toast.error('加载公告详情失败')
    console.error('Error loading announcement:', error)
  } finally {
    loading.value = false
  }
}

const handleSave = async (status: 'draft' | 'published') => {
  if (!validateForm()) return

  loading.value = true
  try {
    if (isEdit.value && currentId.value) {
      await updateAnnouncement(currentId.value, formData.value)
      if (status === 'published') {
        await publishAnnouncement(currentId.value)
      }
      toast.success('更新成功')
    } else {
      const result = await addAnnouncement(formData.value)
      if (status === 'published' && result?.id) {
        await publishAnnouncement(result.id)
      }
      toast.success('添加成功')
    }
    router.push('/admin/announcements')
  } catch (error) {
    toast.error('保存失败')
    console.error('Error saving announcement:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push('/admin/announcements')
}

onMounted(() => {
  loadAnnouncement()
})
</script>

<template>
  <div class="announcement-edit p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <button class="hover:underline inline-flex items-center gap-1" @click="handleBack">
        <ArrowLeft class="h-3 w-3" />
        公告管理
      </button>
      <span class="mx-2">/</span>
      <span class="text-foreground">{{ isEdit ? '编辑公告' : '添加公告' }}</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">{{ isEdit ? '编辑公告' : '添加公告' }}</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">公告标题</label>
            <Input
              v-model="formData.title"
              placeholder="请输入公告标题"
              :class="formErrors.title ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.title" class="text-xs text-red-500">{{ formErrors.title }}</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">公告类型</label>
            <Select v-model="formData.type">
              <SelectTrigger class="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in announcementTypes" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">公告内容</label>
            <textarea
              v-model="formData.content"
              placeholder="请输入公告内容"
              rows="12"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              :class="formErrors.content ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.content" class="text-xs text-red-500">{{ formErrors.content }}</p>
          </div>

          <div class="flex gap-2 pt-4">
            <Button variant="outline" @click="handleBack">返回</Button>
            <Button variant="secondary" @click="handleSave('draft')" :disabled="loading">保存草稿</Button>
            <Button @click="handleSave('published')" :disabled="loading">
              {{ loading ? '发布中...' : '发布' }}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
