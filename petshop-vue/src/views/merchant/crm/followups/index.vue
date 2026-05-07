﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Search, RefreshCw, Clock, Calendar, User } from 'lucide-vue-next'
import {
  getFollowups,
  createFollowup,
  type Followup,
  type FollowupListParams
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const followupList = ref<Followup[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const submitting = ref(false)

const searchForm = ref<FollowupListParams>({
  keyword: '',
  status: undefined
})

const form = ref({
  customerId: 0,
  customerName: '',
  type: 'phone' as 'phone' | 'visit' | 'wechat' | 'email',
  content: '',
  followUpTime: '',
  nextFollowUpTime: ''
})

const typeOptions = [
  { value: 'phone', label: '电话回访' },
  { value: 'visit', label: '上门拜访' },
  { value: 'wechat', label: '微信回访' },
  { value: 'email', label: '邮件回访' }
]

const statusOptions = [
  { value: undefined, label: '全部状态' },
  { value: 'pending', label: '待回访' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchFollowups = async () => {
  loading.value = true
  try {
    const res = await getFollowups({
      page: page.value,
      pageSize: pageSize.value,
      ...searchForm.value
    })
    followupList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取回访记录失败:', error)
    toast.error('获取回访记录失败，请稍后重试')
    followupList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchFollowups()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: undefined
  }
  resetPagination()
  fetchFollowups()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchFollowups()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
  fetchFollowups()
}

const handleAdd = () => {
  form.value = {
    customerId: 0,
    customerName: '',
    type: 'phone',
    content: '',
    followUpTime: dayjs().format('YYYY-MM-DD HH:mm'),
    nextFollowUpTime: ''
  }
  dialogOpen.value = true
}

const handleSubmit = async () => {
  if (!form.value.customerName) {
    toast.warning('请填写客户名称')
    return
  }
  if (!form.value.content) {
    toast.warning('请填写回访内容')
    return
  }

  submitting.value = true
  try {
    await createFollowup({
      ...form.value,
      status: 'completed'
    })
    toast.success('回访记录添加成功')
    dialogOpen.value = false
    fetchFollowups()
  } catch (error: any) {
    console.error('添加回访记录失败:', error)
    toast.error('添加回访记录失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    phone: '电话回访',
    visit: '上门拜访',
    wechat: '微信回访',
    email: '邮件回访'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-700'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待回访',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

onMounted(() => {
  fetchFollowups()
})
</script>

<template>
  <div class="followups-page p-6">
    <Card class="rounded-xl mb-4">
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle class="text-xl">回访记录</CardTitle>
        <Button variant="default" @click="handleAdd">
          <Plus class="h-4 w-4 mr-1" />
          添加回访
        </Button>
      </CardHeader>
    </Card>

    <Card class="rounded-xl mb-4">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-3">
          <Input
            v-model="searchForm.keyword"
            placeholder="请输入客户名称"
            class="max-w-[180px]"
            @keyup.enter="handleSearch"
          />
          <select
            v-model="searchForm.status"
            class="px-3 py-2 border rounded-md text-sm max-w-[140px]"
          >
            <option v-for="option in statusOptions" :key="String(option.value)" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <Button variant="default" @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="p-0">
        <div v-if="loading" class="flex justify-center py-12">
          <RefreshCw class="h-8 w-8 animate-spin text-blue-500" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead class="w-[150px]">客户名称</TableHead>
              <TableHead class="w-[120px]">回访方式</TableHead>
              <TableHead class="min-w-[200px]">回访内容</TableHead>
              <TableHead class="w-[150px]">回访时间</TableHead>
              <TableHead class="w-[150px]">下次回访</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in followupList" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <User class="h-4 w-4 text-gray-400" />
                  {{ row.customerName }}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{{ getTypeText(row.type) }}</Badge>
              </TableCell>
              <TableCell class="truncate max-w-[200px]" :title="row.content">{{ row.content }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-1 text-sm">
                  <Clock class="h-3 w-3 text-gray-400" />
                  {{ formatDateTime(row.followUpTime) }}
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-1 text-sm">
                  <Calendar class="h-3 w-3 text-gray-400" />
                  {{ row.nextFollowUpTime ? formatDateTime(row.nextFollowUpTime) : '-' }}
                </div>
              </TableCell>
              <TableCell>
                <Badge :class="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </Badge>
              </TableCell>
            </TableRow>
            <TableRow v-if="followupList.length === 0">
              <TableCell colspan="7" class="text-center py-12 text-gray-500">
                暂无回访记录
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="total > 0" class="flex justify-end items-center gap-2 p-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <select
            v-model.number="pageSize"
            @change="handleSizeChange(Number(pageSize))"
            class="px-2 py-1 border rounded text-sm"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            :disabled="page <= 1"
            @click="handlePageChange(page - 1)"
          >
            上一页
          </Button>
          <span class="text-sm">第 {{ page }} 页</span>
          <Button
            variant="outline"
            size="sm"
            :disabled="page * pageSize >= total"
            @click="handlePageChange(page + 1)"
          >
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogOpen">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>添加回访记录</DialogTitle>
        </DialogHeader>
        <div class="py-4 space-y-4">
          <div>
            <label class="text-sm font-medium mb-1 block">
              客户名称 <span class="text-red-500">*</span>
            </label>
            <Input v-model="form.customerName" placeholder="请输入客户名称" />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">回访方式</label>
            <select v-model="form.type" class="w-full px-3 py-2 border rounded-md">
              <option v-for="option in typeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">
              回访内容 <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="form.content"
              rows="4"
              class="w-full px-3 py-2 border rounded-md resize-none"
              placeholder="请输入回访内容"
            />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium mb-1 block">回访时间</label>
              <input v-model="form.followUpTime" type="datetime-local" class="w-full px-3 py-2 border rounded-md" />
            </div>
            <div>
              <label class="text-sm font-medium mb-1 block">下次回访时间</label>
              <input v-model="form.nextFollowUpTime" type="datetime-local" class="w-full px-3 py-2 border rounded-md" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">取消</Button>
          <Button @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '保存中...' : '保存' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
