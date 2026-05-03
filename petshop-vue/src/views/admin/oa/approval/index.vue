<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Edit, Trash2, Check, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Home, ChevronRight as ChevronRightIcon } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()

const loading = ref(false)
const approvalList = ref<any[]>([])
const searchQuery = ref('')
const selectedApprovals = ref<any[]>([])

const filterType = ref<'all' | 'pending' | 'approved' | 'rejected' | 'my-initiated'>('all')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredApprovals = ref<any[]>([])

const statusMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
  pending: { variant: 'secondary', label: '待审批' },
  approving: { variant: 'default', label: '审批中' },
  approved: { variant: 'default', label: '已通过' },
  rejected: { variant: 'destructive', label: '已拒绝' },
  revoked: { variant: 'outline', label: '已撤回' },
  cancelled: { variant: 'outline', label: '已取消' }
}

const priorityMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
  low: { variant: 'outline', label: '低' },
  normal: { variant: 'secondary', label: '普通' },
  urgent: { variant: 'secondary', label: '紧急' },
  very_urgent: { variant: 'destructive', label: '非常紧急' }
}

const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'approve' | 'reject' | 'delete'
  row: any
  onConfirm: () => Promise<void>
} | null>(null)

const rejectDialogVisible = ref(false)
const rejectReason = ref('')
const rejectRow = ref<any>(null)

const handleSearch = () => {
  let result = approvalList.value
  
  if (filterType.value === 'my-initiated') {
    result = result.filter(item => item.isInitiator)
  } else if (filterType.value === 'pending') {
    result = result.filter(item => ['pending', 'approving'].includes(item.status))
  } else if (filterType.value === 'approved') {
    result = result.filter(item => item.status === 'approved')
  } else if (filterType.value === 'rejected') {
    result = result.filter(item => item.status === 'rejected')
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query) ||
      item.processName.toLowerCase().includes(query)
    )
  }
  
  filteredApprovals.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterType.value = 'all'
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const toggleSelection = (row: any) => {
  const index = selectedApprovals.value.findIndex(item => item.id === row.id)
  if (index > -1) {
    selectedApprovals.value.splice(index, 1)
  } else {
    selectedApprovals.value.push(row)
  }
}

const toggleAllSelection = () => {
  const pageData = paginatedData.value
  if (selectedApprovals.value.length === pageData.length) {
    selectedApprovals.value = []
  } else {
    selectedApprovals.value = [...pageData]
  }
}

const isAllSelected = computed(() => {
  const pageData = paginatedData.value
  return pageData.length > 0 && selectedApprovals.value.length === pageData.length
})

const isIndeterminate = computed(() => {
  const pageData = paginatedData.value
  return selectedApprovals.value.length > 0 && selectedApprovals.value.length < pageData.length
})

const paginatedData = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredApprovals.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const handleView = (row: any) => {
  router.push({ path: `/admin/oa/approval/${row.id}/detail` })
}

const handleApprove = (row: any) => {
  confirmDialogConfig.value = {
    title: '审批确认',
    message: `确定要通过审批 "${row.title}" 吗？`,
    type: 'approve',
    row: row,
    onConfirm: async () => {
      const response = await fetch(`/api/admin/oa/approvals/${row.id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ opinion: '同意' })
      })
      
      if (!response.ok) throw new Error('审批失败')
      
      toast.success('审批通过')
      loadApprovals()
    }
  }
  confirmDialogVisible.value = true
}

const handleReject = (row: any) => {
  rejectRow.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.error('请输入拒绝原因')
    return
  }
  
  try {
    const response = await fetch(`/api/admin/oa/approvals/${rejectRow.value.id}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ reason: rejectReason.value })
    })
    
    if (!response.ok) throw new Error('拒绝失败')
    
    toast.success('已拒绝')
    rejectDialogVisible.value = false
    loadApprovals()
  } catch (error) {
    toast.error('拒绝失败')
    console.error('Error rejecting:', error)
  }
}

