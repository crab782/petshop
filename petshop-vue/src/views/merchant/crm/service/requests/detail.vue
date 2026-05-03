<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getServiceRequestDetail, updateServiceRequest, type ServiceRequest } from '@/api/crm'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const requestDetail = ref<ServiceRequest | null>(null)
const responseContent = ref('')

const typeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  complaint: { text: '投诉', variant: 'destructive' },
  suggestion: { text: '建议', variant: 'default' },
  consultation: { text: '咨询', variant: 'outline' },
  after_sales: { text: '售后', variant: 'secondary' }
}

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待处理', variant: 'destructive' },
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

const fetchRequestDetail = async () => {
  const id = route.params.id as string
  loading.value = true
  try {
    requestDetail.value = await getServiceRequestDetail(Number(id))
  } catch (error) {
    toast.error('获取请求详情失败')
  } finally {
    loading.value = false
  }
}

const handleUpdateStatus = async (status: ServiceRequest['status']) => {
  if (!requestDetail.value) return
  submitting.value = true
  try {
    await updateServiceRequest(requestDetail.value.id, { status })
    toast.success('更新成功')
    fetchRequestDetail()
  } catch (error) {
    toast.error('更新失败')
  } finally {
    submitting.value = false
  }
}

const handleSubmitResponse = async () => {
  if (!requestDetail.value || !responseContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  submitting.value = true
  try {
    await updateServiceRequest(requestDetail.value.id, {
      response: responseContent.value,
      responseTime: new Date().toISOString()
    })
    toast.success('回复成功')
    responseContent.value = ''
    fetchRequestDetail()
  } catch (error) {
    toast.error('回复失败')
  } finally {
    submitting.value = false
  }
}

const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN')

onMounted(() => fetchRequestDetail())
</script>

<template>
  <div class="request-detail max-w-5xl mx-auto">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <Button variant="ghost" @click="router.back()">
              <ArrowLeft class="w-4 h-4 mr-2" />返回
            </Button>
            <h2 class="text-xl font-semibold">服务请求详情</h2>
          </div>
          <div class="flex gap-2" v-if="requestDetail">
            <Button v-if="requestDetail.status === 'pending'" variant="secondary" @click="handleUpdateStatus('processing')">开始处理</Button>
            <Button v-if="requestDetail.status === 'processing'" @click="handleUpdateStatus('resolved')">标记为已解决</Button>
            <Button v-if="requestDetail.status !== 'closed'" variant="outline" @click="handleUpdateStatus('closed')">关闭请求</Button>
          </div>
        </div>
      </CardHeader>
    </Card>

    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-if="requestDetail" class="grid gap-4 mt-4 md:grid-cols-3">
      <div class="md:col-span-2 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle class="text-base border-l-4 border-blue-500 pl-3">请求信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="rounded-lg border overflow-hidden">
              <div class="grid grid-cols-2">
                <div class="flex border-b border-r p-3 bg-muted/50"><span class="font-medium w-20">请求编号</span><span>{{ requestDetail.id }}</span></div>
                <div class="flex border-b p-3 bg-muted/50"><span class="font-medium w-20">类型</span><Badge :variant="typeMap[requestDetail.type]?.variant">{{ typeMap[requestDetail.type]?.text }}</Badge></div>
                <div class="flex border-b border-r p-3"><span class="font-medium w-20">优先级</span><Badge :variant="priorityMap[requestDetail.priority]?.variant">{{ priorityMap[requestDetail.priority]?.text }}</Badge></div>
                <div class="flex border-b p-3"><span class="font-medium w-20">状态</span><Badge :variant="statusMap[requestDetail.status]?.variant">{{ statusMap[requestDetail.status]?.text }}</Badge></div>
                <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-20">标题</span><span class="flex-1">{{ requestDetail.title }}</span></div>
                <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-20">内容</span><span class="flex-1 whitespace-pre-wrap break-words">{{ requestDetail.content }}</span></div>
                <div class="flex border-b border-r p-3"><span class="font-medium w-20">创建时间</span><span>{{ formatDateTime(requestDetail.createTime) }}</span></div>
                <div class="flex border-b p-3"><span class="font-medium w-20">更新时间</span><span>{{ formatDateTime(requestDetail.updateTime) }}</span></div>
                <div class="flex border-r p-3"><span class="font-medium w-20">处理人</span><span>{{ requestDetail.handlerName || '未分配' }}</span></div>
                <div class="p-3"><span class="font-medium w-20">回复时间</span><span v-if="requestDetail.responseTime">{{ formatDateTime(requestDetail.responseTime) }}</span></div>
                <div v-if="requestDetail.response" class="p-3 col-span-2"><span class="font-medium w-20">回复内容</span><span class="flex-1 whitespace-pre-wrap break-words">{{ requestDetail.response }}</span></div>
                <div v-if="requestDetail.satisfaction" class="p-3"><span class="font-medium w-20">满意度</span>
                  <div class="text-yellow-500">{{ '★'.repeat(Math.round(requestDetail.satisfaction)) }}{{ '☆'.repeat(5 - Math.round(requestDetail.satisfaction)) }}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card v-if="requestDetail.status !== 'closed'">
          <CardHeader>
            <CardTitle class="text-base border-l-4 border-blue-500 pl-3">回复请求</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea v-model="responseContent" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]" placeholder="请输入回复内容"></textarea>
            <Button @click="handleSubmitResponse" :loading="submitting" class="mt-3">提交回复</Button>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle class="text-base border-l-4 border-blue-500 pl-3">客户信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div v-if="requestDetail?.customerName" class="text-center py-4">
              <div class="w-16 h-16 rounded-full bg-primary/10 text-primary text-xl font-bold flex items-center justify-center mx-auto">{{ requestDetail.customerName.charAt(0) }}</div>
              <div class="font-medium mt-3">{{ requestDetail.customerName }}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle class="text-base border-l-4 border-blue-500 pl-3">处理记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div class="border-l-2 border-muted pl-4 relative pb-4">
                <div class="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-blue-500"></div>
                <div class="ml-2"><div class="text-sm font-medium">请求创建</div><div class="text-xs text-muted-foreground mt-1">{{ formatDateTime(requestDetail?.createTime || '') }}</div></div>
              </div>
              <div v-if="requestDetail?.handlerName" class="border-l-2 border-muted pl-4 relative pb-4">
                <div class="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-yellow-500"></div>
                <div class="ml-2"><div class="text-sm font-medium">分配给 {{ requestDetail.handlerName }}</div><div class="text-xs text-muted-foreground mt-1">{{ formatDateTime(requestDetail.updateTime) }}</div></div>
              </div>
              <div v-if="requestDetail?.responseTime" class="border-l-2 border-muted pl-4 relative pb-4">
                <div class="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-green-500"></div>
                <div class="ml-2"><div class="text-sm font-medium">已回复</div><div class="text-xs text-muted-foreground mt-1">{{ formatDateTime(requestDetail.responseTime) }}</div></div>
              </div>
              <div v-if="requestDetail?.satisfaction" class="border-l-2 border-muted pl-4">
                <div class="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-red-500"></div>
                <div class="ml-2"><div class="text-sm font-medium">客户评分：{{ requestDetail.satisfaction }}星</div><div v-if="requestDetail.satisfactionComment" class="text-xs text-muted-foreground mt-1">{{ requestDetail.satisfactionComment }}</div></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
