<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import type { Meeting, CreateMeetingData, Staff } from '@/api/oa'
import { createMeeting, updateMeeting, getMeetingById, getStaffList } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const route = useRoute()
const router = useRouter()
const formRef = ref<HTMLFormElement>()

const loading = ref(false)
const submitting = ref(false)

const formData = reactive<CreateMeetingData>({
  theme: '',
  content: '',
  location: '',
  startTime: '',
  endTime: '',
  participantIds: []
})

const staffList = ref<Staff[]>([])
const isEdit = ref(false)
const meetingId = ref<number | undefined>()

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const getMeetingDetail = async (id: number) => {
  loading.value = true
  try {
    const meeting = await getMeetingById(id)
    formData.theme = meeting.theme
    formData.content = meeting.content || ''
    formData.location = meeting.location
    formData.startTime = meeting.startTime
    formData.endTime = meeting.endTime
    formData.participantIds = meeting.participantIds || []
  } catch (error) {
    console.error('获取会议详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.theme || formData.theme.length < 2 || formData.theme.length > 200) {
    toast.error('请输入2到200个字符的会议主题')
    return
  }
  if (!formData.location) {
    toast.error('请输入会议地点')
    return
  }
  if (!formData.startTime) {
    toast.error('请选择开始时间')
    return
  }
  if (!formData.endTime) {
    toast.error('请选择结束时间')
    return
  }
  if (formData.startTime && formData.endTime && new Date(formData.endTime) <= new Date(formData.startTime)) {
    toast.error('结束时间必须晚于开始时间')
    return
  }
  if (!formData.participantIds || formData.participantIds.length === 0) {
    toast.error('请选择参会人员')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && meetingId.value) {
      await updateMeeting(meetingId.value, formData as Partial<Meeting>)
      toast.success('更新成功')
    } else {
      await createMeeting(formData)
      toast.success('创建成功')
    }
    router.push('/merchant/oa/meetings')
  } catch (error) {
    console.error('提交会议失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  await getStaffListData()

  const id = route.query.id as string
  if (id) {
    isEdit.value = true
    meetingId.value = Number(id)
    await getMeetingDetail(meetingId.value)
  }
})
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto">
    <Card v-if="!loading" class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl">{{ isEdit ? '编辑会议' : '创建会议' }}</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref="formRef" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">会议主题</label>
            <Input
              v-model="formData.theme"
              placeholder="请输入会议主题"
              maxlength="200"
            />
            <p class="text-xs text-muted-foreground">{{ formData.theme.length }}/200</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px] align-top pt-2">会议内容</label>
            <textarea
              v-model="formData.content"
              class="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入会议内容（选填）"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">会议地点</label>
            <Input
              v-model="formData.location"
              placeholder="请输入会议地点"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">开始时间</label>
            <Input
              v-model="formData.startTime"
              type="datetime-local"
              class="w-full"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">结束时间</label>
            <Input
              v-model="formData.endTime"
              type="datetime-local"
              class="w-full"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">参会人员</label>
            <Select v-model:model-value="(formData.participantIds as any)">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择参会人员" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="staff in staffList"
                  :key="staff.id"
                  :value="(staff.id as any)"
                >
                  {{ staff.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-3">
            <Button type="button" variant="default" :loading="submitting" @click="submitForm">
              {{ isEdit ? '保存' : '创建' }}
            </Button>
            <Button type="button" variant="outline" @click="goBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
    <div v-else class="flex items-center justify-center h-64">
      <div class="text-muted-foreground">加载中...</div>
    </div>
  </div>
</template>
