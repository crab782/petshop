<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  getExceptionDetail,
  handleException,
  getExceptionHandlingHistory,
  type ExceptionRecord,
  type ExceptionHandlingRecord
} from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  AlertTriangle,
  Briefcase,
  Database,
  Shield,
  Gauge,
  HelpCircle,
  Info,
  FileText,
  Code,
  Link2,
  Wrench,
  History,
  Play,
  CheckCircle,
  XCircle,
  Loader2,
  Paperclip
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const exception = ref<ExceptionRecord | null>(null)
const handlingHistory = ref<ExceptionHandlingRecord[]>([])
const comment = ref('')
const processing = ref(false)

const exceptionId = computed(() => {
  return Number(route.params.id)
})

const exceptionTypeMap: Record<string, any> = {
  system: { label: '系统异常', variant: 'destructive', icon: AlertTriangle },
  business: { label: '业务异常', variant: 'warning', icon: Briefcase },
  data: { label: '数据异常', variant: 'secondary', icon: Database },
  security: { label: '安全异常', variant: 'destructive', icon: Shield },
  performance: { label: '性能异常', variant: 'warning', icon: Gauge },
  other: { label: '其他异常', variant: 'secondary', icon: HelpCircle }
}

const exceptionLevelMap: Record<string, any> = {
  critical: { label: '严重', variant: 'destructive' },
  major: { label: '主要', variant: 'warning' },
  minor: { label: '次要', variant: 'secondary' },
  warning: { label: '警告', variant: 'warning' },
  info: { label: '提示', variant: 'secondary' }
}

const exceptionStatusMap: Record<string, any> = {
  pending: { label: '待处理', variant: 'warning' },
  processing: { label: '处理中', variant: 'default' },
  resolved: { label: '已解决', variant: 'success' },
  ignored: { label: '已忽略', variant: 'secondary' },
  escalated: { label: '已升级', variant: 'destructive' }
}

const fetchExceptionDetail = async () => {
  loading.value = true
  try {
    exception.value = await getExceptionDetail(exceptionId.value)
  } catch (error) {
    toast.error('获取异常详情失败')
    console.error('Error fetching exception detail:', error)
  } finally {
    loading.value = false
  }
}

const fetchHandlingHistory = async () => {
  try {
    handlingHistory.value = await getExceptionHandlingHistory(exceptionId.value)
  } catch (error) {
    console.error('Error fetching handling history:', error)
  }
}

const handleProcess = async () => {
  if (!comment.value.trim()) {
    toast.warning('请输入处理说明')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'process',
      comment: comment.value
    })
    toast.success('处理成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    processing.value = false
  }
}

const handleResolve = async () => {
  if (!comment.value.trim()) {
    toast.warning('请输入解决方案')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'resolve',
      comment: comment.value
    })
    toast.success('解决成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    toast.error('解决失败')
  } finally {
    processing.value = false
  }
}

const handleIgnore = async () => {
  if (!comment.value.trim()) {
    toast.warning('请输入忽略原因')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'ignore',
      comment: comment.value
    })
    toast.success('忽略成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    toast.error('忽略失败')
  } finally {
    processing.value = false
  }
}

