<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getTodoList,
  approve,
  reject,
  getInstanceRecords,
  type ApprovalTodo,
  type ApprovalRecord,
  type TodoQuery
} from '@/api/admin/oa'
import { Search, RefreshCw, Eye, Check, X } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'

const loading = ref(false)
const todoList = ref<ApprovalTodo[]>([])
const searchQuery = ref('')
const processTypeFilter = ref('')
const priorityFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const approvalDialogVisible = ref(false)
const currentTodo = ref<ApprovalTodo | null>(null)
const approvalAction = ref<'approve' | 'reject'>('approve')
const approvalOpinion = ref('')
const approvalRecords = ref<ApprovalRecord[]>([])

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { label: '低', variant: 'secondary' },
  medium: { label: '中', variant: 'default' },
  high: { label: '高', variant: 'outline' },
  urgent: { label: '紧急', variant: 'destructive' }
}

const filteredTodos = computed(() => {
  let result = todoList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.processName.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query) ||
      item.reason.toLowerCase().includes(query)
    )
  }

  if (processTypeFilter.value) {
    result = result.filter(item => item.processName.includes(processTypeFilter.value))
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  return result
})

const paginatedTodos = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredTodos.value.slice(start, end)
})

const loadTodos = async () => {
  loading.value = true
  try {
    const params: TodoQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (processTypeFilter.value) params.processType = processTypeFilter.value
    if (priorityFilter.value) params.priority = priorityFilter.value

    const response = await getTodoList(params)
    todoList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载待办审批失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTodos()
}

const handleReset = () => {
  searchQuery.value = ''
  processTypeFilter.value = ''
  priorityFilter.value = ''
  pagination.value.current = 1
  loadTodos()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTodos()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTodos()
}

const handleViewDetail = async (row: ApprovalTodo) => {
  currentTodo.value = row
  try {
    const records = await getInstanceRecords(row.instanceId)
    approvalRecords.value = records
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('加载审批记录失败')
  }
}

const handleApprove = (row: ApprovalTodo) => {
  currentTodo.value = row
  approvalAction.value = 'approve'
  approvalOpinion.value = ''
  approvalDialogVisible.value = true
}

const handleReject = (row: ApprovalTodo) => {
  currentTodo.value = row
  approvalAction.value = 'reject'
  approvalOpinion.value = ''
  approvalDialogVisible.value = true
}

const submitApproval = async () => {
  if (!currentTodo.value) return

  try {
    if (approvalAction.value === 'reject' && !approvalOpinion.value.trim()) {
      toast.warning('请输入拒绝原因')
      return
    }

    if (approvalAction.value === 'approve') {
      await approve(currentTodo.value.instanceId, 0, { opinion: approvalOpinion.value })
      toast.success('审批通过')
    } else {
      await reject(currentTodo.value.instanceId, 0, { opinion: approvalOpinion.value })
      toast.success('已拒绝')
    }

    approvalDialogVisible.value = false
    loadTodos()
  } catch (error) {
    toast.error('审批操作失败')
  }
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

onMounted(() => {
  loadTodos()
})
</script>

<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span class="text-foreground">我的待办审批</span>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col gap-2">
            <Label>关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchQuery"
                placeholder="请输入流程名称、申请人或事由"
                class="w-[250px] pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <Label>流程类型</Label>
            <Select v-model="processTypeFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部类型</SelectItem>
                <SelectItem value="请假">请假</SelectItem>
                <SelectItem value="报销">报销</SelectItem>
                <SelectItem value="采购">采购</SelectItem>
                <SelectItem value="合同">合同</SelectItem>
                <SelectItem value="加班">加班</SelectItem>
                <SelectItem value="出差">出差</SelectItem>
                <SelectItem value="其他">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <Label>紧急程度</Label>
            <Select v-model="priorityFilter">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部程度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部程度</SelectItem>
                <SelectItem value="low">低</SelectItem>
                <SelectItem value="medium">中</SelectItem>
                <SelectItem value="high">高</SelectItem>
                <SelectItem value="urgent">紧急</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">待办 ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请人</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">部门</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">事由</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">紧急程度</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">截止时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="9" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="paginatedTodos.length === 0">
                <td colspan="9" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in paginatedTodos" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.processName }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.applicantName }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.applicantDepartment }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.reason }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="priorityMap[row.priority]?.variant || 'secondary'">
                    {{ priorityMap[row.priority]?.label || row.priority }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.deadline }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.createdAt }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    class="bg-green-600 hover:bg-green-700"
                    @click="handleApprove(row)"
                  >
                    <Check class="w-4 h-4 mr-1" />
                    通过
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    @click="handleReject(row)"
                  >
                    <X class="w-4 h-4 mr-1" />
                    拒绝
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4 flex items-center justify-between">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center space-x-2">
            <select
              v-model="pagination.pageSize"
              @change="handlePageSizeChange(pagination.pageSize)"
              class="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
              <option :value="100">100条/页</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current === 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              上一页
            </Button>
            <span class="text-sm text-gray-500">第 {{ pagination.current }} / {{ totalPages() }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current >= totalPages()"
              @click="handlePageChange(pagination.current + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="detailDialogVisible" @update:open="detailDialogVisible = $event">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>审批详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentTodo" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500 mb-1">流程名称</div>
              <div class="font-medium">{{ currentTodo.processName }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500 mb-1">申请人</div>
              <div class="font-medium">{{ currentTodo.applicantName }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500 mb-1">部门</div>
              <div class="font-medium">{{ currentTodo.applicantDepartment || '-' }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500 mb-1">紧急程度</div>
              <Badge :variant="priorityMap[currentTodo.priority]?.variant || 'secondary'">
                {{ priorityMap[currentTodo.priority]?.label || currentTodo.priority }}
              </Badge>
            </div>
            <div class="border rounded-lg p-3 col-span-2">
              <div class="text-sm text-gray-500 mb-1">创建时间</div>
              <div class="font-medium">{{ currentTodo.createdAt }}</div>
            </div>
            <div class="border rounded-lg p-3 col-span-2">
              <div class="text-sm text-gray-500 mb-1">截止时间</div>
              <div class="font-medium">{{ currentTodo.deadline || '-' }}</div>
            </div>
            <div class="border rounded-lg p-3 col-span-2">
              <div class="text-sm text-gray-500 mb-1">事由</div>
              <div class="font-medium">{{ currentTodo.reason }}</div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-semibold mb-4">审批记录</h4>
            <div v-if="approvalRecords.length > 0" class="space-y-4">
              <div
                v-for="record in approvalRecords"
                :key="record.id"
                class="border-l-4 pl-4 py-2"
                :class="{
                  'border-green-500': record.action === 'approve',
                  'border-red-500': record.action === 'reject',
                  'border-gray-300': record.action !== 'approve' && record.action !== 'reject'
                }"
              >
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-medium">{{ record.nodeName }}</span>
                  <span class="text-gray-500">-</span>
                  <span>{{ record.operatorName }}</span>
                </div>
                <div class="text-sm text-gray-500">
                  {{ record.action === 'approve' ? '同意' : record.action === 'reject' ? '拒绝' : '转交' }}
                </div>
                <div v-if="record.opinion" class="text-sm text-gray-600 mt-1">
                  意见：{{ record.opinion }}
                </div>
                <div class="text-xs text-gray-400 mt-1">{{ record.operatedAt }}</div>
              </div>
            </div>
            <div v-else class="text-center text-gray-500 py-4">暂无审批记录</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog :open="approvalDialogVisible" @update:open="approvalDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ approvalAction === 'approve' ? '审批通过' : '审批拒绝' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <Alert :variant="approvalAction === 'approve' ? 'default' : 'destructive'">
            <AlertDescription>
              {{ approvalAction === 'approve' ? '确认要通过此审批吗？' : '确认要拒绝此审批吗？' }}
            </AlertDescription>
          </Alert>
          <div class="space-y-2">
            <Label>{{ approvalAction === 'approve' ? '审批意见' : '拒绝原因' }} <span v-if="approvalAction === 'reject'" class="text-red-500">*</span></Label>
            <textarea
              v-model="approvalOpinion"
              :placeholder="approvalAction === 'approve' ? '请输入审批意见（可选）' : '请输入拒绝原因'"
              rows="4"
              maxlength="500"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="approvalDialogVisible = false">取消</Button>
          <Button
            :variant="approvalAction === 'approve' ? 'default' : 'destructive'"
            @click="submitApproval"
          >
            确认
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
