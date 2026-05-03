<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { getCategoryLogDetail } from '@/api/categoryLog'
import { useRoute, useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Loader2, AlertCircle, Database, Code, FileText } from 'lucide-vue-next'

interface CategoryLog {
  id: number
  operatorName: string
  operatorId: number
  operationType: string
  operationModule: string
  operationDescription: string
  operationDetail: string
  ipAddress: string
  requestUrl: string
  requestMethod: string
  requestParams: string
  responseStatus: number
  executionTime: number
  status: string
  errorMessage: string
  createdAt: string
  location?: string
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const logDetail = ref<CategoryLog | null>(null)

const operationTypeMap: Record<string, string> = {
  CREATE: '创建',
  UPDATE: '修改',
  DELETE: '删除',
  QUERY: '查询',
  EXPORT: '导出',
  IMPORT: '导入',
  AUDIT: '审核',
  APPROVE: '通过',
  REJECT: '拒绝'
}

const operationModuleMap: Record<string, string> = {
  CATEGORY: '分类管理',
  SERVICE: '服务管理',
  PRODUCT: '商品管理',
  USER: '用户管理',
  MERCHANT: '商家管理',
  ORDER: '订单管理',
  APPOINTMENT: '预约管理',
  REVIEW: '评价管理',
  SYSTEM: '系统管理'
}

const statusMap: Record<string, { label: string; variant: string }> = {
  success: { label: '成功', variant: 'success' },
  failure: { label: '失败', variant: 'destructive' }
}

const loadLogDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('日志 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getCategoryLogDetail(id)
    if (res.code === 200) {
      logDetail.value = res.data
    } else {
      toast.error(res.message || '加载日志详情失败')
    }
  } catch (error: any) {
    toast.error(error.message || '加载日志详情失败')
    console.error('Error loading log detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ path: '/admin/category-logs' })
}

const formatJSON = (jsonString: string) => {
  try {
    if (!jsonString) return '无'
    const obj = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString
    return JSON.stringify(obj, null, 2)
  } catch {
    return jsonString || '无'
  }
}

const getOperationTypeVariant = (type: string) => {
  if (type === 'DELETE') return 'destructive'
  if (type === 'CREATE') return 'success'
  return 'warning'
}

onMounted(() => {
  loadLogDetail()
})
</script>

<template>
  <div class="category-log-detail-container space-y-6">
    <div class="flex justify-between items-center">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="handleBack">
          <ArrowLeft class="h-5 w-5" />
        </Button>
        <h2 class="text-xl font-bold">操作日志详情</h2>
      </div>
    </div>

    <Card>
      <div class="relative">
        <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg">
          <div class="flex items-center gap-2">
            <Loader2 class="h-4 w-4 animate-spin" />
            <span class="text-sm text-muted-foreground">加载中...</span>
          </div>
        </div>

        <div v-if="logDetail" class="p-6 space-y-6">
          <dl class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">日志 ID</dt>
              <dd class="font-medium">{{ logDetail.id }}</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">操作人</dt>
              <dd class="font-medium">{{ logDetail.operatorName }}</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">操作人 ID</dt>
              <dd class="font-medium">{{ logDetail.operatorId }}</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">操作模块</dt>
              <dd>
                <Badge variant="outline">
                  {{ operationModuleMap[logDetail.operationModule] || logDetail.operationModule }}
                </Badge>
              </dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">操作类型</dt>
              <dd>
                <Badge :variant="getOperationTypeVariant(logDetail.operationType)">
                  {{ operationTypeMap[logDetail.operationType] || logDetail.operationType }}
                </Badge>
              </dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">操作状态</dt>
              <dd>
                <Badge :variant="statusMap[logDetail.status]?.variant || 'secondary'">
                  {{ statusMap[logDetail.status]?.label || logDetail.status }}
                </Badge>
              </dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">请求 URL</dt>
              <dd class="flex items-center gap-2">
                <Badge variant="outline" :class="logDetail.requestMethod === 'GET' ? 'bg-green-100 text-green-800' : logDetail.requestMethod === 'POST' ? 'bg-blue-100 text-blue-800' : logDetail.requestMethod === 'PUT' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'">
                  {{ logDetail.requestMethod }}
                </Badge>
                <span class="font-mono text-sm">{{ logDetail.requestUrl }}</span>
              </dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">IP 地址</dt>
              <dd class="font-mono text-sm">{{ logDetail.ipAddress }}</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">地理位置</dt>
              <dd>{{ logDetail.location || '未知' }}</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">执行耗时</dt>
              <dd>{{ logDetail.executionTime }} ms</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">响应状态</dt>
              <dd>
                <Badge :variant="logDetail.responseStatus === 200 ? 'success' : 'destructive'">
                  {{ logDetail.responseStatus }}
                </Badge>
              </dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">操作时间</dt>
              <dd>{{ logDetail.createdAt }}</dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">操作描述</dt>
              <dd>{{ logDetail.operationDescription || '无' }}</dd>
            </div>
          </dl>

          <div class="border-t pt-6">
            <div class="flex items-center gap-2 mb-4">
              <Code class="h-5 w-5 text-primary" />
              <h3 class="text-base font-semibold">请求参数</h3>
            </div>
            <pre class="bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[300px] overflow-y-auto">{{ formatJSON(logDetail.requestParams) }}</pre>
          </div>

          <div v-if="logDetail.errorMessage" class="border-t pt-6">
            <div class="flex items-center gap-2 mb-4">
              <AlertCircle class="h-5 w-5 text-red-500" />
              <h3 class="text-base font-semibold text-red-500">错误信息</h3>
            </div>
            <Alert variant="destructive">
              <AlertDescription>{{ logDetail.errorMessage }}</AlertDescription>
            </Alert>
          </div>

          <div v-if="logDetail.operationDetail" class="border-t pt-6">
            <div class="flex items-center gap-2 mb-4">
              <FileText class="h-5 w-5 text-primary" />
              <h3 class="text-base font-semibold">操作详情</h3>
            </div>
            <pre class="bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">{{ logDetail.operationDetail }}</pre>
          </div>
        </div>
      </div>
    </Card>
  </div>
</template>
