<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, User, Check } from 'lucide-vue-next'
import type { Meeting } from '@/api/oa'
import { getMeetingById, updateMeetingSummary } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)

const meeting = ref<Meeting | null>(null)
const summary = ref('')
const isRead = ref(false)

const getMeetingDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('会议 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    meeting.value = await getMeetingById(Number(id))
    summary.value = meeting.value.summary || ''
    isRead.value = true
  } catch (error) {
    console.error('获取会议详情失败:', error)
  } finally {
    loading.value = false
  }
}

const saveSummary = async () => {
  if (!meeting.value) return

  submitting.value = true
  try {
    await updateMeetingSummary(meeting.value.id, summary.value)
    toast.success('保存成功')
    if (meeting.value) {
      meeting.value.summary = summary.value
    }
  } catch (error) {
    console.error('保存会议纪要失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', { 
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    scheduled: 'default',
    in_progress: 'secondary',
    completed: 'outline',
    cancelled: 'destructive'
  }
  return variantMap[status] || 'outline'
}

onMounted(() => {
  getMeetingDetail()
})
</script>

<template>
  <div class="p-6 max-w-5xl mx-auto">
    <Card class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl flex-1">会议详情</CardTitle>
      </CardHeader>
      <CardContent v-if="loading" class="flex items-center justify-center h-64">
        <div class="text-muted-foreground">加载中...</div>
      </CardContent>
      <CardContent v-else-if="meeting" class="space-y-6">
        <div class="rounded-lg border p-4 bg-muted/50">
          <h3 class="text-sm font-semibold mb-3 border-l-4 border-primary pl-3">会议信息</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">会议 ID</span>
              <span class="text-sm">{{ meeting.id }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">会议状态</span>
              <Badge :variant="getStatusVariant(meeting.status)">
                {{ getStatusName(meeting.status) }}
              </Badge>
            </div>
            <div class="flex items-start gap-2 col-span-2">
              <span class="text-sm text-muted-foreground w-24">会议主题</span>
              <span class="text-sm">{{ meeting.theme }}</span>
            </div>
            <div class="flex items-start gap-2 col-span-2">
              <span class="text-sm text-muted-foreground w-24">会议内容</span>
              <span class="text-sm">{{ meeting.content || '无' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">会议地点</span>
              <span class="text-sm">{{ meeting.location }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">组织者</span>
              <span class="text-sm">{{ meeting.organizerName }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">开始时间</span>
              <span class="text-sm">{{ formatDateTime(meeting.startTime) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">结束时间</span>
              <span class="text-sm">{{ formatDateTime(meeting.endTime) }}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 class="text-base font-semibold mb-3 border-l-4 border-primary pl-3 flex items-center gap-2">
            <User class="w-4 h-4" />
            参会人员
          </h3>
          <div v-if="meeting.participantNames && meeting.participantNames.length > 0" class="flex flex-wrap gap-2">
            <Badge
              v-for="(name, index) in meeting.participantNames"
              :key="index"
              variant="secondary"
            >
              {{ name }}
            </Badge>
          </div>
          <div v-else class="text-muted-foreground text-sm">暂无参会人员</div>
        </div>

        <div>
          <h3 class="text-base font-semibold mb-3 border-l-4 border-primary pl-3">会议纪要</h3>
          <textarea
            v-model="summary"
            class="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="请输入会议纪要"
            :disabled="meeting.status !== 'completed' && meeting.status !== 'in_progress'"
          />
          <Button
            v-if="meeting.status === 'completed' || meeting.status === 'in_progress'"
            variant="default"
            :loading="submitting"
            @click="saveSummary"
            class="mt-3"
          >
            保存纪要
          </Button>
          <div v-if="meeting.summary" class="mt-5 p-4 bg-muted rounded-lg">
            <h4 class="text-sm font-medium text-muted-foreground mb-3">已保存的纪要：</h4>
            <div class="leading-relaxed text-sm text-foreground whitespace-pre-wrap">{{ meeting.summary }}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
