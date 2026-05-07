﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Shield, Search, RefreshCw, Eye, Check, X, Download } from 'lucide-vue-next'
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

interface SecurityEvent {
  id: number
  eventNo: string
  eventType: string
  eventLevel: string
  sourceIp: string
  targetSystem: string
  description: string
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
}

const queryForm = reactive({
  eventNo: '',
  eventType: '',
  eventLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<SecurityEvent[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentEvent = ref<SecurityEvent | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const eventTypeOptions = [
  { label: 'SQL注入', value: 'sql_injection' },
  { label: 'XSS攻击', value: 'xss' },
  { label: 'CSRF攻击', value: 'csrf' },
  { label: '暴力破解', value: 'brute_force' },
  { label: 'DDoS攻击', value: 'ddos' },
  { label: '未授权访问', value: 'unauthorized_access' }
]

const eventLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已处理', value: 'handled' },
  { label: '已忽略', value: 'ignored' }
]

const getEventTypeText = (type: string) => {
  const option = eventTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getEventLevelText = (level: string) => {
  const option = eventLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getEventLevelTag = (level: string) => {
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
    processing: 'default',
    handled: 'secondary',
    ignored: 'outline'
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
        eventNo: 'SEC202401010001',
        eventType: 'sql_injection',
        eventLevel: 'critical',
        sourceIp: '192.168.1.100',
        targetSystem: '用户服务',
        description: '检测到SQL注入攻击尝试',
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: ''
      },
      {
        id: 2,
        eventNo: 'SEC202401010002',
        eventType: 'brute_force',
        eventLevel: 'high',
        sourceIp: '10.0.0.50',
        targetSystem: '登录服务',
        description: '检测到暴力破解登录尝试',
        status: 'processing',
        createTime: '2024-01-01 11:00:00',
        handleTime: '',
        handler: '',
        handleResult: ''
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
  queryForm.eventNo = ''
  queryForm.eventType = ''
  queryForm.eventLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: SecurityEvent) => {
  currentEvent.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: SecurityEvent) => {
  currentEvent.value = row
  handleForm.status = 'handled'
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

const handleIgnore = async (row: SecurityEvent) => {
  if (confirm('确定要忽略该安全事件吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('已忽略')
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
          <Shield class="w-5 h-5 text-blue-500" />
          系统安全管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">事件编号</label>
            <Input
              v-model="queryForm.eventNo"
              placeholder="请输入事件编号"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">事件类型</label>
            <Select v-model="queryForm.eventType" @update:model-value="handleSearch">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in eventTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">事件级别</label>
            <Select v-model="queryForm.eventLevel" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in eventLevelOptions"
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
                <th class="p-3 text-left font-medium">事件编号</th>
                <th class="p-3 text-left font-medium w-28">事件类型</th>
                <th class="p-3 text-left font-medium w-24">事件级别</th>
                <th class="p-3 text-left font-medium w-32">来源IP</th>
                <th class="p-3 text-left font-medium w-28">目标系统</th>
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
                :class="{ 'bg-blue-50': row.status === 'pending' }"
              >
                <td class="p-3 font-mono text-sm">{{ row.eventNo }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getEventTypeText(row.eventType) }}</Badge>
                </td>
                <td class="p-3">
                  <Badge :variant="getEventLevelTag(row.eventLevel)">
                    {{ getEventLevelText(row.eventLevel) }}
                  </Badge>
                </td>
                <td class="p-3 font-mono text-sm">{{ row.sourceIp }}</td>
                <td class="p-3">{{ row.targetSystem }}</td>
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
                      :disabled="row.status === 'handled' || row.status === 'ignored'"
                      @click="handleProcess(row)"
                    >
                      <Check class="w-4 h-4 mr-1" />
                      处理
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      class="text-orange-600"
                      :disabled="row.status === 'handled' || row.status === 'ignored'"
                      @click="handleIgnore(row)"
                    >
                      <X class="w-4 h-4 mr-1" />
                      忽略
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
          <DialogTitle>安全事件详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentEvent" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">事件编号</label>
              <div class="font-mono">{{ currentEvent.eventNo }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">事件类型</label>
              <div>
                <Badge variant="outline">{{ getEventTypeText(currentEvent.eventType) }}</Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">事件级别</label>
              <div>
                <Badge :variant="getEventLevelTag(currentEvent.eventLevel)">
                  {{ getEventLevelText(currentEvent.eventLevel) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <div>
                <Badge :variant="getStatusTag(currentEvent.status)">
                  {{ getStatusText(currentEvent.status) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">来源IP</label>
              <div class="font-mono">{{ currentEvent.sourceIp }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">目标系统</label>
              <div>{{ currentEvent.targetSystem }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">事件描述</label>
              <div class="p-2 border rounded-md bg-muted">{{ currentEvent.description }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">创建时间</label>
              <div>{{ currentEvent.createTime }}</div>
            </div>
            <div v-if="currentEvent.handler" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理人</label>
              <div>{{ currentEvent.handler }}</div>
            </div>
            <div v-if="currentEvent.handleTime" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理时间</label>
              <div>{{ currentEvent.handleTime }}</div>
            </div>
            <div v-if="currentEvent.handleResult" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理结果</label>
              <div>{{ currentEvent.handleResult }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>处理安全事件</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">事件编号</label>
            <Input :model-value="currentEvent?.eventNo" disabled />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">处理状态</label>
            <Select v-model="handleForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择处理状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="handled">已处理</SelectItem>
                <SelectItem value="ignored">已忽略</SelectItem>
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
