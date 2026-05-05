﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, MessageSquare, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import {
  getTickets,
  replyTicket,
  closeTicket,
  assignTicket
} from '@/api/admin/crm'
import type { Ticket, TicketListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

const loading = ref(false)
const ticketList = ref<Ticket[]>([])

const searchForm = reactive({
  keyword: '',
  status: '',
  priority: '',
  category: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const replyDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentTicket = ref<Ticket | null>(null)
const replyContent = ref('')

const statusOptions = [
  { label: '待处理', value: 'open' },
  { label: '处理中', value: 'in_progress' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' }
]

const priorityOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '紧急', value: 'urgent' }
]

const categoryOptions = [
  { label: '订单问题', value: 'order' },
  { label: '退款问题', value: 'refund' },
  { label: '商品问题', value: 'product' },
  { label: '服务问题', value: 'service' },
  { label: '账户问题', value: 'account' },
  { label: '其他', value: 'other' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadTickets()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.priority = ''
  searchForm.category = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTickets()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTickets()
}

const loadTickets = async () => {
  loading.value = true
  try {
    const params: TicketListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined,
      priority: searchForm.priority || undefined,
      category: searchForm.category || undefined
    }
    
    const response = await getTickets(params)
    ticketList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载工单列表失败')
    console.error('Error loading tickets:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (ticket: Ticket) => {
  currentTicket.value = ticket
  detailDialogVisible.value = true
}

const handleOpenReply = (ticket: Ticket) => {
  currentTicket.value = ticket
  replyContent.value = ''
  replyDialogVisible.value = true
}

const handleReply = async () => {
  if (!currentTicket.value) return
  if (!replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  
  try {
    await replyTicket(currentTicket.value.id, replyContent.value)
    toast.success('回复成功')
    replyDialogVisible.value = false
    await loadTickets()
  } catch (error) {
    toast.error('回复失败')
    console.error('Error replying ticket:', error)
  }
}

const handleClose = async (ticket: Ticket) => {
  if (!confirm('确定要关闭此工单吗？')) return
  
  try {
    await closeTicket(ticket.id)
    toast.success('工单已关闭')
    await loadTickets()
  } catch (error) {
    toast.error('关闭失败')
    console.error('Error closing ticket:', error)
  }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    open: { variant: 'destructive', label: '待处理' },
    in_progress: { variant: 'secondary', label: '处理中' },
    resolved: { variant: 'default', label: '已解决' },
    closed: { variant: 'outline', label: '已关闭' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getPriorityBadge = (priority: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    low: { variant: 'outline', label: '低' },
    medium: { variant: 'secondary', label: '中' },
    high: { variant: 'default', label: '高' },
    urgent: { variant: 'destructive', label: '紧急' }
  }
  return map[priority] || { variant: 'secondary', label: priority }
}

const getCategoryLabel = (category: string) => {
  const opt = categoryOptions.find(o => o.value === category)
  return opt?.label || category
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadTickets()
})
</script>

<template>
  <div class="ticket-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">工单管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div class="space-y-2">
            <Label>关键词</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="工单号/用户名"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>优先级</Label>
            <Select v-model="searchForm.priority">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in priorityOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>类别</Label>
            <Select v-model="searchForm.category">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-end gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" /> 重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">工单号</th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户</th>
                <th class="px-4 py-3 text-left text-sm font-medium">标题</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类别</th>
                <th class="px-4 py-3 text-left text-sm font-medium">优先级</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">客服</th>
                <th class="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="ticketList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="ticket in ticketList" :key="ticket.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ ticket.ticketNo }}</td>
                <td class="px-4 py-3 text-sm">{{ ticket.username }}</td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ ticket.title }}</td>
                <td class="px-4 py-3 text-sm">{{ getCategoryLabel(ticket.category) }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getPriorityBadge(ticket.priority).variant">
                    {{ getPriorityBadge(ticket.priority).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(ticket.status).variant">
                    {{ getStatusBadge(ticket.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ ticket.agentName || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ ticket.createTime }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleViewDetail(ticket)">
                      <Eye class="h-4 w-4 mr-1" /> 详情
                    </Button>
                    <Button
                      v-if="ticket.status !== 'closed'"
                      size="sm"
                      variant="outline"
                      @click="handleOpenReply(ticket)"
                    >
                      <MessageSquare class="h-4 w-4 mr-1" /> 回复
                    </Button>
                    <Button
                      v-if="ticket.status !== 'closed'"
                      size="sm"
                      variant="destructive"
                      @click="handleClose(ticket)"
                    >
                      关闭
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(1)"
              >
                <ChevronsLeft class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </Button>
              <span class="px-4 text-sm">
                {{ pagination.current }} / {{ totalPages() }}
              </span>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(pagination.current + 1)"
              >
                <ChevronRight class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(totalPages())"
              >
                <ChevronsRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>工单详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentTicket" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">工单号</span>
              <p class="font-medium">{{ currentTicket.ticketNo }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">用户</span>
              <p class="font-medium">{{ currentTicket.username }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">类别</span>
              <p class="font-medium">{{ getCategoryLabel(currentTicket.category) }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">优先级</span>
              <Badge :variant="getPriorityBadge(currentTicket.priority).variant">
                {{ getPriorityBadge(currentTicket.priority).label }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">状态</span>
              <Badge :variant="getStatusBadge(currentTicket.status).variant">
                {{ getStatusBadge(currentTicket.status).label }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">客服</span>
              <p class="font-medium">{{ currentTicket.agentName || '-' }}</p>
            </div>
          </div>
          <div class="space-y-1">
            <span class="text-sm text-muted-foreground">标题</span>
            <p class="font-medium">{{ currentTicket.title }}</p>
          </div>
          <div class="space-y-1">
            <span class="text-sm text-muted-foreground">内容</span>
            <p class="p-3 bg-muted/50 rounded-md">{{ currentTicket.content }}</p>
          </div>
          <div v-if="currentTicket.messages && currentTicket.messages.length > 0" class="space-y-2">
            <span class="text-sm text-muted-foreground">沟通记录</span>
            <div class="space-y-2 max-h-[200px] overflow-y-auto">
              <div
                v-for="msg in currentTicket.messages"
                :key="msg.id"
                class="p-3 bg-muted/50 rounded-md"
              >
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-medium text-sm">{{ msg.senderName }}</span>
                  <span class="text-xs text-muted-foreground">{{ msg.createTime }}</span>
                </div>
                <p class="text-sm">{{ msg.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="replyDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>回复工单</DialogTitle>
        </DialogHeader>
        <div v-if="currentTicket" class="space-y-4">
          <div class="p-3 bg-muted/50 rounded-md">
            <p class="text-sm font-medium">{{ currentTicket.title }}</p>
            <p class="text-sm text-muted-foreground mt-1">{{ currentTicket.content }}</p>
          </div>
          <div class="space-y-2">
            <Label>回复内容</Label>
            <textarea
              v-model="replyContent"
              class="w-full min-h-[100px] p-2 border rounded-md"
              placeholder="请输入回复内容"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="replyDialogVisible = false">取消</Button>
          <Button @click="handleReply">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
