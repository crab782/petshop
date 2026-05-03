<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  createMeeting,
  getMeetingRoomList,
  type MeetingRoom
} from '@/api/admin/oa/meeting'
import { ArrowLeft, FileText } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileUpload } from '@/components/ui/file-upload'

const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const meetingRoomList = ref<MeetingRoom[]>([])

const formData = ref({
  roomId: 0,
  theme: '',
  type: 'internal',
  content: '',
  startTime: '',
  endTime: '',
  participantIds: [] as number[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const typeOptions = [
  { value: 'internal', label: '内部会议' },
  { value: 'external', label: '外部会议' },
  { value: 'training', label: '培训' },
  { value: 'interview', label: '面试' },
  { value: 'video', label: '视频会议' },
  { value: 'other', label: '其他' }
]

const participantOptions = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
  { id: 5, name: '钱七' }
])

const loadMeetingRooms = async () => {
  loading.value = true
  try {
    const params = {
      page: 1,
      pageSize: 100,
      status: 'available'
    }
    const response = await getMeetingRoomList(params)
    meetingRoomList.value = response.data || []
  } catch (error) {
    toast.error('加载会议室列表失败')
    console.error('Error loading meeting rooms:', error)
  } finally {
    loading.value = false
  }
}

const handleStartTimeChange = (value: string) => {
  if (value && formData.value.endTime) {
    const start = new Date(value).getTime()
    const end = new Date(formData.value.endTime).getTime()
    if (end <= start) {
      formData.value.endTime = ''
      toast.warning('结束时间必须晚于开始时间')
    }
  }
}

const handleEndTimeChange = (value: string) => {
  if (value && formData.value.startTime) {
    const start = new Date(formData.value.startTime).getTime()
    const end = new Date(value).getTime()
    if (end <= start) {
      formData.value.endTime = ''
      toast.warning('结束时间必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formData.value.theme.trim()) {
    toast.warning('请输入会议主题')
    return
  }
  if (!formData.value.roomId) {
    toast.warning('请选择会议室')
    return
  }
  if (!formData.value.startTime) {
    toast.warning('请选择开始时间')
    return
  }
  if (!formData.value.endTime) {
    toast.warning('请选择结束时间')
    return
  }
  if (formData.value.participantIds.length === 0) {
    toast.warning('请至少选择一名参会人员')
    return
  }

  submitLoading.value = true
  try {
    await createMeeting({
      roomId: formData.value.roomId,
      theme: formData.value.theme,
      type: formData.value.type,
      content: formData.value.content,
      startTime: formData.value.startTime,
      endTime: formData.value.endTime,
      participantIds: formData.value.participantIds,
      attachments: formData.value.attachments
    })
    toast.success('会议创建成功')
    router.push('/admin/oa/meeting')
  } catch (error) {
    toast.error('会议创建失败')
    console.error('Error creating meeting:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleParticipantToggle = (id: number) => {
  const index = formData.value.participantIds.indexOf(id)
  if (index > -1) {
    formData.value.participantIds.splice(index, 1)
  } else {
    formData.value.participantIds.push(id)
  }
}

const isParticipantSelected = (id: number) => {
  return formData.value.participantIds.includes(id)
}

const handleFileUpload = (file: File) => {
  formData.value.attachments.push({
    name: file.name,
    url: '#',
    size: file.size,
    type: file.type
  })
}

const handleRemoveAttachment = (index: number) => {
  formData.value.attachments.splice(index, 1)
}

onMounted(() => {
  loadMeetingRooms()
})
</script>

<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <router-link to="/admin/oa/meeting" class="hover:text-foreground">会议管理</router-link>
      <span>/</span>
      <span class="text-foreground">创建会议</span>
    </div>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>创建会议</CardTitle>
          <Button variant="outline" @click="handleBack">
            <ArrowLeft class="w-4 h-4 mr-2" />
            返回
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="space-y-6 max-w-3xl">
          <div class="space-y-2">
            <Label for="theme">会议主题 <span class="text-red-500">*</span></Label>
            <Input
              id="theme"
              v-model="formData.theme"
              placeholder="请输入会议主题"
              maxlength="100"
            />
            <p class="text-xs text-muted-foreground text-right">{{ formData.theme.length }}/100</p>
          </div>

          <div class="space-y-2">
            <Label>会议类型</Label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择会议类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in typeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>会议室 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.roomId">
              <SelectTrigger>
                <SelectValue placeholder="请选择会议室" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="room in meetingRoomList" :key="room.id" :value="room.id">
                  <div class="flex items-center gap-4">
                    <span>{{ room.name }}</span>
                    <span class="text-xs text-muted-foreground">{{ room.location }}</span>
                    <span class="text-xs text-muted-foreground">容纳：{{ room.capacity }}人</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>开始时间 <span class="text-red-500">*</span></Label>
            <Input
              type="datetime-local"
              v-model="formData.startTime"
              @change="handleStartTimeChange(formData.startTime)"
            />
          </div>

          <div class="space-y-2">
            <Label>结束时间 <span class="text-red-500">*</span></Label>
            <Input
              type="datetime-local"
              v-model="formData.endTime"
              @change="handleEndTimeChange(formData.endTime)"
            />
          </div>

          <div class="space-y-2">
            <Label>会议内容</Label>
            <textarea
              v-model="formData.content"
              placeholder="请输入会议内容/议程"
              rows="6"
              maxlength="2000"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
            <p class="text-xs text-muted-foreground text-right">{{ formData.content.length }}/2000</p>
          </div>

          <div class="space-y-2">
            <Label>参会人员</Label>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="person in participantOptions"
                :key="person.id"
                :variant="isParticipantSelected(person.id) ? 'default' : 'outline'"
                size="sm"
                @click="handleParticipantToggle(person.id)"
              >
                {{ person.name }}
              </Button>
            </div>
            <p class="text-xs text-muted-foreground">已选择 {{ formData.participantIds.length }} 人</p>
          </div>

          <div class="space-y-2">
            <Label>会议附件</Label>
            <FileUpload @upload="handleFileUpload" />
            <p class="text-xs text-muted-foreground">支持多种文件类型，单个文件不超过 10MB</p>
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
              立即创建
            </Button>
            <Button variant="outline" @click="handleBack">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
