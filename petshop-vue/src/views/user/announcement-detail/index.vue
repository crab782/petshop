<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Calendar, User, Eye, Tag, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const announcement = ref<any>(null)

const announcementId = computed(() => route.params.id as string)

const fetchAnnouncement = async () => {
  if (!announcementId.value) return
  
  loading.value = true
  try {
    const response = await fetch(`/api/user/announcements/${announcementId.value}`)
    if (!response.ok) throw new Error('获取公告详情失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      announcement.value = data.data
    }
  } catch (error) {
    toast.error('获取公告详情失败')
    console.error('Error fetching announcement:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    'system': 'bg-red-100 text-red-800',
    'activity': 'bg-green-100 text-green-800',
    'notice': 'bg-blue-100 text-blue-800',
    'update': 'bg-purple-100 text-purple-800'
  }
  return colorMap[type] || 'bg-gray-100 text-gray-800'
}

const getTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    'system': '系统公告',
    'activity': '活动公告',
    'notice': '通知公告',
    'update': '更新公告'
  }
  return labelMap[type] || type
}

const formatDate = (date: string) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

onMounted(() => {
  fetchAnnouncement()
})
</script>

<template>
  <div class="announcement-detail-page space-y-6">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="sm" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
    </div>

    <Card v-if="loading">
      <CardContent class="pt-6">
        <div class="space-y-4">
          <Skeleton class="h-8 w-3/4" />
          <div class="flex gap-4">
            <Skeleton class="h-4 w-24" />
            <Skeleton class="h-4 w-24" />
            <Skeleton class="h-4 w-24" />
          </div>
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-2/3" />
        </div>
      </CardContent>
    </Card>

    <Card v-else-if="announcement">
      <CardHeader class="border-b">
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-4">
            <CardTitle class="text-2xl">{{ announcement.title }}</CardTitle>
            <Badge :class="getTypeColor(announcement.type)">
              {{ getTypeLabel(announcement.type) }}
            </Badge>
          </div>
          <div class="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div class="flex items-center gap-2">
              <User class="h-4 w-4" />
              <span>{{ announcement.author || '系统管理员' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Calendar class="h-4 w-4" />
              <span>{{ formatDate(announcement.publishTime || announcement.createdAt) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Eye class="h-4 w-4" />
              <span>{{ announcement.viewCount || 0 }} 次浏览</span>
            </div>
            <div v-if="announcement.tags && announcement.tags.length" class="flex items-center gap-2">
              <Tag class="h-4 w-4" />
              <div class="flex gap-1">
                <Badge v-for="tag in announcement.tags" :key="tag" variant="outline" class="text-xs">
                  {{ tag }}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent class="pt-6">
        <div class="prose prose-sm max-w-none dark:prose-invert">
          <div v-html="announcement.content" class="announcement-content"></div>
        </div>

        <div v-if="announcement.attachments && announcement.attachments.length" class="mt-8 pt-6 border-t">
          <h3 class="text-lg font-semibold mb-4">附件下载</h3>
          <div class="space-y-2">
            <a
              v-for="attachment in announcement.attachments"
              :key="attachment.id"
              :href="attachment.url"
              class="flex items-center gap-2 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              download
            >
              <svg class="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span class="flex-1">{{ attachment.name }}</span>
              <span class="text-sm text-muted-foreground">{{ attachment.size }}</span>
            </a>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card v-else>
      <CardContent class="pt-6">
        <div class="text-center py-12">
          <p class="text-muted-foreground">公告不存在或已被删除</p>
          <Button variant="outline" class="mt-4" @click="handleBack">
            返回列表
          </Button>
        </div>
      </CardContent>
    </Card>

    <div v-if="announcement" class="flex justify-between">
      <Button
        variant="outline"
        :disabled="!announcement.prevId"
        @click="router.push(`/user/announcements/${announcement.prevId}`)"
      >
        <ChevronLeft class="h-4 w-4 mr-2" />
        上一篇
      </Button>
      <Button
        variant="outline"
        :disabled="!announcement.nextId"
        @click="router.push(`/user/announcements/${announcement.nextId}`)"
      >
        下一篇
        <ChevronRight class="h-4 w-4 ml-2" />
      </Button>
    </div>
  </div>
</template>

<style scoped>
.announcement-content {
  line-height: 1.8;
}

.announcement-content :deep(p) {
  margin-bottom: 1rem;
}

.announcement-content :deep(h1),
.announcement-content :deep(h2),
.announcement-content :deep(h3),
.announcement-content :deep(h4) {
  margin-top: 1.5rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.announcement-content :deep(ul),
.announcement-content :deep(ol) {
  margin-left: 1.5rem;
  margin-bottom: 1rem;
}

.announcement-content :deep(li) {
  margin-bottom: 0.5rem;
}

.announcement-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1rem 0;
}

.announcement-content :deep(blockquote) {
  border-left: 4px solid hsl(var(--primary));
  padding-left: 1rem;
  margin: 1rem 0;
  color: hsl(var(--muted-foreground));
}

.announcement-content :deep(code) {
  background: hsl(var(--muted));
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
}

.announcement-content :deep(pre) {
  background: hsl(var(--muted));
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  margin: 1rem 0;
}

.announcement-content :deep(pre code) {
  background: none;
  padding: 0;
}

.announcement-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
}

.announcement-content :deep(th),
.announcement-content :deep(td) {
  border: 1px solid hsl(var(--border));
  padding: 0.75rem;
  text-align: left;
}

.announcement-content :deep(th) {
  background: hsl(var(--muted));
  font-weight: 600;
}
</style>