const handleDelete = (row: any) => {
  confirmDialogConfig.value = {
    title: '删除确认',
    message: `确定要删除审批 "${row.title}" 吗？`,
    type: 'delete',
    row: row,
    onConfirm: async () => {
      const response = await fetch(`/api/admin/oa/approvals/${row.id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) throw new Error('删除失败')
      
      toast.success('删除成功')
      loadApprovals()
    }
  }
  confirmDialogVisible.value = true
}

const handleConfirm = async () => {
  if (!confirmDialogConfig.value) return
  
  try {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error:', error)
  }
}

const loadApprovals = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/oa/approvals')
    if (!response.ok) throw new Error('获取审批列表失败')
    const approvals = await response.json()
    approvalList.value = approvals.map((item: any) => ({
      id: item.id,
      instanceNo: item.instanceNo,
      title: item.title,
      processName: item.processName,
      processCode: item.processCode,
      applicantName: item.applicantName,
      applicantDepartment: item.applicantDepartment,
      status: item.status,
      priority: item.priority,
      expectedAmount: item.expectedAmount,
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('zh-CN') : '',
      isInitiator: false
    }))
    handleSearch()
  } catch (error) {
    toast.error('加载审批列表失败')
    console.error('Error loading approvals:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadApprovals()
})
</script>

<template>
  <div class="space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground">
        <Home class="h-4 w-4" />
      </router-link>
      <ChevronRightIcon class="h-4 w-4" />
      <span>OA 管理</span>
      <ChevronRightIcon class="h-4 w-4" />
      <span class="text-foreground">审批管理</span>
    </nav>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col space-y-2">
            <Label>筛选类型</Label>
            <div class="flex rounded-lg border border-input p-1">
              <button
                v-for="option in [
                  { value: 'all', label: '全部' },
                  { value: 'pending', label: '待处理' },
                  { value: 'approved', label: '已通过' },
                  { value: 'rejected', label: '已拒绝' },
                  { value: 'my-initiated', label: '我发起的' }
                ]"
                :key="option.value"
                @click="filterType = option.value as any; handleSearch()"
                :class="[
                  'px-3 py-1.5 text-sm rounded-md transition-colors',
                  filterType === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground'
                ]"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
          
          <div class="flex-1 min-w-[200px] max-w-[300px]">
            <Label>关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="请输入审批标题、申请人或流程名称"
                class="pl-10"
                @keyup.enter="handleSearch"
              />
            </div>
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
        <div class="flex items-center justify-between">
          <CardTitle>审批列表</CardTitle>
          <div class="flex items-center gap-2">
            <span class="text-sm text-muted-foreground">
              已选择 {{ selectedApprovals.length }} 项
            </span>
            <Button
              variant="secondary"
              size="sm"
              :disabled="selectedApprovals.length === 0"
            >
              批量通过
            </Button>
            <Button
              variant="destructive"
              size="sm"
              :disabled="selectedApprovals.length === 0"
            >
              批量拒绝
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-12">
                    <Checkbox
                      :model-value="isAllSelected"
                      :class="{ 'opacity-50': isIndeterminate }"
                      @update:model-value="toggleAllSelection"
                    />
                  </th>
                  <th class="h-12 px-4 text-left align-middle font-medium">审批编号</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">审批标题</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">流程类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">申请人</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">部门</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">金额</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">优先级</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">申请时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in paginatedData"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="px-4 py-3">
                    <Checkbox
                      :model-value="selectedApprovals.some(item => item.id === row.id)"
                      @update:model-value="toggleSelection(row)"
                    />
                  </td>
                  <td class="px-4 py-3 font-mono text-xs">{{ row.instanceNo }}</td>
                  <td class="px-4 py-3 font-medium">{{ row.title }}</td>
                  <td class="px-4 py-3">{{ row.processName }}</td>
                  <td class="px-4 py-3">{{ row.applicantName }}</td>
                  <td class="px-4 py-3">{{ row.applicantDepartment }}</td>
                  <td class="px-4 py-3">
                    {{ row.expectedAmount ? `¥${row.expectedAmount.toFixed(2)}` : '-' }}
                  </td>
                  <td class="px-4 py-3">
                    <Badge v-if="row.priority" :variant="priorityMap[row.priority]?.variant">
                      {{ priorityMap[row.priority]?.label }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">
                    <Badge :variant="statusMap[row.status]?.variant">
                      {{ statusMap[row.status]?.label }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-muted-foreground">{{ row.createdAt }}</td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-1">
                      <Button variant="ghost" size="sm" @click="handleView(row)">
                        <Eye class="h-4 w-4 mr-1" />
                        详情
                      </Button>
                      <Button
                        v-if="['pending', 'approving'].includes(row.status)"
                        variant="ghost"
                        size="sm"
                        class="text-green-600 hover:text-green-700 hover:bg-green-50"
                        @click="handleApprove(row)"
                      >
                        <Check class="h-4 w-4 mr-1" />
                        通过
                      </Button>
                      <Button
                        v-if="['pending', 'approving'].includes(row.status)"
                        variant="ghost"
                        size="sm"
                        class="text-red-600 hover:text-red-700 hover:bg-red-50"
                        @click="handleReject(row)"
                      >
                        <X class="h-4 w-4 mr-1" />
                        拒绝
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        class="text-red-600 hover:text-red-700 hover:bg-red-50"
                        @click="handleDelete(row)"
                      >
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="paginatedData.length === 0 && !loading">
                  <td colspan="11" class="h-24 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ pagination.total }} 条</span>
            <span>每页</span>
            <select
              v-model="pagination.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(pagination.pageSize)"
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
              {{ pagination.current }} / {{ totalPages || 1 }}
            </span>
            <Button
              variant="outline"
              size="icon"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(pagination.current + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ confirmDialogConfig?.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialogConfig?.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="rejectDialogVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>拒绝审批</DialogTitle>
          <DialogDescription>请输入拒绝原因</DialogDescription>
        </DialogHeader>
        <div class="py-4">
          <textarea
            v-model="rejectReason"
            class="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="请输入拒绝原因"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" @click="rejectDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="confirmReject">确定拒绝</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