const handleBack = () => {
  router.push('/admin/exceptions')
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getActionVariant = (action: string) => {
  const actionMap: Record<string, string> = {
    assign: 'default',
    process: 'success',
    resolve: 'success',
    ignore: 'secondary',
    escalate: 'destructive',
    comment: 'warning'
  }
  return actionMap[action] || 'secondary'
}

onMounted(() => {
  fetchExceptionDetail()
  fetchHandlingHistory()
})
</script>

<template>
  <div class="exception-detail-page space-y-6">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="handleBack">
        <ArrowLeft class="h-5 w-5" />
      </Button>
      <div class="flex items-center gap-4">
        <h1 class="text-xl font-bold">异常详情</h1>
        <Badge v-if="exception" :variant="exceptionStatusMap[exception.status]?.variant" class="text-sm px-3 py-1">
          {{ exceptionStatusMap[exception.status]?.label }}
        </Badge>
      </div>
    </div>

    <div class="relative">
      <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg">
        <div class="flex items-center gap-2">
          <Loader2 class="h-4 w-4 animate-spin" />
          <span class="text-sm text-muted-foreground">加载中...</span>
        </div>
      </div>

      <div v-if="exception" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div class="flex items-center gap-2">
                <Info class="h-5 w-5 text-primary" />
                <CardTitle class="text-lg">基本信息</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl class="grid grid-cols-2 gap-4">
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">异常 ID</dt>
                  <dd class="font-medium">{{ exception.id }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">异常标题</dt>
                  <dd class="font-medium">{{ exception.title }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">异常类型</dt>
                  <dd>
                    <Badge :variant="exceptionTypeMap[exception.type]?.variant">
                      <component :is="exceptionTypeMap[exception.type]?.icon" class="h-3 w-3 mr-1" />
                      {{ exceptionTypeMap[exception.type]?.label }}
                    </Badge>
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">异常级别</dt>
                  <dd>
                    <Badge :variant="exceptionLevelMap[exception.level]?.variant">
                      {{ exceptionLevelMap[exception.level]?.label }}
                    </Badge>
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">异常状态</dt>
                  <dd>
                    <Badge :variant="exceptionStatusMap[exception.status]?.variant">
                      {{ exceptionStatusMap[exception.status]?.label }}
                    </Badge>
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">所属模块</dt>
                  <dd class="font-medium">{{ exception.module }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">错误码</dt>
                  <dd class="font-medium">{{ exception.errorCode || '-' }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">Request ID</dt>
                  <dd class="font-medium font-mono text-sm">{{ exception.requestId || '-' }}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div class="flex items-center gap-2">
                <FileText class="h-5 w-5 text-primary" />
                <CardTitle class="text-lg">异常描述</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p class="text-sm leading-relaxed bg-muted/50 p-4 rounded-lg">{{ exception.description }}</p>
            </CardContent>
          </Card>

          <Card v-if="exception.stackTrace">
            <CardHeader>
              <div class="flex items-center gap-2">
                <Code class="h-5 w-5 text-primary" />
                <CardTitle class="text-lg">堆栈跟踪</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <pre class="bg-[#282c34] text-[#abb2bf] p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto">{{ exception.stackTrace }}</pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div class="flex items-center gap-2">
                <Link2 class="h-5 w-5 text-primary" />
                <CardTitle class="text-lg">关联信息</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl class="grid grid-cols-2 gap-4">
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">用户</dt>
                  <dd class="font-medium">
                    {{ exception.userName || exception.userId ? `${exception.userName || '未知用户'} (${exception.userId})` : '-' }}
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">商家</dt>
                  <dd class="font-medium">
                    {{ exception.merchantName || exception.merchantId ? `${exception.merchantName || '未知商家'} (${exception.merchantId})` : '-' }}
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">订单</dt>
                  <dd class="font-medium">
                    {{ exception.orderNo || exception.orderId ? `${exception.orderNo || '未知订单'} (${exception.orderId})` : '-' }}
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">IP 地址</dt>
                  <dd class="font-medium font-mono text-sm">{{ exception.ipAddress || '-' }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">发生时间</dt>
                  <dd class="font-medium">{{ formatDate(exception.occurredAt) }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">创建时间</dt>
                  <dd class="font-medium">{{ formatDate(exception.createdAt) }}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div class="flex items-center gap-2">
                <Wrench class="h-5 w-5 text-primary" />
                <CardTitle class="text-lg">处理信息</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl class="grid grid-cols-2 gap-4">
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">当前处理人</dt>
                  <dd class="font-medium">
                    {{ exception.assignedToName || exception.assignedTo ? `${exception.assignedToName || '未分配'} (${exception.assignedTo})` : '未分配' }}
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">分配时间</dt>
                  <dd class="font-medium">{{ exception.assignedAt ? formatDate(exception.assignedAt) : '-' }}</dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">解决人</dt>
                  <dd class="font-medium">
                    {{ exception.resolvedByName || exception.resolvedBy ? `${exception.resolvedByName || '未知'} (${exception.resolvedBy})` : '-' }}
                  </dd>
                </div>
                <div class="space-y-1">
                  <dt class="text-sm text-muted-foreground">解决时间</dt>
                  <dd class="font-medium">{{ exception.resolvedAt ? formatDate(exception.resolvedAt) : '-' }}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card v-if="exception.metadata">
            <CardHeader>
              <div class="flex items-center gap-2">
                <Database class="h-5 w-5 text-primary" />
                <CardTitle class="text-lg">元数据</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <pre class="bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto">{{ JSON.stringify(JSON.parse(exception.metadata), null, 2) }}</pre>
            </CardContent>
          </Card>
        </div>

        <Card v-if="exception.status !== 'resolved'">
          <CardHeader>
            <div class="flex items-center gap-2">
              <Wrench class="h-5 w-5 text-primary" />
              <CardTitle class="text-lg">处理操作</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <textarea
                v-model="comment"
                class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="请输入处理说明、解决方案或忽略原因..."
                maxlength="2000"
              />
              <div class="flex justify-end gap-3">
                <Button
                  v-if="exception.status !== 'processing'"
                  :loading="processing"
                  @click="handleProcess"
                >
                  <Play class="h-4 w-4 mr-2" />
                  开始处理
                </Button>
                <Button
                  v-if="exception.status !== 'resolved'"
                  variant="outline"
                  class="bg-green-600 hover:bg-green-700 text-white"
                  :loading="processing"
                  @click="handleResolve"
                >
                  <CheckCircle class="h-4 w-4 mr-2" />
                  确认解决
                </Button>
                <Button
                  v-if="exception.status !== 'ignored' && exception.status !== 'resolved'"
                  variant="outline"
                  :loading="processing"
                  @click="handleIgnore"
                >
                  <XCircle class="h-4 w-4 mr-2" />
                  忽略异常
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div class="flex items-center gap-2">
              <History class="h-5 w-5 text-primary" />
              <CardTitle class="text-lg">处理历史</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="handlingHistory.length > 0" class="space-y-4">
              <div
                v-for="record in handlingHistory"
                :key="record.id"
                class="relative pl-6 pb-4 border-l-2 border-muted last:pb-0"
              >
                <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary" />
                <div class="bg-muted/30 rounded-lg p-4">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium">{{ record.handlerName }}</span>
                    <Badge :variant="getActionVariant(record.action)">
                      {{ record.action }}
                    </Badge>
                  </div>
                  <p v-if="record.comment" class="text-sm text-muted-foreground mb-2">{{ record.comment }}</p>
                  <div v-if="record.attachments && record.attachments.length > 0" class="flex flex-wrap gap-2">
                    <Badge v-for="(attachment, index) in record.attachments" :key="index" variant="outline" class="cursor-pointer">
                      <Paperclip class="h-3 w-3 mr-1" />
                      {{ attachment }}
                    </Badge>
                  </div>
                  <div class="text-xs text-muted-foreground mt-2">{{ formatDate(record.handledAt) }}</div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-8 text-muted-foreground">
              暂无处理记录
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
