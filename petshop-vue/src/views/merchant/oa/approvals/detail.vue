<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Check, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Approval, ApprovalRecord } from '@/api/oa'
import { getApprovalById, approveApproval, getApprovalRecords } from '@/api/oa'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)

const approval = ref<Approval | null>(null)
const records = ref<ApprovalRecord[]>([])
const opinion = ref('')

const getApprovalDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('审批 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    approval.value = await getApprovalById(Number(id))
  } catch (error) {
    console.error('获取审批详情失败:', error)
  } finally {
    loading.value = false
  }
}

const getRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    records.value = await getApprovalRecords(Number(id))
  } catch (error) {
    console.error('获取审批记录失败:', error)
  }
}

const handleApprove = async (approved: boolean) => {
  if (!approval.value) return

  submitting.value = true
  try {
    await approveApproval(approval.value.id, approved, opinion.value || undefined)
    toast.success(approved ? '审批通过' : '已拒绝')
    getApprovalDetail()
    getRecords()
    opinion.value = ''
  } catch (error) {
    console.error('审批操作失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    leave: '请假审批',
    expense: '费用报销',
    purchase: '采购申请',
    contract: '合同审批',
    other: '其他'
  }
  return types[type] || type
}

const getStatusInfo = (status: string) => {
  const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '待审批', variant: 'outline' },
    processing: { label: '审批中', variant: 'default' },
    approved: { label: '已通过', variant: 'secondary' },
    rejected: { label: '已拒绝', variant: 'destructive' },
    withdrawn: { label: '已撤回', variant: 'outline' }
  }
  return statusMap[status] || { label: status, variant: 'default' }
}

onMounted(() => {
  getApprovalDetail()
  getRecords()
})
</script>

<template>
  <div class="approval-detail max-w-4xl mx-auto">
    <Card v-if="loading">
      <CardContent class="py-12 flex justify-center">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </CardContent>
    </Card>
    <Card v-else-if="approval">
      <CardHeader>
        <div class="flex items-center gap-4">
          <Button variant="ghost" @click="goBack" class="flex items-center gap-2">
            <ArrowLeft class="w-4 h-4" />
            返回
          </Button>
          <h2 class="text-xl font-semibold flex-1">审批详情</h2>
        </div>
      </CardHeader>
      <CardContent class="space-y-8">
        <div>
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">基本信息</CardTitle>
          <div class="rounded-lg border overflow-hidden">
            <div class="grid grid-cols-2">
              <div class="flex border-b border-r p-3 bg-muted/50"><span class="font-medium w-24">审批 ID</span><span>{{ approval.id }}</span></div>
              <div class="flex border-b p-3 bg-muted/50"><span class="font-medium w-24">审批类型</span><span>{{ getTypeName(approval.type) }}</span></div>
              <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-24">审批名称</span><span class="flex-1">{{ approval.name }}</span></div>
              <div class="flex border-b border-r p-3"><span class="font-medium w-24">申请人</span><span>{{ approval.applicantName }}</span></div>
              <div class="flex border-b p-3"><span class="font-medium w-24">状态</span><Badge :variant="getStatusInfo(approval.status).variant">{{ getStatusInfo(approval.status).label }}</Badge></div>
              <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-24">申请原因</span><span class="flex-1">{{ approval.reason }}</span></div>
              <div class="flex border-b border-r p-3"><span class="font-medium w-24">创建时间</span><span>{{ formatDate(approval.createdAt) }}</span></div>
              <div class="flex border-b p-3"><span class="font-medium w-24">更新时间</span><span>{{ formatDate(approval.updatedAt) }}</span></div>
              <div v-if="approval.attachments && approval.attachments.length > 0" class="flex p-3 col-span-2"><span class="font-medium w-24">附件</span>
                <div class="flex gap-2 flex-wrap"><Badge v-for="(file, index) in approval.attachments" :key="index" variant="outline" class="text-xs">{{ file }}</Badge></div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">审批进度</CardTitle>
          <div class="flex items-center gap-2 justify-between p-4 bg-muted rounded-lg">
            <div v-for="(record, index) in records" :key="index" class="flex flex-col items-center flex-1">
              <div class="w-8 h-8 rounded-full flex items-center justify-center mb-2" :class="{
                'bg-green-500 text-white': record.action === 'approve',
                'bg-red-500 text-white': record.action === 'reject',
                'bg-blue-500 text-white': !record.action
              }">
                <Check v-if="record.action === 'approve'" class="w-4 h-4" />
                <X v-else-if="record.action === 'reject'" class="w-4 h-4" />
                <span v-else>{{ index + 1 }}</span>
              </div>
              <span class="text-sm font-medium">{{ record.nodeName }}</span>
              <span class="text-xs text-muted-foreground">{{ record.operatorName }}</span>
            </div>
          </div>
        </div>

        <div>
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">审批记录</CardTitle>
          <div v-if="records.length > 0" class="space-y-4">
            <div v-for="record in records" :key="record.id" class="border-l-2 border-muted pl-4 pb-4 relative">
              <div class="absolute -left-1.5 top-0 w-3 h-3 rounded-full" :class="record.action === 'approve' ? 'bg-green-500' : 'bg-red-500'"></div>
              <div class="rounded-lg border p-4 ml-2">
                <h4 class="font-medium">{{ record.nodeName }} - {{ record.operatorName }}</h4>
                <div class="flex items-center gap-2 mt-1">
                  <Badge :variant="record.action === 'approve' ? 'secondary' : 'destructive'" class="text-xs">
                    {{ record.action === 'approve' ? '通过' : '拒绝' }}
                  </Badge>
                  <span v-if="record.opinion" class="text-sm text-muted-foreground">审批意见：{{ record.opinion }}</span>
                </div>
              </div>
              <div class="text-xs text-muted-foreground mt-1">{{ formatDate(record.operatedAt) }}</div>
            </div>
          </div>
          <div v-else class="text-center text-muted-foreground py-8">暂无审批记录</div>
        </div>

        <div v-if="approval.status === 'pending' || approval.status === 'processing'" class="p-5 bg-muted rounded-lg">
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">审批操作</CardTitle>
          <textarea
            v-model="opinion"
            class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px] mb-4 focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="请输入审批意见（选填）"
          ></textarea>
          <div class="flex gap-2">
            <Button variant="secondary" @click="handleApprove(true)" :loading="submitting" class="flex items-center gap-2">
              <Check class="w-4 h-4" />
              通过
            </Button>
            <Button variant="destructive" @click="handleApprove(false)" :loading="submitting" class="flex items-center gap-2">
              <X class="w-4 h-4" />
              拒绝
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
