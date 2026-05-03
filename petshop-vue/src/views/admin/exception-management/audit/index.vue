<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { getExceptionAuditLogs, type ExceptionAuditLog } from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-vue-next'

const loading = ref(false)
const auditLogs = ref<ExceptionAuditLog[]>([])
const total = ref(0)

const searchForm = reactive({
  page: 1,
  pageSize: 20,
  exceptionId: undefined as number | undefined,
  ruleId: undefined as number | undefined,
  operatorId: undefined as number | undefined,
  action: undefined as string | undefined,
  targetType: undefined as string | undefined,
  startDate: undefined as string | undefined,
  endDate: undefined as string | undefined
})

const actionOptions = [
  { value: 'view', label: '查看' },
  { value: 'assign', label: '分配' },
  { value: 'process', label: '处理' },
  { value: 'resolve', label: '解决' },
  { value: 'ignore', label: '忽略' },
  { value: 'escalate', label: '升级' },
  { value: 'comment', label: '评论' },
  { value: 'rule_create', label: '创建规则' },
  { value: 'rule_update', label: '更新规则' },
  { value: 'rule_delete', label: '删除规则' },
  { value: 'rule_enable', label: '启用规则' },
  { value: 'rule_disable', label: '禁用规则' }
]

const targetTypeOptions = [
  { value: 'exception', label: '异常' },
  { value: 'rule', label: '规则' },
  { value: 'statistics', label: '统计' }
]

const totalPages = computed(() => {
  return Math.ceil(total.value / searchForm.pageSize)
})

const fetchAuditLogs = async () => {
  loading.value = true
  try {
    auditLogs.value = await getExceptionAuditLogs(searchForm)
    total.value = auditLogs.value.length
  } catch (error) {
    toast.error('获取审计日志失败')
    console.error('Error fetching audit logs:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  fetchAuditLogs()
}

const handleReset = () => {
  searchForm.exceptionId = undefined
  searchForm.ruleId = undefined
  searchForm.operatorId = undefined
  searchForm.action = undefined
  searchForm.targetType = undefined
  searchForm.startDate = undefined
  searchForm.endDate = undefined
  searchForm.page = 1
  fetchAuditLogs()
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getActionVariant = (action: string) => {
  const actionMap: Record<string, string> = {
    view: 'secondary',
    assign: 'default',
    process: 'success',
    resolve: 'success',
    ignore: 'secondary',
    escalate: 'destructive',
    comment: 'warning',
    rule_create: 'success',
    rule_update: 'default',
    rule_delete: 'destructive',
    rule_enable: 'success',
    rule_disable: 'secondary'
  }
  return actionMap[action] || 'secondary'
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  fetchAuditLogs()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  fetchAuditLogs()
}

onMounted(() => {
  fetchAuditLogs()
})
</script>

<template>
  <div class="exception-audit-page space-y-6">
    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">审计日志搜索</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">异常 ID</label>
            <Input
              v-model.number="searchForm.exceptionId"
              type="number"
              placeholder="异常 ID"
              class="w-[150px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">规则 ID</label>
            <Input
              v-model.number="searchForm.ruleId"
              type="number"
              placeholder="规则 ID"
              class="w-[150px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">操作人 ID</label>
            <Input
              v-model.number="searchForm.operatorId"
              type="number"
              placeholder="操作人 ID"
              class="w-[150px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">操作类型</label>
            <Select v-model="searchForm.action">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in actionOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">目标类型</label>
            <Select v-model="searchForm.targetType">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in targetTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">开始日期</label>
            <Input
              v-model="searchForm.startDate"
              type="date"
              class="w-[160px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">结束日期</label>
            <Input
              v-model="searchForm.endDate"
              type="date"
              class="w-[160px]"
            />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">审计日志列表</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <Loader2 class="h-4 w-4 animate-spin" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">异常 ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">规则 ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">操作人</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">操作类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">目标类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">目标 ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[200px]">备注</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[140px]">IP 地址</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[160px]">操作时间</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in auditLogs"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4">{{ row.exceptionId || '-' }}</td>
                  <td class="p-4">{{ row.ruleId || '-' }}</td>
                  <td class="p-4">{{ row.operatorName }}</td>
                  <td class="p-4">
                    <Badge :variant="getActionVariant(row.action)">
                      {{ actionOptions.find((opt) => opt.value === row.action)?.label }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <Badge variant="outline">
                      {{ targetTypeOptions.find((opt) => opt.value === row.targetType)?.label }}
                    </Badge>
                  </td>
                  <td class="p-4">{{ row.targetId || '-' }}</td>
                  <td class="p-4 text-muted-foreground truncate max-w-[200px]" :title="row.comment">{{ row.comment || '-' }}</td>
                  <td class="p-4 font-mono text-sm">{{ row.ipAddress || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ formatDate(row.createdAt) }}</td>
                </tr>
                <tr v-if="auditLogs.length === 0 && !loading">
                  <td colspan="10" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <select
              v-model="searchForm.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(searchForm.pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page === 1"
              @click="handlePageChange(searchForm.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ searchForm.page }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page >= totalPages"
              @click="handlePageChange(searchForm.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
