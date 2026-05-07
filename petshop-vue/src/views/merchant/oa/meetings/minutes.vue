﻿﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Edit, Search, RefreshCw, Upload } from 'lucide-vue-next'
import type { Meeting } from '@/api/oa'
import { getMeetings } from '@/api/oa'
import { addMeetingMinutes } from '@/api/merchant/oa/meeting'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/ui/file-upload'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)

const meetingList = ref<Meeting[]>([])
const total = ref(0)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  status: 'completed',
  keyword: ''
})

const dialogOpen = ref(false)
const formRef = ref<HTMLFormElement>()
const currentMeetingId = ref<number | null>(null)
const currentMeetingTheme = ref('')

const formData = reactive({
  summary: '',
  attachments: [] as string[]
})

const getMeetingListData = async () => {
  loading.value = true
  try {
    const res = await getMeetings(queryParams)
    meetingList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取会议列表失败:', error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.keyword = ''
  getMeetingListData()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getMeetingListData()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMeetingListData()
}

const openMinutesDialog = (row: Meeting) => {
  currentMeetingId.value = row.id
  currentMeetingTheme.value = row.theme
  formData.summary = ''
  formData.attachments = []
  dialogOpen.value = true
}

const submitMinutes = async () => {
  if (!formData.summary || formData.summary.length < 10) {
    toast.error('会议纪要至少 10 个字符')
    return
  }

  submitting.value = true
  try {
    if (currentMeetingId.value) {
      await addMeetingMinutes(currentMeetingId.value, {
        summary: formData.summary,
        attachments: formData.attachments
      })
      toast.success('提交成功')
      dialogOpen.value = false
      getMeetingListData()
    }
  } catch (error) {
    console.error('提交会议纪要失败:', error)
  } finally {
    submitting.value = false
  }
}

const closeDialog = () => {
  dialogOpen.value = false
  formData.summary = ''
  formData.attachments = []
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

const handleFileUpload = (files: File | File[] | null) => {
  if (Array.isArray(files)) {
    files.forEach(file => {
      formData.attachments.push(URL.createObjectURL(file))
    })
  } else if (files) {
    formData.attachments.push(URL.createObjectURL(files))
  }
}

onMounted(() => {
  getMeetingListData()
})
</script>

<template>
  <div class="p-6">
    <Card class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="$router.back()">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl">会议纪要录入</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-6">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">会议状态</label>
            <Select v-model:model-value="queryParams.status as any">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="in_progress">进行中</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索会议主题"
              class="w-[200px]"
              @keyup.enter="getMeetingListData"
            />
          </div>
          <div class="flex gap-2">
            <Button variant="default" @click="getMeetingListData">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="rounded-md border overflow-hidden">
          <div v-if="loading" class="flex items-center justify-center h-40">
            <div class="text-muted-foreground">加载中...</div>
          </div>
          <table v-else class="w-full">
            <thead class="bg-muted">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium">会议 ID</th>
                <th class="text-left px-4 py-3 text-sm font-medium">会议主题</th>
                <th class="text-left px-4 py-3 text-sm font-medium">会议地点</th>
                <th class="text-left px-4 py-3 text-sm font-medium">开始时间</th>
                <th class="text-left px-4 py-3 text-sm font-medium">结束时间</th>
                <th class="text-left px-4 py-3 text-sm font-medium">组织者</th>
                <th class="text-left px-4 py-3 text-sm font-medium">状态</th>
                <th class="text-left px-4 py-3 text-sm font-medium">纪要状态</th>
                <th class="text-left px-4 py-3 text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in meetingList" :key="row.id" class="border-t hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm truncate max-w-[200px]" :title="row.theme">{{ row.theme }}</td>
                <td class="px-4 py-3 text-sm">{{ row.location }}</td>
                <td class="px-4 py-3 text-sm">{{ formatDateTime(row.startTime) }}</td>
                <td class="px-4 py-3 text-sm">{{ formatDateTime(row.endTime) }}</td>
                <td class="px-4 py-3 text-sm">{{ row.organizerName }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="getStatusVariant(row.status)">
                    {{ getStatusName(row.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  <Badge v-if="row.summary" variant="outline">已录入</Badge>
                  <Badge v-else variant="secondary">待录入</Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  <Button
                    variant="link"
                    size="sm"
                    @click="openMinutesDialog(row)"
                  >
                    <Edit v-if="row.summary" class="w-4 h-4 mr-1" />
                    <Plus v-else class="w-4 h-4 mr-1" />
                    {{ row.summary ? '编辑纪要' : '录入纪要' }}
                  </Button>
                </td>
              </tr>
              <tr v-if="meetingList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录，每页
            <Select v-model:model-value="queryParams.pageSize as any">
              <SelectTrigger class="w-[80px] mx-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            条
          </div>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="queryParams.page <= 1"
              @click="handlePageChange(queryParams.page - 1)"
            >
              上一页
            </Button>
            <span class="flex items-center px-3 text-sm">
              {{ queryParams.page }} / {{ Math.ceil(total / queryParams.pageSize) || 1 }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="queryParams.page >= Math.ceil(total / queryParams.pageSize)"
              @click="handlePageChange(queryParams.page + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="dialogOpen" @update:open="closeDialog">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>录入会议纪要 - {{ currentMeetingTheme }}</DialogTitle>
          <DialogDescription>请输入会议纪要内容，包括会议决议、待办事项等</DialogDescription>
        </DialogHeader>
        <form ref="formRef" class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">会议主题</label>
            <Input :value="currentMeetingTheme" disabled />
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">会议纪要</label>
            <textarea
              v-model="formData.summary"
              class="flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入会议纪要内容，包括会议决议、待办事项等"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">附件上传</label>
            <FileUpload
              multiple
              :max-size="10 * 1024 * 1024"
              @change="handleFileUpload"
            />
            <p class="text-xs text-muted-foreground">支持图片、文档等格式，单个文件不超过 10MB</p>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" @click="closeDialog">取消</Button>
          <Button :loading="submitting" @click="submitMinutes">
            提交纪要
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
