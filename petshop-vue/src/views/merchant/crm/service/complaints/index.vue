﻿﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, Bell } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getServiceRequests, updateServiceRequest, type ServiceRequest } from '@/api/crm'

const router = useRouter()
const complaints = ref<ServiceRequest[]>([])
const loading = ref(false)
const selectedRows = ref<ServiceRequest[]>([])
const selectedComplaint = ref<ServiceRequest | null>(null)
const processFormVisible = ref(false)
const processContent = ref('')

const queryParams = ref({ keyword: '', status: '', priority: '', startDate: '', endDate: '' })
const pagination = ref({ page: 1, pageSize: 10, total: 0 })

const stats = ref({ total: 0, pending: 0, processing: 0, resolved: 0, closed: 0, avgSatisfaction: 0 })

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待受理', variant: 'destructive' },
  processing: { text: '处理中', variant: 'default' },
  resolved: { text: '已解决', variant: 'secondary' },
  closed: { text: '已关闭', variant: 'outline' }
}

const priorityMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { text: '低', variant: 'outline' },
  medium: { text: '中', variant: 'default' },
  high: { text: '高', variant: 'destructive' },
  urgent: { text: '紧急', variant: 'destructive' }
}

const fetchComplaints = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.page - 1,
      pageSize: pagination.value.pageSize,
      type: 'complaint',
      keyword: queryParams.value.keyword || undefined,
      status: queryParams.value.status || undefined,
      priority: queryParams.value.priority || undefined
    }
    const res = await getServiceRequests(params)
    complaints.value = res.data || []
    pagination.value.total = res.total || 0
    calculateStats()
  } catch (error) {
    toast.error('获取投诉列表失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  const list = complaints.value
  const resolvedWithSatisfaction = list.filter(r => r.status === 'resolved' && r.satisfaction)
  stats.value = {
    total: list.length,
    pending: list.filter(r => r.status === 'pending').length,
    processing: list.filter(r => r.status === 'processing').length,
    resolved: list.filter(r => r.status === 'resolved').length,
    closed: list.filter(r => r.status === 'closed').length,
    avgSatisfaction: resolvedWithSatisfaction.length > 0
      ? resolvedWithSatisfaction.reduce((sum, r) => sum + (r.satisfaction || 0), 0) / resolvedWithSatisfaction.length
      : 0
  }
}

const handleSearch = () => { pagination.value.page = 1; fetchComplaints() }
const handleReset = () => {
  queryParams.value = { keyword: '', status: '', priority: '', startDate: '', endDate: '' }
  pagination.value = { page: 1, pageSize: 10, total: 0 }
  fetchComplaints()
}
const handleView = (row: ServiceRequest) => { selectedComplaint.value = row; processFormVisible.value = false }
const handleAccept = async (row: ServiceRequest) => {
  try { await updateServiceRequest(row.id, { status: 'processing' }); toast.success('已受理'); fetchComplaints() }
  catch { toast.error('操作失败') }
}
const handleResolve = async (row: ServiceRequest) => {
  try { await updateServiceRequest(row.id, { status: 'resolved' }); toast.success('已解决'); fetchComplaints() }
  catch { toast.error('操作失败') }
}
const handleClose = async (row: ServiceRequest) => {
  try { await updateServiceRequest(row.id, { status: 'closed' }); toast.success('已关闭'); fetchComplaints() }
  catch { toast.error('操作失败') }
}
const handleProcess = (row: ServiceRequest) => { selectedComplaint.value = row; processContent.value = ''; processFormVisible.value = true }
const handleSubmitProcess = async () => {
  if (!selectedComplaint.value || !processContent.value.trim()) { toast.warning('请输入处理内容'); return }
  try {
    await updateServiceRequest(selectedComplaint.value.id, { response: processContent.value, responseTime: new Date().toISOString() })
    toast.success('处理成功'); processFormVisible.value = false; fetchComplaints()
  } catch { toast.error('处理失败') }
}

const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN')
onMounted(() => fetchComplaints())
</script>

<template>
  <div class="complaints-page max-w-7xl mx-auto space-y-4">
    <Card><CardHeader><div class="flex justify-between"><h2 class="text-xl font-semibold">投诉处理</h2></div></CardHeader></Card>

    <div class="grid grid-cols-5 gap-4">
      <Card v-for="(label, key) in { total: '总投诉数', pending: '待受理', processing: '处理中', resolved: '已解决', closed: '已关闭' }" :key="key" class="text-center">
        <CardContent class="pt-6"><div class="text-2xl font-bold" :class="key === 'pending' ? 'text-yellow-500' : key === 'resolved' ? 'text-green-500' : ''">{{ stats[key as keyof typeof stats] }}</div><div class="text-sm text-muted-foreground mt-2">{{ label }}</div></CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4">
          <input v-model="queryParams.keyword" class="h-10 rounded-md border px-3 text-sm" placeholder="投诉编号/客户名称" />
          <select v-model="queryParams.status" class="h-10 rounded-md border px-3 text-sm w-28"><option value="">全部状态</option><option value="pending">待受理</option><option value="processing">处理中</option><option value="resolved">已解决</option><option value="closed">已关闭</option></select>
          <select v-model="queryParams.priority" class="h-10 rounded-md border px-3 text-sm w-24"><option value="">全部优先级</option><option value="low">低</option><option value="medium">中</option><option value="high">高</option><option value="urgent">紧急</option></select>
          <div class="flex gap-2"><Button @click="handleSearch"><Search class="w-4 h-4 mr-2" />查询</Button><Button variant="outline" @click="handleReset"><RefreshCw class="w-4 h-4 mr-2" />重置</Button></div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        <div v-else>
          <div class="rounded-md border overflow-hidden">
            <table class="w-full text-sm">
              <thead><tr class="border-b bg-muted/50"><th class="p-3 text-left">ID</th><th class="p-3 text-left">客户</th><th class="p-3 text-left">投诉主题</th><th class="p-3 text-left">优先级</th><th class="p-3 text-left">状态</th><th class="p-3 text-left">处理人</th><th class="p-3 text-left">满意度</th><th class="p-3 text-left">投诉时间</th><th class="p-3 text-right">操作</th></tr></thead>
              <tbody>
                <tr v-for="row in complaints" :key="row.id" class="border-b hover:bg-muted/30">
                  <td class="p-3">{{ row.id }}</td><td class="p-3">{{ row.customerName }}</td><td class="p-3 truncate max-w-[200px]">{{ row.title }}</td>
                  <td class="p-3"><Badge :variant="priorityMap[row.priority]?.variant">{{ priorityMap[row.priority]?.text }}</Badge></td>
                  <td class="p-3"><Badge :variant="statusMap[row.status]?.variant">{{ statusMap[row.status]?.text }}</Badge></td>
                  <td class="p-3">{{ row.handlerName || '-' }}</td>
                  <td class="p-3 text-yellow-500" v-if="row.satisfaction">{{ '★'.repeat(Math.round(row.satisfaction)) }}</td><td class="p-3" v-else>-</td>
                  <td class="p-3 text-muted-foreground">{{ formatDateTime(row.createTime) }}</td>
                  <td class="p-3 text-right"><div class="flex justify-end gap-2">
                    <Button size="sm" variant="outline" @click="handleView(row)">详情</Button>
                    <Button v-if="row.status === 'pending'" size="sm" variant="secondary" @click="handleAccept(row)"><Check class="w-3 h-3 mr-1" />受理</Button>
                    <Button v-if="row.status === 'processing'" size="sm" @click="handleProcess(row)">处理</Button>
                    <Button v-if="row.status === 'processing'" size="sm" variant="secondary" @click="handleResolve(row)">解决</Button>
                    <Button v-if="row.status !== 'closed'" size="sm" variant="outline" @click="handleClose(row)"><X class="w-3 h-3 mr-1" />关闭</Button>
                  </div></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex justify-between items-center mt-4"><span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
            <div class="flex gap-2">
              <select v-model="pagination.pageSize" @change="fetchComplaints" class="rounded-md border px-2 py-1 text-sm"><option :value="10">10条/页</option><option :value="20">20条/页</option></select>
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchComplaints()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)" @click="pagination.page++; fetchComplaints()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="selectedComplaint" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="selectedComplaint = null">
      <div class="bg-background rounded-lg shadow-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-auto">
        <h3 class="text-lg font-semibold mb-4">投诉详情</h3>
        <div class="rounded-lg border overflow-hidden mb-4">
          <div class="grid grid-cols-2">
            <div class="flex border-b border-r p-3 bg-muted/50"><span class="font-medium w-20">编号</span><span>{{ selectedComplaint.id }}</span></div>
            <div class="flex border-b p-3 bg-muted/50"><span class="font-medium w-20">客户</span><span>{{ selectedComplaint.customerName }}</span></div>
            <div class="flex border-b border-r p-3"><span class="font-medium w-20">状态</span><Badge :variant="statusMap[selectedComplaint.status]?.variant">{{ statusMap[selectedComplaint.status]?.text }}</Badge></div>
            <div class="flex border-b p-3"><span class="font-medium w-20">优先级</span><Badge :variant="priorityMap[selectedComplaint.priority]?.variant">{{ priorityMap[selectedComplaint.priority]?.text }}</Badge></div>
            <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-20">主题</span><span>{{ selectedComplaint.title }}</span></div>
            <div class="flex p-3 col-span-2"><span class="font-medium w-20">内容</span><span class="whitespace-pre-wrap">{{ selectedComplaint.content }}</span></div>
          </div>
        </div>
        <div v-if="processFormVisible">
          <h4 class="font-medium mb-2">处理投诉</h4>
          <textarea v-model="processContent" class="w-full rounded-md border px-3 py-2 text-sm min-h-[100px]" placeholder="请输入处理内容和结果"></textarea>
          <div class="flex gap-2 mt-3"><Button @click="handleSubmitProcess">提交</Button><Button variant="outline" @click="processFormVisible = false">取消</Button></div>
        </div>
        <div class="flex justify-end mt-4"><Button variant="outline" @click="selectedComplaint = null">关闭</Button></div>
      </div>
    </div>
  </div>
</template>
