﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { FileText, Search, RefreshCw, Eye, Check, X, Download } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface UserContent {
  id: number
  contentId: string
  userId: string
  userName: string
  contentType: string
  contentTitle: string
  riskLevel: string
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  contentPreview: string
}

const queryForm = reactive({
  contentId: '',
  userName: '',
  contentType: '',
  riskLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<UserContent[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentContent = ref<UserContent | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const contentTypeOptions = [
  { label: '评论', value: 'comment' },
  { label: '帖子', value: 'post' },
  { label: '图片', value: 'image' },
  { label: '视频', value: 'video' },
  { label: '评价', value: 'review' }
]

const riskLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已删除', value: 'deleted' }
]

const getContentTypeText = (type: string) => {
  const option = contentTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getRiskLevelText = (level: string) => {
  const option = riskLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getRiskLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(item => item.value === status)
  return option?.label || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'outline',
    approved: 'secondary',
    rejected: 'destructive',
    deleted: 'outline'
  }
  return tagMap[status] || 'default'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        contentId: 'CNT202401010001',
        userId: '1001',
        userName: 'user001',
        contentType: 'comment',
        contentTitle: '商品评论',
        riskLevel: 'high',
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        contentPreview: '这是一条包含敏感词汇的评论内容...'
      },
      {
        id: 2,
        contentId: 'CNT202401010002',
        userId: '1002',
        userName: 'user002',
        contentType: 'post',
        contentTitle: '社区帖子',
        riskLevel: 'medium',
        status: 'approved',
        createTime: '2024-01-01 11:00:00',
        handleTime: '2024-01-01 12:00:00',
        handler: '审核员A',
        handleResult: '内容正常，已通过审核'
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.contentId = ''
  queryForm.userName = ''
  queryForm.contentType = ''
  queryForm.riskLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: UserContent) => {
  currentContent.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: UserContent) => {
  currentContent.value = row
  handleForm.status = 'approved'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!handleForm.handleResult.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  handleLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('处理成功')
    handleDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    handleLoading.value = false
  }
}

const handleReject = async (row: UserContent) => {
  if (confirm('确定要拒绝该内容吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('已拒绝')
      fetchData()
    } catch (error) {
      toast.error('操作失败')
    }
  }
}

const handleExport = async () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="p-5 space-y-5">
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <FileText class="w-5 h-5 text-amber-500" />
          用户内容管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">内容ID</label>
            <Input
              v-model="queryForm.contentId"
              placeholder="请输入内容ID"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">用户名</label>
            <Input
              v-model="queryForm.userName"
              placeholder="请输入用户名"
              class="w-36"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">内容类型</label>
            <Select v-model="queryForm.contentType" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in contentTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">风险级别</label>
            <Select v-model="queryForm.riskLevel" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in riskLevelOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="queryForm.status" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in statusOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="mb-4">
          <Button variant="outline" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出数据
          </Button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-muted/50 border-b">
                <th class="p-3 text-left font-medium">内容ID</th>
                <th class="p-3 text-left font-medium w-24">用户</th>
                <th class="p-3 text-left font-medium w-24">内容类型</th>
                <th class="p-3 text-left font-medium">内容标题</th>
                <th class="p-3 text-left font-medium w-24">风险级别</th>
                <th class="p-3 text-left font-medium w-24">状态</th>
                <th class="p-3 text-left font-medium w-36">创建时间</th>
                <th class="p-3 text-left font-medium w-48">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in tableData"
                :key="row.id"
                class="border-b hover:bg-muted/50 transition-colors"
                :class="{ 'bg-amber-50': row.status === 'pending' }"
              >
                <td class="p-3 font-mono text-sm">{{ row.contentId }}</td>
                <td class="p-3">{{ row.userName }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getContentTypeText(row.contentType) }}</Badge>
                </td>
                <td class="p-3">{{ row.contentTitle }}</td>
                <td class="p-3">
                  <Badge :variant="getRiskLevelTag(row.riskLevel)">
                    {{ getRiskLevelText(row.riskLevel) }}
                  </Badge>
                </td>
                <td class="p-3">
                  <Badge :variant="getStatusTag(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </td>
                <td class="p-3">{{ row.createTime }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" size="sm" @click="handleViewDetail(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      class="text-green-600"
                      :disabled="row.status !== 'pending'"
                      @click="handleProcess(row)"
                    >
                      <Check class="w-4 h-4 mr-1" />
                      通过
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      class="text-orange-600"
                      :disabled="row.status !== 'pending'"
                      @click="handleReject(row)"
                    >
                      <X class="w-4 h-4 mr-1" />
                      拒绝
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between p-4 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="tableData.length < pagination.pageSize"
              @click="pagination.page++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>内容详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentContent" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">内容ID</label>
              <div class="font-mono">{{ currentContent.contentId }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">用户</label>
              <div>{{ currentContent.userName }} (ID: {{ currentContent.userId }})</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">内容类型</label>
              <div>
                <Badge variant="outline">{{ getContentTypeText(currentContent.contentType) }}</Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险级别</label>
              <div>
                <Badge :variant="getRiskLevelTag(currentContent.riskLevel)">
                  {{ getRiskLevelText(currentContent.riskLevel) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <div>
                <Badge :variant="getStatusTag(currentContent.status)">
                  {{ getStatusText(currentContent.status) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">创建时间</label>
              <div>{{ currentContent.createTime }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">内容标题</label>
              <div>{{ currentContent.contentTitle }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">内容预览</label>
              <div class="p-2 border rounded-md bg-muted">{{ currentContent.contentPreview }}</div>
            </div>
            <div v-if="currentContent.handler" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理人</label>
              <div>{{ currentContent.handler }}</div>
            </div>
            <div v-if="currentContent.handleTime" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理时间</label>
              <div>{{ currentContent.handleTime }}</div>
            </div>
            <div v-if="currentContent.handleResult" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理结果</label>
              <div>{{ currentContent.handleResult }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>审核内容</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">内容ID</label>
            <Input :model-value="currentContent?.contentId" disabled />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">处理状态</label>
            <Select v-model="handleForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择处理状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approved">通过</SelectItem>
                <SelectItem value="rejected">拒绝</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">处理结果 <span class="text-destructive">*</span></label>
            <textarea
              v-model="handleForm.handleResult"
              class="w-full h-28 p-2 border rounded-md resize-none"
              placeholder="请输入处理结果"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button :loading="handleLoading" @click="handleSubmitHandle">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
